'use strict';

const el = id => document.getElementById(id);
const langStorageKey = STORAGE_KEYS.language;
const stateStorageKey = STORAGE_KEYS.state;

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  afni: 75000,
  under6: 1,
  age6to17: 0,
  rrsp: 5000,
  sharedCustody: false,
  year: '2026-2027'
});

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let toastTimer = 0;
let undoSnapshot = null;
let hasUserEdits = false;
let state = { ...DEFAULT_STATE };
const draftErrors = { afni: null, rrsp: null };
let lastValidSnapshot = null;

function hasDraftErrors() {
  return Boolean(draftErrors.afni || draftErrors.rrsp);
}

function showToast(message, durationMs = 1800, onUndo = null) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (undoBtn) {
    if (typeof onUndo === 'function') {
      undoBtn.hidden = false;
      undoBtn.onclick = () => {
        clearTimeout(toastTimer);
        hideToast();
        onUndo();
      };
    } else {
      undoBtn.hidden = true;
      undoBtn.onclick = null;
    }
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

function hideToast() {
  if (!toast) return;
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function sanitizeState(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const afniRaw = data.afni !== undefined ? data.afni : data.afniCad;
  const rrspRaw = data.rrsp !== undefined ? data.rrsp : data.rrspCad;
  const u6Raw = data.under6 !== undefined ? data.under6 : data.childrenUnder6;
  const o6Raw = data.age6to17 !== undefined ? data.age6to17 : data.children6To17;
  const afniNum = Number(afniRaw);
  const rrspNum = Number(rrspRaw);
  const u6Num = Number(u6Raw);
  const o6Num = Number(o6Raw);
  return {
    schemaVersion: 1,
    afni: Number.isFinite(afniNum) ? Math.max(0, Math.min(9999999, Math.round(afniNum))) : DEFAULT_STATE.afni,
    under6: Number.isFinite(u6Num) ? Math.max(0, Math.min(10, Math.floor(u6Num))) : DEFAULT_STATE.under6,
    age6to17: Number.isFinite(o6Num) ? Math.max(0, Math.min(10, Math.floor(o6Num))) : DEFAULT_STATE.age6to17,
    rrsp: Number.isFinite(rrspNum) ? Math.max(0, Math.min(9999999, Math.round(rrspNum))) : DEFAULT_STATE.rrsp,
    sharedCustody: data.sharedCustody === true || data.sharedCustody === 'true',
    year: data.year === '2025-2026' ? '2025-2026' : '2026-2027'
  };
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (typeof parsed.schemaVersion === 'number' && parsed.schemaVersion > 1) return null;
    return sanitizeState(parsed);
  } catch {
    return null;
  }
}

function saveState() {
  if (hasDraftErrors()) return;
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(state));
  } catch {}
}

function parseHashState() {
  const hash = location.hash ? location.hash.slice(1) : '';
  if (!hash) return null;
  const params = new URLSearchParams(hash);
  const hasAny = ['afni', 'afniCad', 'u6', 'childrenUnder6', 'o6', 'children6To17', 'rrsp', 'rrspCad']
    .some(k => params.has(k));
  if (!hasAny) return null;

  const afniStr = params.has('afni') ? params.get('afni') : params.get('afniCad');
  const rrspStr = params.has('rrsp') ? params.get('rrsp') : params.get('rrspCad');
  const u6Str = params.has('u6') ? params.get('u6') : params.get('childrenUnder6');
  const o6Str = params.has('o6') ? params.get('o6') : params.get('children6To17');

  const candidate = {
    afni: afniStr !== null ? afniStr : String(DEFAULT_STATE.afni),
    under6: u6Str !== null ? u6Str : String(DEFAULT_STATE.under6),
    age6to17: o6Str !== null ? o6Str : String(DEFAULT_STATE.age6to17),
    rrsp: rrspStr !== null ? rrspStr : String(DEFAULT_STATE.rrsp),
    sharedCustody: params.get('custody') === 'shared' || params.get('sharedCustody') === 'true',
    year: params.get('year') === '2025-2026' ? '2025-2026' : '2026-2027'
  };
  const checked = evaluateCCB(candidate);
  if (!checked.ok) return null;
  return sanitizeState(candidate);
}

