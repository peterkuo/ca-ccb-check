'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ca-ccb-check",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CA",
    "jurisdiction": "CA-Federal",
    "taxYear": "2026-2027 (2025 AFNI)",
    "effectiveFrom": "2026-07-01",
    "effectiveTo": "2027-06-30",
    "reviewDue": "2027-06-01",
    "authority": "Canada Revenue Agency (CRA)",
    "officialUrl": "https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview/canada-child-benefit-we-calculate-your-ccb.html",
    "checkedAt": "2026-12-31",
    "timeZone": "America/Toronto",
    "sources": [
      "Income Tax Act Sec. 122.61 — Canada Child Benefit (Benefit Year July 2026 – June 2027: C$8,157 under 6, C$6,883 aged 6–17, AFNI thresholds C$38,237 & C$82,847)",
      "CRA Indexation Adjustment for Personal Income Tax and Benefit Amounts (2026 Benefit Year)",
      "CRA CCB Payment Amounts — Prior Benefit Year July 2025 – June 2026 (2024 AFNI: C$7,997 under 6, C$6,748 aged 6–17, thresholds C$37,487 & C$81,222)"
    ],
    "exclusions": [
      "Federal CCB only; excludes provincial/territorial child benefits (e.g., OCB, BC Family Benefit) and Child Disability Benefit (CDB).",
      "Does not model mid-year birthdays, mixed custody across different children, or RRSP contribution room limits."
    ],
    "assumptions": [
      "AFNI is combined net income (Line 23600) in whole Canadian dollars for the prior tax year (2025 AFNI for Jul 2026–Jun 2027; 2024 AFNI for Jul 2025–Jun 2026).",
      "Annual CCB is rounded half-up to the nearest cent (CAD 2 decimals) and monthly CCB is round2(annual / 12). Shared custody applies a 50% factor before rounding."
    ]
  },
  "ruleSets": [
    {
      "id": "ca-ccb-2025-2026",
      "from": "2025-07-01",
      "toExclusive": "2026-07-01",
      "paramsRef": "cra2025_26"
    },
    {
      "id": "ca-ccb-2026-2027",
      "from": "2026-07-01",
      "toExclusive": "2027-07-01",
      "paramsRef": "cra2026_27"
    }
  ],
  "format": {
    "currency": "CAD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "afniCad",
      "type": "integer",
      "min": "0",
      "max": "9999999",
      "default": "75000",
      "allowGrouping": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "childrenUnder6",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "1",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "children6To17",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "0",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "rrspCad",
      "type": "integer",
      "min": "0",
      "max": "9999999",
      "default": "5000",
      "allowGrouping": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "sharedCustody",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-75k-1u6-5k-rrsp",
      "kind": "synthetic",
      "values": {
        "afniCad": "75000",
        "childrenUnder6": "1",
        "children6To17": "0",
        "rrspCad": "5000",
        "sharedCustody": false
      }
    },
    {
      "id": "law-spec-50k-1u6",
      "kind": "synthetic",
      "values": {
        "afniCad": "50000",
        "childrenUnder6": "1",
        "children6To17": "0",
        "rrspCad": "0",
        "sharedCustody": false
      }
    },
    {
      "id": "floor-38237-2kids",
      "kind": "official",
      "values": {
        "afniCad": "38237",
        "childrenUnder6": "1",
        "children6To17": "1",
        "rrspCad": "0",
        "sharedCustody": false
      }
    }
  ],
  "params": {
    "cra2026_27": {
      "maxAfniCad": "9999999",
      "maxKidsPerGroup": "10",
      "maxUnder6Cad": "8157",
      "max6To17Cad": "6883",
      "t1Cad": "38237",
      "t2Cad": "82847",
      "tiersByCount": {
        "0": {
          "rate1Bps": "0",
          "base2Cad": "0",
          "rate2Bps": "0"
        },
        "1": {
          "rate1Bps": "700",
          "base2Cad": "3123",
          "rate2Bps": "320"
        },
        "2": {
          "rate1Bps": "1350",
          "base2Cad": "6022",
          "rate2Bps": "570"
        },
        "3": {
          "rate1Bps": "1900",
          "base2Cad": "8476",
          "rate2Bps": "800"
        },
        "4": {
          "rate1Bps": "2300",
          "base2Cad": "10260",
          "rate2Bps": "950"
        }
      }
    },
    "cra2025_26": {
      "maxAfniCad": "9999999",
      "maxKidsPerGroup": "10",
      "maxUnder6Cad": "7997",
      "max6To17Cad": "6748",
      "t1Cad": "37487",
      "t2Cad": "81222",
      "tiersByCount": {
        "0": {
          "rate1Bps": "0",
          "base2Cad": "0",
          "rate2Bps": "0"
        },
        "1": {
          "rate1Bps": "700",
          "base2Cad": "3061",
          "rate2Bps": "320"
        },
        "2": {
          "rate1Bps": "1350",
          "base2Cad": "5904",
          "rate2Bps": "570"
        },
        "3": {
          "rate1Bps": "1900",
          "base2Cad": "8310",
          "rate2Bps": "800"
        },
        "4": {
          "rate1Bps": "2300",
          "base2Cad": "10059",
          "rate2Bps": "950"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedAfni",
      "op": "round.clamp",
      "args": [
        "$in.afniCad"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAfniCad",
      "errorField": "afniCad"
    },
    {
      "id": "checkedRrsp",
      "op": "round.clamp",
      "args": [
        "$in.rrspCad"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAfniCad",
      "errorField": "rrspCad"
    },
    {
      "id": "checkedUnder6",
      "op": "round.clamp",
      "args": [
        "$in.childrenUnder6"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxKidsPerGroup",
      "errorField": "childrenUnder6"
    },
    {
      "id": "checked6To17",
      "op": "round.clamp",
      "args": [
        "$in.children6To17"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxKidsPerGroup",
      "errorField": "children6To17"
    },
    {
      "id": "totalChildren",
      "op": "math.add",
      "args": [
        "$n.checkedUnder6",
        "$n.checked6To17"
      ]
    },
    {
      "id": "hasChildren",
      "op": "logic.gt",
      "args": [
        "$n.totalChildren",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tierKeyCount",
      "op": "math.min",
      "args": [
        "$n.totalChildren",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "rate1Bps",
      "op": "lookup.exact",
      "args": [
        "$p.tiersByCount",
        "$n.tierKeyCount"
      ],
      "field": "rate1Bps"
    },
    {
      "id": "base2Cad",
      "op": "lookup.exact",
      "args": [
        "$p.tiersByCount",
        "$n.tierKeyCount"
      ],
      "field": "base2Cad"
    },
    {
      "id": "rate2Bps",
      "op": "lookup.exact",
      "args": [
        "$p.tiersByCount",
        "$n.tierKeyCount"
      ],
      "field": "rate2Bps"
    },
    {
      "id": "maxUnder6TotalCad",
      "op": "math.mul",
      "args": [
        "$n.checkedUnder6",
        "$p.maxUnder6Cad"
      ]
    },
    {
      "id": "max6To17TotalCad",
      "op": "math.mul",
      "args": [
        "$n.checked6To17",
        "$p.max6To17Cad"
      ]
    },
    {
      "id": "fullMaxAnnualCad",
      "op": "math.add",
      "args": [
        "$n.maxUnder6TotalCad",
        "$n.max6To17TotalCad"
      ]
    },
    {
      "id": "fullMaxAnnualX10k",
      "op": "math.mul",
      "args": [
        "$n.fullMaxAnnualCad",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "base2X10k",
      "op": "math.mul",
      "args": [
        "$n.base2Cad",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "baseOverT1",
      "op": "math.sub",
      "args": [
        "$n.checkedAfni",
        "$p.t1Cad"
      ]
    },
    {
      "id": "baseExcessT1",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.baseOverT1"
      ]
    },
    {
      "id": "baseOverT2",
      "op": "math.sub",
      "args": [
        "$n.checkedAfni",
        "$p.t2Cad"
      ]
    },
    {
      "id": "baseExcessT2",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.baseOverT2"
      ]
    },
    {
      "id": "baseInTier1",
      "op": "logic.gt",
      "args": [
        "$n.checkedAfni",
        "$p.t1Cad"
      ]
    },
    {
      "id": "baseInTier2",
      "op": "logic.gt",
      "args": [
        "$n.checkedAfni",
        "$p.t2Cad"
      ]
    },
    {
      "id": "baseRedT1X10k",
      "op": "math.mul",
      "args": [
        "$n.baseExcessT1",
        "$n.rate1Bps"
      ]
    },
    {
      "id": "baseRedT2ExcessX10k",
      "op": "math.mul",
      "args": [
        "$n.baseExcessT2",
        "$n.rate2Bps"
      ]
    },
    {
      "id": "baseRedT2X10k",
      "op": "math.add",
      "args": [
        "$n.base2X10k",
        "$n.baseRedT2ExcessX10k"
      ]
    },
    {
      "id": "baseRedAboveT1X10k",
      "op": "logic.if",
      "args": [
        "$n.baseInTier1",
        "$n.baseRedT1X10k",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "baseRawRedX10k",
      "op": "logic.if",
      "args": [
        "$n.baseInTier2",
        "$n.baseRedT2X10k",
        "$n.baseRedAboveT1X10k"
      ]
    },
    {
      "id": "baseClampedRedX10k",
      "op": "math.min",
      "args": [
        "$n.fullMaxAnnualX10k",
        "$n.baseRawRedX10k"
      ]
    },
    {
      "id": "baseFullAnnualX10k",
      "op": "math.sub",
      "args": [
        "$n.fullMaxAnnualX10k",
        "$n.baseClampedRedX10k"
      ]
    },
    {
      "id": "basePhasedOut",
      "op": "logic.eq",
      "args": [
        "$n.baseFullAnnualX10k",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "baseActiveBracket",
      "op": "logic.if",
      "args": [
        "$n.baseInTier2",
        {
          "literal": "tier2"
        },
        "$n.baseT1OrFull"
      ]
    },
    {
      "id": "baseT1OrFull",
      "op": "logic.if",
      "args": [
        "$n.baseInTier1",
        {
          "literal": "tier1"
        },
        {
          "literal": "full"
        }
      ]
    },
    {
      "id": "baseOpenBracket",
      "op": "logic.if",
      "args": [
        "$n.basePhasedOut",
        {
          "literal": "phasedOut"
        },
        "$n.baseActiveBracket"
      ]
    },
    {
      "id": "bracket",
      "op": "logic.if",
      "args": [
        "$n.hasChildren",
        "$n.baseOpenBracket",
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "baseRawRateAboveT1Bps",
      "op": "logic.if",
      "args": [
        "$n.baseInTier1",
        "$n.rate1Bps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "baseFullRateBps",
      "op": "logic.if",
      "args": [
        "$n.baseInTier2",
        "$n.rate2Bps",
        "$n.baseRawRateAboveT1Bps"
      ]
    },
    {
      "id": "baseOpenRateBps",
      "op": "logic.if",
      "args": [
        "$n.basePhasedOut",
        {
          "int": "0"
        },
        "$n.baseFullRateBps"
      ]
    },
    {
      "id": "baseHalfRateBps",
      "op": "math.divRound",
      "args": [
        "$n.baseOpenRateBps",
        {
          "int": "2"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "baseEffectiveRateBps",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.baseHalfRateBps",
        "$n.baseOpenRateBps"
      ]
    },
    {
      "id": "marginalRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasChildren",
        "$n.baseEffectiveRateBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "maxAnnualX20k",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.fullMaxAnnualX10k",
        "$n.fullMaxAnnualX20k"
      ]
    },
    {
      "id": "fullMaxAnnualX20k",
      "op": "math.mul",
      "args": [
        "$n.fullMaxAnnualX10k",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "baseRedX20k",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.baseClampedRedX10k",
        "$n.baseClampedRedX20k"
      ]
    },
    {
      "id": "baseClampedRedX20k",
      "op": "math.mul",
      "args": [
        "$n.baseClampedRedX10k",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "baseFullAnnualX20k",
      "op": "math.mul",
      "args": [
        "$n.baseFullAnnualX10k",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "baseAnnualX20k",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.baseFullAnnualX10k",
        "$n.baseFullAnnualX20k"
      ]
    },
    {
      "id": "maxAnnualCcbCad",
      "op": "math.divRound",
      "args": [
        "$n.maxAnnualX20k",
        {
          "int": "200"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "reduction",
      "op": "math.divRound",
      "args": [
        "$n.baseRedX20k",
        {
          "int": "200"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualCcbCad",
      "op": "math.divRound",
      "args": [
        "$n.baseAnnualX20k",
        {
          "int": "200"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyCcbCad",
      "op": "math.divRound",
      "args": [
        "$n.annualCcbCad",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawBoostedAfni",
      "op": "math.sub",
      "args": [
        "$n.checkedAfni",
        "$n.checkedRrsp"
      ]
    },
    {
      "id": "boostedAfniCad",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawBoostedAfni"
      ]
    },
    {
      "id": "boostOverT1",
      "op": "math.sub",
      "args": [
        "$n.boostedAfniCad",
        "$p.t1Cad"
      ]
    },
    {
      "id": "boostExcessT1",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.boostOverT1"
      ]
    },
    {
      "id": "boostOverT2",
      "op": "math.sub",
      "args": [
        "$n.boostedAfniCad",
        "$p.t2Cad"
      ]
    },
    {
      "id": "boostExcessT2",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.boostOverT2"
      ]
    },
    {
      "id": "boostInTier1",
      "op": "logic.gt",
      "args": [
        "$n.boostedAfniCad",
        "$p.t1Cad"
      ]
    },
    {
      "id": "boostInTier2",
      "op": "logic.gt",
      "args": [
        "$n.boostedAfniCad",
        "$p.t2Cad"
      ]
    },
    {
      "id": "boostRedT1X10k",
      "op": "math.mul",
      "args": [
        "$n.boostExcessT1",
        "$n.rate1Bps"
      ]
    },
    {
      "id": "boostRedT2ExcessX10k",
      "op": "math.mul",
      "args": [
        "$n.boostExcessT2",
        "$n.rate2Bps"
      ]
    },
    {
      "id": "boostRedT2X10k",
      "op": "math.add",
      "args": [
        "$n.base2X10k",
        "$n.boostRedT2ExcessX10k"
      ]
    },
    {
      "id": "boostRedAboveT1X10k",
      "op": "logic.if",
      "args": [
        "$n.boostInTier1",
        "$n.boostRedT1X10k",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "boostRawRedX10k",
      "op": "logic.if",
      "args": [
        "$n.boostInTier2",
        "$n.boostRedT2X10k",
        "$n.boostRedAboveT1X10k"
      ]
    },
    {
      "id": "boostClampedRedX10k",
      "op": "math.min",
      "args": [
        "$n.fullMaxAnnualX10k",
        "$n.boostRawRedX10k"
      ]
    },
    {
      "id": "boostFullAnnualX10k",
      "op": "math.sub",
      "args": [
        "$n.fullMaxAnnualX10k",
        "$n.boostClampedRedX10k"
      ]
    },
    {
      "id": "boostPhasedOut",
      "op": "logic.eq",
      "args": [
        "$n.boostFullAnnualX10k",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "boostT1OrFull",
      "op": "logic.if",
      "args": [
        "$n.boostInTier1",
        {
          "literal": "tier1"
        },
        {
          "literal": "full"
        }
      ]
    },
    {
      "id": "boostActiveBracket",
      "op": "logic.if",
      "args": [
        "$n.boostInTier2",
        {
          "literal": "tier2"
        },
        "$n.boostT1OrFull"
      ]
    },
    {
      "id": "boostOpenBracket",
      "op": "logic.if",
      "args": [
        "$n.boostPhasedOut",
        {
          "literal": "phasedOut"
        },
        "$n.boostActiveBracket"
      ]
    },
    {
      "id": "boostedBracket",
      "op": "logic.if",
      "args": [
        "$n.hasChildren",
        "$n.boostOpenBracket",
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "boostRawRateAboveT1Bps",
      "op": "logic.if",
      "args": [
        "$n.boostInTier1",
        "$n.rate1Bps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "boostFullRateBps",
      "op": "logic.if",
      "args": [
        "$n.boostInTier2",
        "$n.rate2Bps",
        "$n.boostRawRateAboveT1Bps"
      ]
    },
    {
      "id": "boostOpenRateBps",
      "op": "logic.if",
      "args": [
        "$n.boostPhasedOut",
        {
          "int": "0"
        },
        "$n.boostFullRateBps"
      ]
    },
    {
      "id": "boostHalfRateBps",
      "op": "math.divRound",
      "args": [
        "$n.boostOpenRateBps",
        {
          "int": "2"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "boostEffectiveRateBps",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.boostHalfRateBps",
        "$n.boostOpenRateBps"
      ]
    },
    {
      "id": "boostedMarginalRateBps",
      "op": "logic.if",
      "args": [
        "$n.hasChildren",
        "$n.boostEffectiveRateBps",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "boostClampedRedX20k",
      "op": "math.mul",
      "args": [
        "$n.boostClampedRedX10k",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "boostRedX20k",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.boostClampedRedX10k",
        "$n.boostClampedRedX20k"
      ]
    },
    {
      "id": "boostFullAnnualX20k",
      "op": "math.mul",
      "args": [
        "$n.boostFullAnnualX10k",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "boostAnnualX20k",
      "op": "logic.if",
      "args": [
        "$in.sharedCustody",
        "$n.boostFullAnnualX10k",
        "$n.boostFullAnnualX20k"
      ]
    },
    {
      "id": "boostedReduction",
      "op": "math.divRound",
      "args": [
        "$n.boostRedX20k",
        {
          "int": "200"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "boostedAnnualCcbCad",
      "op": "math.divRound",
      "args": [
        "$n.boostAnnualX20k",
        {
          "int": "200"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "boostedMonthlyCcbCad",
      "op": "math.divRound",
      "args": [
        "$n.boostedAnnualCcbCad",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawExtraAnnualCad",
      "op": "math.sub",
      "args": [
        "$n.boostedAnnualCcbCad",
        "$n.annualCcbCad"
      ]
    },
    {
      "id": "extraAnnualCcbCad",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawExtraAnnualCad"
      ]
    },
    {
      "id": "rawExtraMonthlyCad",
      "op": "math.sub",
      "args": [
        "$n.boostedMonthlyCcbCad",
        "$n.monthlyCcbCad"
      ]
    },
    {
      "id": "extraMonthlyCcbCad",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawExtraMonthlyCad"
      ]
    },
    {
      "id": "rawExtraAnnualX20k",
      "op": "math.sub",
      "args": [
        "$n.boostAnnualX20k",
        "$n.baseAnnualX20k"
      ]
    },
    {
      "id": "extraAnnualX20k",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawExtraAnnualX20k"
      ]
    },
    {
      "id": "hasRrsp",
      "op": "logic.gt",
      "args": [
        "$n.checkedRrsp",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeRrspDiv",
      "op": "math.max",
      "args": [
        {
          "int": "1"
        },
        "$n.checkedRrsp"
      ]
    },
    {
      "id": "extraScaled10",
      "op": "math.mul",
      "args": [
        "$n.extraAnnualCcbCad",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "computedBoostTenthsPct",
      "op": "math.divRound",
      "args": [
        "$n.extraScaled10",
        "$n.safeRrspDiv"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveBoostTenthsPct",
      "op": "logic.if",
      "args": [
        "$n.hasRrsp",
        "$n.computedBoostTenthsPct",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "roomToFloorCad",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.baseOverT1"
      ]
    }
  ],
  "outputs": [
    {
      "id": "checkedAfni",
      "ref": "$n.checkedAfni",
      "type": "integer",
      "unit": "CAD"
    },
    {
      "id": "checkedRrsp",
      "ref": "$n.checkedRrsp",
      "type": "integer",
      "unit": "CAD"
    },
    {
      "id": "checkedUnder6",
      "ref": "$n.checkedUnder6",
      "type": "integer"
    },
    {
      "id": "checked6To17",
      "ref": "$n.checked6To17",
      "type": "integer"
    },
    {
      "id": "totalChildren",
      "ref": "$n.totalChildren",
      "type": "integer"
    },
    {
      "id": "maxAnnualCcbCad",
      "ref": "$n.maxAnnualCcbCad",
      "type": "money"
    },
    {
      "id": "reduction",
      "ref": "$n.reduction",
      "type": "money"
    },
    {
      "id": "annualCcbCad",
      "ref": "$n.annualCcbCad",
      "type": "money"
    },
    {
      "id": "monthlyCcbCad",
      "ref": "$n.monthlyCcbCad",
      "type": "money"
    },
    {
      "id": "bracket",
      "ref": "$n.bracket",
      "type": "text"
    },
    {
      "id": "marginalRateBps",
      "ref": "$n.marginalRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "boostedAfniCad",
      "ref": "$n.boostedAfniCad",
      "type": "integer",
      "unit": "CAD"
    },
    {
      "id": "boostedReduction",
      "ref": "$n.boostedReduction",
      "type": "money"
    },
    {
      "id": "boostedAnnualCcbCad",
      "ref": "$n.boostedAnnualCcbCad",
      "type": "money"
    },
    {
      "id": "boostedMonthlyCcbCad",
      "ref": "$n.boostedMonthlyCcbCad",
      "type": "money"
    },
    {
      "id": "boostedBracket",
      "ref": "$n.boostedBracket",
      "type": "text"
    },
    {
      "id": "boostedMarginalRateBps",
      "ref": "$n.boostedMarginalRateBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "extraAnnualCcbCad",
      "ref": "$n.extraAnnualCcbCad",
      "type": "money"
    },
    {
      "id": "extraMonthlyCcbCad",
      "ref": "$n.extraMonthlyCcbCad",
      "type": "money"
    },
    {
      "id": "effectiveBoostTenthsPct",
      "ref": "$n.effectiveBoostTenthsPct",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "roomToFloorCad",
      "ref": "$n.roomToFloorCad",
      "type": "integer",
      "unit": "CAD"
    },
    {
      "id": "maxAnnualX20k",
      "ref": "$n.maxAnnualX20k",
      "type": "integer"
    },
    {
      "id": "baseRedX20k",
      "ref": "$n.baseRedX20k",
      "type": "integer"
    },
    {
      "id": "baseAnnualX20k",
      "ref": "$n.baseAnnualX20k",
      "type": "integer"
    },
    {
      "id": "boostRedX20k",
      "ref": "$n.boostRedX20k",
      "type": "integer"
    },
    {
      "id": "boostAnnualX20k",
      "ref": "$n.boostAnnualX20k",
      "type": "integer"
    },
    {
      "id": "extraAnnualX20k",
      "ref": "$n.extraAnnualX20k",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "monthlyCcbCad",
          "annualCcbCad",
          "extraMonthlyCcbCad",
          "effectiveBoostTenthsPct"
        ]
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input"
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "allowlist",
    "shareFields": [
      "afniCad",
      "childrenUnder6",
      "children6To17",
      "rrspCad",
      "sharedCustody"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "CA-CCB-LS-01-UNDER6-FULL",
      "CA-CCB-LS-02-AGE6TO17-FULL",
      "CA-CCB-LS-03-TIER1-20K-OVER",
      "CA-CCB-LS-04-TIER2-20K-OVER",
      "CA-CCB-LS-05-EXACT-T1-TWO-KIDS",
      "CA-CCB-ZERO-CHILDREN",
      "CA-CCB-T1-PLUS-ONE-2026",
      "CA-CCB-EXACT-T2-2026",
      "CA-CCB-T2-PLUS-ONE-2026",
      "CA-CCB-FLOAT-FIX-75K-2KIDS",
      "CA-CCB-3KIDS-TIER2-BASE-8476",
      "CA-CCB-4KIDS-TIER2-2026",
      "CA-CCB-SHARED-ODD-CENT-ROUND2",
      "CA-CCB-PHASED-OUT-250K",
      "CA-CCB-RRSP-CROSS-TIER2-TO-TIER1",
      "CA-CCB-DEFAULT-75K-1U6-5K-RRSP",
      "CA-CCB-2025-26-EXACT-FLOOR",
      "CA-CCB-2025-26-3KIDS-TIER2"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
