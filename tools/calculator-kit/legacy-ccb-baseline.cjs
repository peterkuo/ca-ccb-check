'use strict';

// Official CRA Canada Child Benefit (CCB) calculation parameters.
// Sources: canada.ca (CRA CCB calculation sheets & indexation tables).
const CCB_YEARS = Object.freeze({
  '2026-2027': Object.freeze({
    id: '2026-2027',
    label: 'Jul 2026 ??Jun 2027',
    taxYear: '2025',
    maxUnder6: 8157,
    maxAge6to17: 6883,
    t1: 38237,
    t2: 82847,
    tiers: Object.freeze({
      1: Object.freeze({ rate1: 0.07, base2: 3123, rate2: 0.032 }),
      2: Object.freeze({ rate1: 0.135, base2: 6022, rate2: 0.057 }),
      3: Object.freeze({ rate1: 0.19, base2: 8476, rate2: 0.08 }),
      4: Object.freeze({ rate1: 0.23, base2: 10260, rate2: 0.095 })
    })
  }),
  '2025-2026': Object.freeze({
    id: '2025-2026',
    label: 'Jul 2025 ??Jun 2026',
    taxYear: '2024',
    maxUnder6: 7997,
    maxAge6to17: 6748,
    t1: 37487,
    t2: 81222,
    tiers: Object.freeze({
      1: Object.freeze({ rate1: 0.07, base2: 3061, rate2: 0.032 }),
      2: Object.freeze({ rate1: 0.135, base2: 5904, rate2: 0.057 }),
      3: Object.freeze({ rate1: 0.19, base2: 8310, rate2: 0.08 }),
      4: Object.freeze({ rate1: 0.23, base2: 10059, rate2: 0.095 })
    })
  })
});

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

function computeBenefitForAfni(afni, under6, age6to17, sharedCustody, cfg) {
  const totalChildren = under6 + age6to17;
  if (totalChildren <= 0) {
    return {
      afni,
      maxAnnual: 0,
      reduction: 0,
      annual: 0,
      monthly: 0,
      bracket: 'none',
      marginalRate: 0
    };
  }
  const maxAnnual = under6 * cfg.maxUnder6 + age6to17 * cfg.maxAge6to17;
  const tier = cfg.tiers[Math.min(totalChildren, 4)];
  let reduction = 0;
  let bracket = 'full';
  let marginalRate = 0;

  if (afni <= cfg.t1) {
    reduction = 0;
    bracket = 'full';
    marginalRate = 0;
  } else if (afni <= cfg.t2) {
    reduction = (afni - cfg.t1) * tier.rate1;
    bracket = 'tier1';
    marginalRate = tier.rate1;
  } else {
    reduction = tier.base2 + (afni - cfg.t2) * tier.rate2;
    bracket = 'tier2';
    marginalRate = tier.rate2;
  }

  const fullAnnual = Math.max(0, maxAnnual - reduction);
  const custodyFactor = sharedCustody ? 0.5 : 1;
  const annual = fullAnnual * custodyFactor;
  const monthly = annual / 12;
  const effectiveMarginal = fullAnnual > 0 ? marginalRate * custodyFactor : 0;

  return {
    afni,
    maxAnnual: maxAnnual * custodyFactor,
    reduction: Math.min(maxAnnual, reduction) * custodyFactor,
    annual,
    monthly,
    bracket: fullAnnual === 0 ? 'phasedOut' : bracket,
    marginalRate: effectiveMarginal
  };
}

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

  const base = computeBenefitForAfni(afni, under6, age6to17, sharedCustody, cfg);
  const boostedAfni = Math.max(0, afni - rrsp);
  const boosted = computeBenefitForAfni(boostedAfni, under6, age6to17, sharedCustody, cfg);

  const extraAnnual = Math.max(0, boosted.annual - base.annual);
  const extraMonthly = extraAnnual / 12;
  const effectiveBoostPct = rrsp > 0 ? (extraAnnual / rrsp) * 100 : 0;
  const roomToFloor = Math.max(0, afni - cfg.t1);

  return {
    year: yearId,
    config: cfg,
    input: { afni, rrsp, under6, age6to17, sharedCustody, totalChildren },
    base,
    boosted,
    extraAnnual,
    extraMonthly,
    effectiveBoostPct,
    roomToFloor
  };
}

module.exports = { CCB_YEARS, calculateCCB };