function buildShareHash() {
  const params = new URLSearchParams();
  params.set('afni', String(state.afni));
  params.set('u6', String(state.under6));
  params.set('o6', String(state.age6to17));
  params.set('rrsp', String(state.rrsp));
  if (state.sharedCustody) params.set('custody', 'shared');
  if (state.year !== '2026-2027') params.set('year', state.year);
  return '#' + params.toString();
}

function currentLangCode() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtMoney(amount, decimals = 2) {
  const lang = currentLangCode() === 'fr' ? 'fr-CA' : 'en-CA';
  return new Intl.NumberFormat(lang, {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(amount);
}

function fmtInt(value) {
  const lang = currentLangCode() === 'fr' ? 'fr-CA' : 'en-CA';
  return Math.max(0, Math.round(value)).toLocaleString(lang);
}

function fmtPct(ratio, minFrac = 1, maxFrac = 1) {
  const lang = currentLangCode() === 'fr' ? 'fr-CA' : 'en-CA';
  return new Intl.NumberFormat(lang, {
    style: 'percent',
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac
  }).format(ratio);
}

function yearLabel(t, yearId) {
  return yearId === '2025-2026' ? t.yearLabel2025 : t.yearLabel2026;
}

function renderRichText(target, template, tokens) {
  if (!target) return;
  let text = String(template || '');
  for (const [key, val] of Object.entries(tokens || {})) {
    text = text.replaceAll('{' + key + '}', String(val));
  }
  target.replaceChildren();
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const strong = document.createElement('strong');
      strong.textContent = part.slice(2, -2);
      target.append(strong);
    } else if (part) {
      target.append(document.createTextNode(part));
    }
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

const hashInit = parseHashState();
const savedInit = loadSavedState();
if (hashInit) {
  state = hashInit;
  hasUserEdits = true;
} else if (savedInit) {
  state = savedInit;
}

function setFieldError(inputId, msg) {
  const input = el(inputId);
  if (!input) return;
  const row = input.closest('.money-row');
  const errId = inputId + 'Error';
  let errEl = el(errId);
  if (!msg) {
    if (errEl) errEl.remove();
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-errormessage');
    if (row) row.classList.remove('is-invalid');
    return;
  }
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-errormessage', errId);
  if (row) row.classList.add('is-invalid');
  if (!errEl) {
    errEl = document.createElement('small');
    errEl.id = errId;
    errEl.className = 'field-error';
    errEl.setAttribute('role', 'alert');
    (row || input).insertAdjacentElement('afterend', errEl);
  }
  errEl.textContent = msg;
}

function clearDraftError(key, inputId) {
  draftErrors[key] = null;
  setFieldError(inputId, null);
}

function clearAllDraftErrors() {
  clearDraftError('afni', 'afniInput');
  clearDraftError('rrsp', 'rrspInput');
}

function updateReviewNotice(t) {
  const notice = el('reviewNotice');
  if (!notice) return;
  const status = getLawReviewStatus();
  if (status.due) {
    notice.textContent = t.reviewDueBanner.replace('{date}', status.reviewDue);
    notice.hidden = false;
  } else {
    notice.hidden = true;
  }
}

function translate() {
  const code = currentLangCode();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.appTitle + ' — ' + t.appSubtitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  el('u6Dec').setAttribute('aria-label', t.decreaseUnder6);
  el('u6Inc').setAttribute('aria-label', t.increaseUnder6);
  el('o6Dec').setAttribute('aria-label', t.decreaseAge6to17);
  el('o6Inc').setAttribute('aria-label', t.increaseAge6to17);
  el('afniSlider').setAttribute('aria-label', t.afniSliderAria);
  el('rrspSlider').setAttribute('aria-label', t.rrspSliderAria);
  for (const node of document.querySelectorAll('[data-text]')) {
    node.textContent = t[node.dataset.text];
  }
  for (const chip of document.querySelectorAll('[data-afni]')) {
    chip.textContent = fmtMoney(Number(chip.dataset.afni), 0);
  }
  for (const chip of document.querySelectorAll('[data-rrsp]')) {
    chip.textContent = fmtMoney(Number(chip.dataset.rrsp), 0);
  }
  if (!draftErrors.afni) el('afniInput').value = fmtInt(state.afni);
  if (!draftErrors.rrsp) el('rrspInput').value = fmtInt(state.rrsp);
  if (draftErrors.afni) setFieldError('afniInput', t.invalidMoneyRange);
  if (draftErrors.rrsp) setFieldError('rrspInput', t.invalidMoneyRange);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ca-ccb-check', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  updateReviewNotice(t);
  renderGuide(t);
  renderResult();
}

function renderGuide(t) {
  const cfg = CCB_YEARS[state.year];
  const tokens = {
    t1: fmtMoney(cfg.t1, 0),
    t2: fmtMoney(cfg.t2, 0),
    u6: fmtMoney(cfg.maxUnder6, 0),
    o6: fmtMoney(cfg.maxAge6to17, 0)
  };
  renderRichText(el('guideP1'), t.guideP1, tokens);
  renderRichText(el('guideP2'), t.guideP2, tokens);
  renderRichText(el('guideP3'), t.guideP3, tokens);
  renderRichText(el('guideDisclaimer'), t.guideDisclaimer, tokens);
}

function syncInputWidgets() {
  const afniInput = el('afniInput');
  if (!draftErrors.afni && document.activeElement !== afniInput) {
    afniInput.value = fmtInt(state.afni);
  }
  el('afniSlider').value = String(Math.min(200000, state.afni));

  const rrspInput = el('rrspInput');
  if (!draftErrors.rrsp && document.activeElement !== rrspInput) {
    rrspInput.value = fmtInt(state.rrsp);
  }
  el('rrspSlider').value = String(Math.min(35000, state.rrsp));

  el('u6Count').textContent = String(state.under6);
  el('o6Count').textContent = String(state.age6to17);
  el('u6Dec').disabled = state.under6 <= 0;
  el('u6Inc').disabled = state.under6 >= 10;
  el('o6Dec').disabled = state.age6to17 <= 0;
  el('o6Inc').disabled = state.age6to17 >= 10;

  el('custodySelect').value = state.sharedCustody ? 'shared' : 'full';
  el('yearSelect').value = state.year;

  for (const chip of document.querySelectorAll('[data-afni]')) {
    chip.setAttribute('aria-pressed', String(!draftErrors.afni && Number(chip.dataset.afni) === state.afni));
  }
  for (const chip of document.querySelectorAll('[data-rrsp]')) {
    chip.setAttribute('aria-pressed', String(!draftErrors.rrsp && Number(chip.dataset.rrsp) === state.rrsp));
  }
}

function renderResult() {
  const t = messages[currentLangCode()];
  const cfg = CCB_YEARS[state.year];
  const invalid = hasDraftErrors();
  const res = invalid ? null : evaluateCCB(state);
  const effectiveInvalid = invalid || !res || !res.ok;

  const resultCard = el('resultCard');
  if (resultCard) resultCard.classList.toggle('is-invalid', effectiveInvalid);
  el('yearBadge').textContent = state.year === '2026-2027' ? '2026–27' : '2025–26';
  el('sharedBadge').hidden = !state.sharedCustody;
  el('u6Max').textContent = t.under6Max.replace('{amt}', fmtMoney(cfg.maxUnder6, 0));
  el('o6Max').textContent = t.age6to17Max.replace('{amt}', fmtMoney(cfg.maxAge6to17, 0));
  el('disclaimerLine').textContent = t.disclaimerMain.replace('{year}', yearLabel(t, state.year));

  const shareBtn = el('shareBtn');
  const copyLinkBtn = el('copyLinkBtn');
  if (shareBtn) shareBtn.disabled = effectiveInvalid;
  if (copyLinkBtn) copyLinkBtn.disabled = effectiveInvalid;

  const invalidHint = el('invalidResultHint');
  if (invalidHint) invalidHint.hidden = !effectiveInvalid;

  const boostBox = el('boostBox');
  if (effectiveInvalid) {
    lastValidSnapshot = null;
    el('monthlyValue').textContent = '—';
    el('annualValue').textContent = '—';
    el('noChildrenHint').hidden = true;
    boostBox.classList.add('idle');
    el('extraMonthly').textContent = '—';
    el('extraAnnual').textContent = '—';
    el('boostedMonthly').textContent = '—';
    el('boostReturn').textContent = '—';
    el('boostNote').textContent = '';
    return;
  }

  lastValidSnapshot = res;
  el('monthlyValue').textContent = fmtMoney(res.base.monthly, 2);
  el('annualValue').textContent = fmtMoney(res.base.annual, 2);

  const hasKids = res.input.totalChildren > 0;
  el('noChildrenHint').hidden = hasKids;

  const isIdle = !hasKids || state.rrsp === 0 || res.extraAnnual <= 0.005;
  boostBox.classList.toggle('idle', isIdle);

  el('extraMonthly').textContent = '+' + fmtMoney(res.extraMonthly, 2) + ' ' + t.perMonth;
  el('extraAnnual').textContent = '+' + fmtMoney(res.extraAnnual, 2) + t.perYearShort;
  el('boostedMonthly').textContent = fmtMoney(res.boosted.monthly, 2);
  el('boostReturn').textContent = fmtPct(res.effectiveBoostPct / 100, 1, 1);

  const noteEl = el('boostNote');
  if (!hasKids) {
    noteEl.textContent = t.boostIdleHint;
  } else if (res.base.bracket === 'full') {
    noteEl.textContent = t.boostAtFloor.replace('{floor}', fmtMoney(cfg.t1, 0));
  } else if (res.base.bracket === 'phasedOut' && res.extraAnnual <= 0.005) {
    noteEl.textContent = t.boostPhasedOut;
  } else if (state.rrsp === 0) {
    const rateLabel = fmtPct(res.base.marginalRate, 0, 2);
    noteEl.textContent = t.boostAboveFloorOnly
      .replace('{rate}', rateLabel)
      .replace('{room}', fmtMoney(res.roomToFloor, 0))
      .replace('{floor}', fmtMoney(cfg.t1, 0));
  } else {
    const rateLabel = fmtPct(res.base.marginalRate, 0, 2);
    noteEl.textContent = t.boostRateNote
      .replace('{rate}', rateLabel)
      .replace('{room}', fmtMoney(res.roomToFloor, 0))
      .replace('{floor}', fmtMoney(cfg.t1, 0));
  }
}

function updateState(patch, markDirty = true) {
  state = sanitizeState({ ...state, ...patch });
  if (markDirty) hasUserEdits = true;
  saveState();
  syncInputWidgets();
  renderResult();
  renderGuide(messages[currentLangCode()]);
}

function handleMoneyInput(key, inputId, rawValue) {
  const parsed = parseStrictMoneyCad(rawValue);
  if (parsed.status !== 'ok') {
    draftErrors[key] = rawValue;
    setFieldError(inputId, messages[currentLangCode()].invalidMoneyRange);
    syncInputWidgets();
    renderResult();
    return;
  }
  clearDraftError(key, inputId);
  updateState({ [key]: Number(parsed.value) });
}

async function copyWithSelection(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch { /* Fallback to selected textarea below. */ }
  const field = document.createElement('textarea');
  const focus = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  try {
    (document.querySelector('dialog:modal') || document.body).append(field);
    field.focus({ preventScroll: true });
    field.select();
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    field.remove();
    focus?.focus({ preventScroll: true });
  }
}

function wireEvents() {
  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(langStorageKey, choice);
      else localStorage.removeItem(langStorageKey);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };

  window.addEventListener('languagechange', () => {
    if (!choice) translate();
  });

  window.addEventListener('hashchange', () => {
    const next = parseHashState();
    if (next) {
      clearAllDraftErrors();
      updateState(next);
    }
  });

  el('help').onclick = () => dialog.showModal();

  el('afniInput').addEventListener('input', e => {
    handleMoneyInput('afni', 'afniInput', e.target.value);
  });
  el('afniInput').addEventListener('blur', () => {
    if (!draftErrors.afni) el('afniInput').value = fmtInt(state.afni);
  });
  el('afniSlider').addEventListener('input', e => {
    clearDraftError('afni', 'afniInput');
    updateState({ afni: Number(e.target.value) });
  });

  el('rrspInput').addEventListener('input', e => {
    handleMoneyInput('rrsp', 'rrspInput', e.target.value);
  });
  el('rrspInput').addEventListener('blur', () => {
    if (!draftErrors.rrsp) el('rrspInput').value = fmtInt(state.rrsp);
  });
  el('rrspSlider').addEventListener('input', e => {
    clearDraftError('rrsp', 'rrspInput');
    updateState({ rrsp: Number(e.target.value) });
  });

  for (const chip of document.querySelectorAll('[data-afni]')) {
    chip.onclick = () => {
      clearDraftError('afni', 'afniInput');
      updateState({ afni: Number(chip.dataset.afni) });
    };
  }
  for (const chip of document.querySelectorAll('[data-rrsp]')) {
    chip.onclick = () => {
      clearDraftError('rrsp', 'rrspInput');
      updateState({ rrsp: Number(chip.dataset.rrsp) });
    };
  }

  el('u6Dec').onclick = () => updateState({ under6: state.under6 - 1 });
  el('u6Inc').onclick = () => updateState({ under6: state.under6 + 1 });
  el('o6Dec').onclick = () => updateState({ age6to17: state.age6to17 - 1 });
  el('o6Inc').onclick = () => updateState({ age6to17: state.age6to17 + 1 });

  el('custodySelect').onchange = e => updateState({ sharedCustody: e.target.value === 'shared' });
  el('yearSelect').onchange = e => updateState({ year: e.target.value });

  el('resetBtn').onclick = () => {
    undoSnapshot = { ...state };
    clearAllDraftErrors();
    updateState({ afni: 0, under6: 0, age6to17: 0, rrsp: 0, sharedCustody: false, year: '2026-2027' });
    const t = messages[currentLangCode()];
    showToast(t.resetToast, 4500, () => {
      if (!undoSnapshot) return;
      const prev = undoSnapshot;
      undoSnapshot = null;
      clearAllDraftErrors();
      updateState(prev);
      showToast(messages[currentLangCode()].restoredToast, 1800);
    });
  };

  async function shareEstimate(linkOnly) {
    if (hasDraftErrors() || !lastValidSnapshot || !lastValidSnapshot.ok) return;
    const t = messages[currentLangCode()];
    const res = lastValidSnapshot;
    const baseUrl = location.protocol === 'file:'
      ? 'https://peterkuo.github.io/ca-ccb-check/'
      : location.origin + location.pathname;
    const shareUrl = baseUrl + buildShareHash();
    if (location.protocol !== 'file:') {
      history.replaceState(null, '', shareUrl);
    }

    const afniKey = state.sharedCustody ? 'shareSummaryAfniShared' : 'shareSummaryAfni';
    const summary = linkOnly
      ? shareUrl
      : [
          t.shareSummaryTitle.replace('{title}', t.appTitle).replace('{year}', yearLabel(t, state.year)),
          t[afniKey]
            .replace('{afni}', fmtMoney(state.afni, 0))
            .replace('{u6}', String(state.under6))
            .replace('{o6}', String(state.age6to17)),
          t.shareSummaryCcb
            .replace('{monthly}', fmtMoney(res.base.monthly, 2))
            .replace('{annual}', fmtMoney(res.base.annual, 2)),
          t.shareSummaryRrsp
            .replace('{rrsp}', fmtMoney(state.rrsp, 0))
            .replace('{extraMo}', fmtMoney(res.extraMonthly, 2))
            .replace('{extraYr}', fmtMoney(res.extraAnnual, 2)),
          shareUrl
        ].join('\n');

    if (!linkOnly && navigator.share) {
      try {
        await navigator.share({ title: t.appTitle, text: summary, url: shareUrl });
        showToast(t.sharedToast);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    if (navigator.clipboard?.writeText || typeof document.execCommand === 'function') {
      try {
        await copyWithSelection(summary);
        showToast(t.copiedToast);
        return;
      } catch {}
    }

    showToast(t.shareFailed, 2800);
  }

  el('shareBtn').onclick = () => shareEstimate(false);
  el('copyLinkBtn').onclick = () => shareEstimate(true);

  el('errorRecoverBtn').onclick = () => {
    try { localStorage.removeItem(stateStorageKey); } catch {}
    el('errorBanner').hidden = true;
    clearAllDraftErrors();
    updateState({ ...DEFAULT_STATE }, false);
  };

  document.addEventListener('keydown', e => {
    if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = document.activeElement?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !dialog.open) {
        e.preventDefault();
        dialog.showModal();
      }
    }
  });
}

window.addEventListener('error', () => {
  const banner = el('errorBanner');
  if (banner) banner.hidden = false;
});
window.addEventListener('unhandledrejection', () => {
  const banner = el('errorBanner');
  if (banner) banner.hidden = false;
});

syncInputWidgets();
wireEvents();
translate();
