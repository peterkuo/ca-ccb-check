# LAW-SPEC: Canada CRA Canada Child Benefit (CCB) July 2026 – June 2027 (`ca-ccb-check`)

## 1. Metadata & Effective Window
- **App Slug**: `ca-ccb-check`
- **Jurisdiction**: Canada (CA — Canada Revenue Agency / CRA)
- **Statute / Scheme**: Income Tax Act Sec. 122.61 — Canada Child Benefit (Benefit Year July 2026 – June 2027: C$8,157 Under 6, C$6,883 Aged 6–17, AFNI Thresholds C$38,237 & C$82,847)
- **Active Law Window**: `2026-07-01` to `2027-06-30`
- **Review Due (`reviewDue`)**: `2027-06-01`
- **Currency & Rounding**: CAD (C$); annual/monthly benefit rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Canada Revenue Agency (CRA) | Canada Child Benefit (CCB) — How Much You Can Get (July 2026 to June 2027 Benefit Year) | https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview/canada-child-benefit-we-calculate-your-ccb.html |
| S2 | Canada Revenue Agency (CRA) | Indexation Adjustment for Personal Income Tax and Benefit Amounts (2026 Benefit Year) | https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-individuals/adjustment-personal-income-tax-benefit-amounts.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `afniCad` | number | `>= 0` | `50000` | Adjusted Family Net Income (2025 tax year for July 2026 – June 2027 benefit year). |
| `childrenUnder6` | integer | `0..10` | `1` | Number of eligible children under age 6 (`C$8,157/yr` max each). |
| `children6To17` | integer | `0..10` | `0` | Number of eligible children aged 6 to 17 (`C$6,883/yr` max each). |

### 3.2 Core Statutory Constants (July 2026 – June 2027, S1, S2)
1. **Maximum Annual Benefit**: **`C$8,157`** per child under 6 (`C$679.75/mo`); **`C$6,883`** per child 6–17 (`C$573.58/mo`).
2. **AFNI Phase-Out Thresholds**: Threshold 1 = **`C$38,237`**; Threshold 2 = **`C$82,847`**.
3. **Clawback Rates by Total Eligible Children (`n = childrenUnder6 + children6To17`)**:
   - `n = 1`: Tier 1 `7.0%` over `$38,237`; Tier 2 `$3,123 + 3.2%` over `$82,847`.
   - `n = 2`: Tier 1 `13.5%` over `$38,237`; Tier 2 `$6,022 + 5.7%` over `$82,847`.
   - `n = 3`: Tier 1 `19.0%` over `$38,237`; Tier 2 `$8,476 + 8.0%` over `$82,847`.
   - `n >= 4`: Tier 1 `23.0%` over `$38,237`; Tier 2 `$10,260 + 9.5%` over `$82,847`.

### 3.3 Exact Calculation Algorithm
```text
maxAnnual = childrenUnder6 * 8157 + children6To17 * 6883
reduction = calcCcbReduction2026_27(afniCad, childrenUnder6 + children6To17)
annualCcbCad = round2(max(0, maxAnnual - reduction))
monthlyCcbCad = round2(annualCcbCad / 12)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (AFNI C$30,000 <= C$38,237, 1 child under 6 -> max C$8,157/yr)**: `afniCad=30000, childrenUnder6=1, children6To17=0, annualCcbCad=8157` (S1).
2. **Case 2 (AFNI C$30,000, 1 child aged 6-17 -> max C$6,883/yr)**: `afniCad=30000, childrenUnder6=0, children6To17=1, annualCcbCad=6883` (S1).
3. **Case 3 (AFNI C$58,237 = +20k over C$38,237, 1 child under 6 -> reduction 20k × 7% = C$1,400 -> C$6,757/yr)**: `afniCad=58237, childrenUnder6=1, children6To17=0, reduction=1400, annualCcbCad=6757` (S1).
4. **Case 4 (AFNI C$102,847 = +20k over C$82,847, 1 child under 6 -> reduction 3,123 + 20k × 3.2% = C$3,763 -> C$4,394/yr)**: `afniCad=102847, childrenUnder6=1, children6To17=0, reduction=3763, annualCcbCad=4394` (S1).
5. **Case 5 (AFNI C$38,237 exact, 1 under 6 + 1 aged 6-17 -> C$8,157 + C$6,883 = C$15,040/yr)**: `afniCad=38237, childrenUnder6=1, children6To17=1, annualCcbCad=15040` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Canada CRA CCB July 2026-June 2027 max amounts ($8,157/$6,883) and AFNI phase-out thresholds ($38,237/$82,847) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (defaults to 2026-2027 $8,157/$6,883 and $38,237/$82,847; fixed 3-child Tier 2 base $8,460->$8,476); upgraded to R0-VERIFIED. | S1, S2 |
