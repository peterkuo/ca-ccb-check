import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A) class Beta CA locales (en/fr), complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'fr']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
  }
  assert.equal(detectLanguage(['pl-PL', 'fr-CA']), 'en');
  assert.equal(detectLanguage(['en-CA']), 'en');
  assert.equal(detectLanguage([], 'fr-CA'), 'fr');
});

test('CRA CCB & RRSP calculation engine accuracy and edge cases', () => {
  const sandbox = { URLSearchParams, Intl };
  const { calculateCCB, evaluateCCB, LAW_META, getLawReviewStatus, parseStrictMoneyCad } = runInNewContext(
    read('calc-kit.js') + '\n' + read('calc-descriptor.js') + '\n' + read('ccb.js') +
    '\n;({ calculateCCB, evaluateCCB, LAW_META, getLawReviewStatus, parseStrictMoneyCad });',
    sandbox
  );

  // LAW_META parity with descriptor.json & reviewDue gate
  const desc = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  assert.equal(LAW_META.region, desc.LAW_META.region);
  assert.equal(LAW_META.taxYear, desc.LAW_META.taxYear);
  assert.equal(LAW_META.effectiveFrom, desc.LAW_META.effectiveFrom);
  assert.equal(LAW_META.reviewDue, desc.LAW_META.reviewDue);
  assert.equal(LAW_META.authority, desc.LAW_META.authority);
  assert.equal(LAW_META.officialUrl, desc.LAW_META.officialUrl);
  assert.equal(getLawReviewStatus(new Date('2027-01-01T12:00:00Z')).due, false);
  assert.equal(getLawReviewStatus(new Date('2027-06-02T12:00:00Z')).due, true);

  // Strict parser accepts EN comma & FR-CA space/NNBSP grouping; rejects negative, decimal, malformed grouping, empty, over-limit
  assert.equal(parseStrictMoneyCad('75,000').value, 75000n);
  assert.equal(parseStrictMoneyCad('75 000').value, 75000n);
  assert.equal(parseStrictMoneyCad('75\u202f000').value, 75000n);
  assert.equal(parseStrictMoneyCad('0').value, 0n);
  assert.equal(parseStrictMoneyCad('9999999').value, 9999999n);
  for (const badRaw of ['', '-5000', '75000.5', '1,23', '1 23', '1,234 567', 'abc', '10000000']) {
    assert.notEqual(parseStrictMoneyCad(badRaw).status, 'ok', 'Should reject ' + badRaw);
  }

  // Strict evaluateCCB retracts invalid inputs instead of clamping
  for (const badInput of [
    { afni: '', under6: 1, age6to17: 0, rrsp: 0 },
    { afni: -1, under6: 1, age6to17: 0, rrsp: 0 },
    { afni: 50000.5, under6: 1, age6to17: 0, rrsp: 0 },
    { afni: 50000, under6: 1, age6to17: 0, rrsp: -100 },
    { afni: 50000, under6: 11, age6to17: 0, rrsp: 0 }
  ]) {
    const res = evaluateCCB(badInput);
    assert.equal(res.ok, false);
    assert.equal(res.actionsAllowed, false);
  }

  // 0 children -> $0
  const zeroKids = calculateCCB({ afni: 50000, under6: 0, age6to17: 0, rrsp: 5000 });
  assert.equal(zeroKids.base.annual, 0);
  assert.equal(zeroKids.extraAnnual, 0);

  // At or below floor ($38,237 in 2026-2027) -> full max
  const atFloor = calculateCCB({ afni: 38237, under6: 1, age6to17: 1, rrsp: 5000, year: '2026-2027' });
  assert.equal(atFloor.base.annual, 8157 + 6883);
  assert.equal(atFloor.extraAnnual, 0);

  // Tier 1 phase-out (2 children, 13.5%): AFNI = 75,000, RRSP = 5,000
  // Exact math = 15040 - 36763 * 0.135 = 10076.995 -> HALF_UP round2 = 10077.00 (fixes legacy float 10076.994999999999)
  const tier1 = calculateCCB({ afni: 75000, under6: 1, age6to17: 1, rrsp: 5000, year: '2026-2027' });
  assert.equal(tier1.base.annualExact, 10076.995);
  assert.equal(tier1.base.annual, 10077);
  assert.equal(tier1.base.monthly, 839.75);
  assert.equal(tier1.boosted.annual, 10752);
  assert.equal(tier1.extraAnnual, 675);
  assert.equal(tier1.effectiveBoostPct, 13.5);
  assert.equal(Math.round((tier1.base.monthly + tier1.extraMonthly) * 100), Math.round(tier1.boosted.monthly * 100));

  // Tier 2 phase-out (1 child, $3,123 + 3.2% over $82,847)
  const tier2 = calculateCCB({ afni: 100000, under6: 1, age6to17: 0, rrsp: 10000, year: '2026-2027' });
  assert.equal(tier2.base.annual, 4485.1);
  assert.equal(tier2.boosted.annual, 4805.1);
  assert.equal(tier2.extraAnnual, 320);

  // 3 children Tier 2 (base2 = $8,476)
  const threeKids = calculateCCB({ afni: 92847, under6: 2, age6to17: 1, rrsp: 0, year: '2026-2027' });
  assert.equal(threeKids.base.annual, 13921);

  // 4+ children Tier 2 (23% / $10,260 + 9.5%)
  const fourKids = calculateCCB({ afni: 92847, under6: 2, age6to17: 2, rrsp: 0, year: '2026-2027' });
  assert.equal(fourKids.base.annual, 18870);

  // Shared custody 50% (odd-cent half-up: 8156.93 / 2 = 4078.465 -> 4078.47)
  const shared = calculateCCB({ afni: 75000, under6: 1, age6to17: 1, rrsp: 5000, sharedCustody: true, year: '2026-2027' });
  assert.equal(shared.base.annualExact, 10076.995 * 0.5);
  assert.equal(shared.base.annual, 5038.5);
  assert.equal(shared.extraAnnual, 337.5);
  const sharedOdd = calculateCCB({ afni: 38238, under6: 1, age6to17: 0, rrsp: 0, sharedCustody: true, year: '2026-2027' });
  assert.equal(sharedOdd.base.annual, 4078.47);
  assert.equal(sharedOdd.base.monthly, 339.87);

  // 2025-2026 benefit year
  const priorYear = calculateCCB({ afni: 37487, under6: 1, age6to17: 1, rrsp: 0, year: '2025-2026' });
  assert.equal(priorYear.base.annual, 7997 + 6748);

  // Legacy calculateCCB negative / NaN clamping compatibility
  const bad = calculateCCB({ afni: -5000, under6: 'abc', age6to17: 99, rrsp: -100 });
  assert.equal(bad.input.afni, 0);
  assert.equal(bad.input.under6, 0);
  assert.equal(bad.input.age6to17, 10);
  assert.equal(bad.input.rrsp, 0);
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html,offlineHTML(),'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const home = '<a id="moreApps" href="https://peterkuo.github.io/webApps/" target="_blank" rel="noopener noreferrer" data-text="moreApps">More apps by TaiOne</a>';
  assert.ok(html.includes(home));
  const stripped = html.replace(home, '').replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+&amp;lang=en"/);
  assert.doesNotMatch(read('style.css'),/@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {document:{
    addEventListener(type,fn) { if (type==='keydown') keydown=fn; },
    getElementById(id) { assert.equal(id,'offline');return {click(){calls++;}}; }
  }});
  for (const [ctrlKey,metaKey] of [[false,true],[true,false],[false,false]]) {
    keydown({ctrlKey,metaKey,key:'s',cancelable:true,preventDefault(){}});
  }
  assert.equal(calls,2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url),url);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking','latest','updated','updateFailed','checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true,false]) {
    const link = {href:'./offline.html'};
    const urls = [];
    runInNewContext(read('version.js')+'\n'+read('download.js'), {
      document:{getElementById:()=>link,addEventListener(){}},
      installedMode:true, window:{caches:{}}, navigator:{serviceWorker:{ready:Promise.resolve({scope:'https://example.org/app/'})}},
      caches:{match:async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      }},
      URL:{createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; }}
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match:async () => version(installed),
    addAll:async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {registration:{scope:'https://example.org/app/'},
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting(){}, clients:{claim(){}}};
  runInNewContext(read('sw.js'), {self, Request:class {},
    caches:{open:async () => cache, keys:async () => ['webapp:https://example.org/other/:manual']},
    fetch:async url => { calls.push(url); return version(online); }});
  let ready;
  const event = {waitUntil(p) { ready = p; }, ports:[{postMessage:n => replies.push(n)}]};
  for (const stage of ['install','activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2,3,4]) {
    events.message({...event, data:'check-and-update'});
    await ready;
  }
  assert.deepEqual(calls,['./version.js','./version.js','install','./version.js','install']);
  assert.deepEqual(replies,[2,3,null]);
  assert.equal(installed,3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  for (const busy of [false,true]) {
    let checks = 0, reloads = 0;
    const hint = {dataset:{text:"browserUpdates"}};
    const elements = {update:{}, updateStatus:{dataset:{}}, language:{addEventListener(){}},
      trash:{disabled:!busy}, undo:{disabled:true}};
    const document = {documentElement:{lang:'en'}, visibilityState:'visible',
      getElementById:id => elements[id], querySelector:q => q==='[data-text="browserUpdates"]' ? hint : q==='dialog' ? {open:true} : null};
    const active = {postMessage(message,[port]) {
      assert.equal(message,'check-and-update');
      checks++;
      port.postMessage(10);
    }};
    const navigator = {standalone:true,serviceWorker:{controller:active,register:async () => ({}), ready:Promise.resolve({active})}};
    runInNewContext(read('site.js'), {document, navigator, messages, RELEASE:'v009', hasUserEdits:busy,
      matchLanguage:() => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location:{protocol:'https:', search:'', reload:() => reloads++}});
    assert.equal(hint.dataset.text,'updates');
    assert.equal(hint.textContent,messages.en.updates);
    assert.equal(checks,0);
    await elements.update.onclick();
    assert.equal(checks,1);
    assert.equal(reloads,busy ? 0 : 1);
    assert.equal(elements.updateStatus.textContent,messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 locales', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.equal(Object.keys(names).length, 18);
  validateDirectoryNames(names, 'ca-ccb-check');
});

test('browser launches advance independently from installed windows, including offline retries',async()=>{
  const scope='https://example.org/app/';
  const events={}, state={manual:1,browser:1};
  let online=2, checks=0, broken=false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key=>({
      match:async()=>version(state[mode(key)]),
      addAll:async()=>{if(broken)throw Error('offline');state[mode(key)]=online;}
    }),
    match:async(file,{cacheName})=>new Response('<head></head><script src="./app.js"></script>'+state[mode(cacheName)])
  };
  const self={registration:{scope},addEventListener(k,fn){events[k]=fn;}};
  runInNewContext(read('sw.js'),{self,caches,Request:class {}, Response,URL,setTimeout,clearTimeout,
    fetch:async()=>{checks++;return version(online);}});
  async function open(search){
    let result;
    events.fetch({request:{url:scope+search,mode:'navigate',method:'GET'},respondWith(p){result=p;}});
    return (await result).text();
  }
  assert.match(await open('?lang=fr'),/navigator.standalone/);
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,0);
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,1);
  online=3;broken=true;
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,2);
  broken=false;
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,2);
  assert.match(await open('?__launch=browser'),/__assets=browser.*3$/);
  assert.deepEqual(state,{manual:1,browser:3});
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/ca-ccb-check/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location:new URL(url), navigator:{onLine:online}, window:{self,top:frame ? {} : self},
      document, fetch:(u,options) => { hits.push([new URL(u),options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length,0);
    document.visibilityState = 'visible';
    for (let i=0; i<2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=fr&room=private#private','index.html']) {
    const hits = simulate(entry+suffix);
    assert.equal(hits.length,1);
    const [[u,options]] = hits;
    assert.equal(u.origin+u.pathname,'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()],['p','t','rnd']);
    assert.equal(u.searchParams.get('p'),'/ca-ccb-check/');
    assert.equal(u.searchParams.get('t'),'ca-ccb-check');
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'origin');
  }
  for (const addr of ['file:///ca-ccb-check/index.html','http://localhost/ca-ccb-check/',
    'https://example.org/ca-ccb-check/',entry+'other.html',entry+'offline.html',entry+'nested/']) {
    assert.equal(simulate(addr).length,0);
  }
  assert.equal(simulate(entry,false).length,0);
  assert.equal(simulate(entry,true,true).length,0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page,/src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker,/\.\/history\//);
  assert.doesNotMatch(read('offline.html'),/id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle','pastCurrent','pastHint','openPast','savePast','pastAll',
        'pastLoading','pastEmpty','pastUnavailable']) assert.ok(t[key]?.trim(),key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version,/^v\d{3,}$/);
  for (const {version,date,commit} of rows) {
    assert.match(version,/^v\d{3,}$/);
    assert.ok(!blocked.includes(version),version+' is blocked');
    assert.match(date,/^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit,/^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number>0 && number<previous);
    previous = number;
    const file = version+'.html';
    files.push(file);
    const html = read('history/'+file);
    assert.ok(html.includes("const RELEASE = '"+version+"';"));
    assert.match(html,/Content-Security-Policy.*default-src 'none'/);
    assert.match(html,/MIT License/);
    assert.doesNotMatch(html,/serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:ca-ccb-check:"+version+":' + "),file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(),files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html,version,license),/Content-Security-Policy/);
  assert.throws(() => fixedHTML(html.replace('webApps/"', 'webApps/other"'), version, license));
  assert.throws(() => fixedHTML(html + '<a id="moreApps" href="https://peterkuo.github.io/webApps/" target="_blank" rel="noopener noreferrer" data-text="moreApps">More apps by TaiOne</a>', version, license));
  assert.throws(()=>fixedHTML(html+'fetch(url)',version,license));
  assert.throws(()=>fixedHTML(html,version,''));
  assert.throws(()=>fixedHTML(html+'localStorage.clear()',version,license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('qr.js helper must be called directly instead of QrEncode.encodeQR', () => {
  if (!existsSync('qr.js')) return;
  const targets = ['index.html', ...readdirSync('.').filter(f => f.endsWith('.js') && f !== 'qr.js')];
  for (const file of targets) {
    assert.doesNotMatch(read(file), /\bQrEncode\.encodeQR\b/, file + ' must call QrEncode(url, ...) directly');
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});
