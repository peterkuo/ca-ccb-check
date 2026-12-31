'use strict';

// Single-engine adapter backed by calculator-kit (calc-kit.js + calc-descriptor.js).
// Source of truth: tools/calculator-kit/descriptor.json.
const LAW_META = Object.freeze({
  region: 'CA',
  jurisdiction: 'CA-Federal',
  taxYear: '2026-2027 (2025 AFNI)',
  effectiveFrom: '2026-07-01',
  effectiveTo: '2027-06-30',
  reviewDue: '2027-06-01',
  authority: 'Canada Revenue Agency (CRA)',
  officialUrl: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview/canada-child-benefit-we-calculate-your-ccb.html',
  checkedAt: '2026-12-31',
  timeZone: 'America/Toronto'
});

const STORAGE_KEYS = Object.freeze({
  state: 'ca-ccb-check.state.v1',
  language: 'ca-ccb-check.language'
});

const EVAL_DATE_BY_YEAR = Object.freeze({
  '2026-2027': '2026-07-01',
  '2025-2026': '2025-07-01'
});

const _ckRoot = typeof globalThis !== 'undefined' ? globalThis : this;
const _CK = (typeof module === 'object' && module.exports && !_ckRoot.CalculatorKit)
  ? require('./calc-kit.js')
  : _ckRoot.CalculatorKit;
const _DESC = (typeof module === 'object' && module.exports && !_ckRoot.CalculatorDescriptor)
  ? require('./calc-descriptor.js')
  : _ckRoot.CalculatorDescriptor;

if (!_CK || !_DESC) {
  throw new Error('ca-ccb-check: calc-kit.js and calc-descriptor.js must be loaded before ccb.js');
}

const ccbEngine = _CK.createCalculatorEngine(_DESC);

function buildYearConfig(yearId, label, taxYear, params) {
  const tiers = {};
  for (const n of ['1', '2', '3', '4']) {
    const t = params.tiersByCount[n];
    tiers[n] = Object.freeze({
      rate1: Number(t.rate1Bps) / 10000,
      base2: Number(t.base2Cad),
      rate2: Number(t.rate2Bps) / 10000
    });
  }
  return Object.freeze({
    id: yearId,
    label,
    taxYear,
    evaluationDate: EVAL_DATE_BY_YEAR[yearId],
    maxUnder6: Number(params.maxUnder6Cad),
    maxAge6to17: Number(params.max6To17Cad),
    t1: Number(params.t1Cad),
    t2: Number(params.t2Cad),
    tiers: Object.freeze(tiers)
  });
}

// Derived directly from CalculatorDescriptor.params (single source of truth).
const CCB_YEARS = Object.freeze({
  '2026-2027': buildYearConfig('2026-2027', 'Jul 2026 – Jun 2027', '2025', _DESC.params.cra2026_27),
  '2025-2026': buildYearConfig('2025-2026', 'Jul 2025 – Jun 2026', '2024', _DESC.params.cra2025_26)
});

function getLawReviewStatus(now = new Date()) {
  const res = _CK.checkLawReviewDue(LAW_META, now);
  return {
    due: Boolean(res?.due),
    localDate: res?.localDate || null,
    reviewDue: LAW_META.reviewDue
  };
}

function parseStrictMoneyCad(raw) {
  return _CK.parseStrictInputNumber(String(raw ?? ''), {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: true,
    allowSpaceGrouping: true,
    signed: false,
    min: 0n,
    max: 9999999n
  });
}

function clampMoney(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(9999999, Math.round(n));
}

function clampChildren(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(10, Math.floor(n));
}

function centsToNumber(minor) {
  return Number(minor) / 100;
}

function x20kToNumber(val) {
  return Number(val) / 20000;
}

function mapEngineResult(yearId, cfg, inputObj, res) {
  const o = res.snapshot.outputs;
  const baseAnnual = centsToNumber(o.annualCcbCad);
  const baseMonthly = centsToNumber(o.monthlyCcbCad);
  const baseMaxAnnual = centsToNumber(o.maxAnnualCcbCad);
  const baseReduction = centsToNumber(o.reduction);
  const boostedAnnual = centsToNumber(o.boostedAnnualCcbCad);
  const boostedMonthly = centsToNumber(o.boostedMonthlyCcbCad);
  const boostedReduction = centsToNumber(o.boostedReduction);
  const extraAnnual = centsToNumber(o.extraAnnualCcbCad);
  const extraMonthly = centsToNumber(o.extraMonthlyCcbCad);
  const effectiveBoostPct = Number(o.effectiveBoostTenthsPct) / 10;
  const roomToFloor = Number(o.roomToFloorCad);

  return {
    ok: true,
    year: yearId,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: res.snapshot.evaluationDate,
    reviewNotice: res.snapshot.reviewNotice,
    config: cfg,
    input: inputObj,
    base: {
      afni: Number(o.checkedAfni),
      maxAnnual: baseMaxAnnual,
      reduction: baseReduction,
      annual: baseAnnual,
      annualExact: x20kToNumber(o.baseAnnualX20k),
      monthly: baseMonthly,
      bracket: o.bracket,
      marginalRate: Number(o.marginalRateBps) / 10000
    },
    boosted: {
      afni: Number(o.boostedAfniCad),
      maxAnnual: baseMaxAnnual,
      reduction: boostedReduction,
      annual: boostedAnnual,
      annualExact: x20kToNumber(o.boostAnnualX20k),
      monthly: boostedMonthly,
      bracket: o.boostedBracket,
      marginalRate: Number(o.boostedMarginalRateBps) / 10000
    },
    extraAnnual,
    extraAnnualExact: x20kToNumber(o.extraAnnualX20k),
    extraMonthly,
    effectiveBoostPct,
    roomToFloor,
    cents: {
      maxAnnual: o.maxAnnualCcbCad,
      reduction: o.reduction,
      annual: o.annualCcbCad,
      monthly: o.monthlyCcbCad,
      boostedAnnual: o.boostedAnnualCcbCad,
      boostedMonthly: o.boostedMonthlyCcbCad,
      extraAnnual: o.extraAnnualCcbCad,
      extraMonthly: o.extraMonthlyCcbCad
    },
    snapshot: res.snapshot
  };
}

// Strict evaluation API: never clamps invalid/negative/decimal/garbage inputs.
function evaluateCCB(rawInput, options) {
  if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
    return { ok: false, status: 'invalid', errorField: 'afniCad', reason: 'invalid-input', actionsAllowed: false };
  }
  const yearId = Object.hasOwn(CCB_YEARS, rawInput.year) ? rawInput.year : '2026-2027';
  const cfg = CCB_YEARS[yearId];
  const evalDate = options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined
    ? options.evaluationDate
    : cfg.evaluationDate;

  const engineInput = {
    afniCad: rawInput.afniCad !== undefined ? rawInput.afniCad : rawInput.afni,
    childrenUnder6: rawInput.childrenUnder6 !== undefined ? rawInput.childrenUnder6 : rawInput.under6,
    children6To17: rawInput.children6To17 !== undefined ? rawInput.children6To17 : rawInput.age6to17,
    rrspCad: rawInput.rrspCad !== undefined ? rawInput.rrspCad : rawInput.rrsp,
    sharedCustody: rawInput.sharedCustody !== undefined ? rawInput.sharedCustody : false
  };

  const res = ccbEngine.evaluate(engineInput, { evaluationDate: evalDate });
  if (!res || !res.actionsAllowed) {
    return {
      ok: false,
      status: res?.status || 'invalid',
      errorField: res?.errorField || 'afniCad',
      reason: res?.reason || 'invalid-calculation',
      actionsAllowed: false,
      ruleSetId: res?.ruleSetId || null,
      evaluationDate: evalDate
    };
  }

  const o = res.snapshot.outputs;
  const inputObj = {
    afni: Number(o.checkedAfni),
    rrsp: Number(o.checkedRrsp),
    under6: Number(o.checkedUnder6),
    age6to17: Number(o.checked6To17),
    sharedCustody: Boolean(engineInput.sharedCustody === true || engineInput.sharedCustody === 'true'),
    totalChildren: Number(o.totalChildren)
  };
  return mapEngineResult(yearId, cfg, inputObj, res);
}

// Backward-compatible adapter API: clamps legacy out-of-range callers then delegates to the same single engine.
function calculateCCB(rawInput) {
  const input = rawInput && typeof rawInput === 'object' ? rawInput : {};
  const yearId = Object.hasOwn(CCB_YEARS, input.year) ? input.year : '2026-2027';
  const cfg = CCB_YEARS[yearId];
  const afni = clampMoney(input.afni);
  const rrsp = clampMoney(input.rrsp);
  const under6 = clampChildren(input.under6);
  const age6to17 = clampChildren(input.age6to17);
  const sharedCustody = Boolean(input.sharedCustody);
  const totalChildren = under6 + age6to17;

  const res = ccbEngine.evaluate(
    {
      afniCad: String(afni),
      childrenUnder6: String(under6),
      children6To17: String(age6to17),
      rrspCad: String(rrsp),
      sharedCustody
    },
    { evaluationDate: cfg.evaluationDate }
  );

  if (!res || !res.actionsAllowed) {
    throw new Error('ca-ccb-check engine evaluation failed: ' + (res?.reason || 'unknown'));
  }

  return mapEngineResult(
    yearId,
    cfg,
    { afni, rrsp, under6, age6to17, sharedCustody, totalChildren },
    res
  );
}

if (typeof module === 'object' && module.exports) {
  module.exports = {
    LAW_META,
    STORAGE_KEYS,
    CCB_YEARS,
    ccbEngine,
    getLawReviewStatus,
    parseStrictMoneyCad,
    evaluateCCB,
    calculateCCB
  };
}
