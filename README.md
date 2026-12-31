# Canada CCB & RRSP Boost Estimator (`ca-ccb-check`)

Estimate your monthly tax-free **Canada Child Benefit (CCB)** by Adjusted Family Net Income (AFNI) and children's ages, and see how much extra tax-free CCB an **RRSP** contribution unlocks.

- **Public Web App**: `https://peterkuo.github.io/ca-ccb-check/`
- **Shared Directory**: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)
- **Region**: Canada (`CA`) — CRA federal CCB rules (`Jul 2026 – Jun 2027` & `Jul 2025 – Jun 2026`)
- **Status**: `v003 · Beta` (`calculator-kit` BigInt exact engine)

> **Disclaimer**: Estimates are for informational planning only and do **not** constitute official tax, financial, or legal advice from the Canada Revenue Agency (CRA). Actual entitlement depends on CRA assessment, shared custody rules, Child Disability Benefit (CDB), and provincial/territorial child benefits.

## Features

- **Live Monthly & Annual CCB**: Powered by a locked, zero-drift `calculator-kit` BigInt engine using official CRA thresholds and phase-out rates for 1, 2, 3, and 4+ children (under age 6 and ages 6–17), with strict input validation and half-up rounding to the cent.
- **RRSP Boost Calculator**: Shows extra monthly and annual tax-free CCB unlocked by lowering AFNI via an RRSP deduction (Line 20800), plus the effective CCB return percentage on your RRSP contribution and distance to the full-benefit floor.
- **Shared Custody (50%) & Benefit Year Toggle**: Available inside **? (Help & settings)** to keep the main workspace focused.
- **Shareable Estimate & Reset Undo**: Copy or share a readable summary and parameterized `#afni=...` link; **Reset** includes a 4.5-second **Undo** toast.
- **100% Private & Offline**: Zero external runtime CDNs, zero server uploads. All inputs stay in `localStorage` on your device.

## CRA Parameters Used

- **Jul 2026 – Jun 2027 (2025 AFNI, default)**:
  - Maximum annual benefit: **$8,157** (under age 6), **$6,883** (ages 6–17)
  - Tier 1 threshold: **$38,237**; Tier 2 threshold: **$82,847**
  - Phase-out rates: **7% / 13.5% / 19% / 23%** (Tier 1) and **$3,123 / $6,022 / $8,476 / $10,260** + **3.2% / 5.7% / 8.0% / 9.5%** (Tier 2) for 1 / 2 / 3 / 4+ children.
- **Jul 2025 – Jun 2026 (2024 AFNI)**:
  - Maximum annual benefit: **$7,997** (under age 6), **$6,748** (ages 6–17)
  - Tier 1 threshold: **$37,487**; Tier 2 threshold: **$81,222**

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ca-ccb-check/`. It excludes URL parameters, fragments, user inputs, and actions. Local previews, offline launches, and downloaded HTML files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy; use **? → Check for updates and install** inside the installed app to upgrade it.

To keep a standalone offline copy, press `Ctrl+S`, `⌘S`, or choose **? → Download offline HTML**. The saved `offline.html` file runs with no network connection and never auto-updates.

For iPhone and iPad, use Safari's Share menu → **Add to Home Screen**. For Android, open Chrome's menu → **Install** or **Add to Home screen**.

## Languages

Beta ships Canadian English (`en`) and Canadian French (`fr`). Any unsupported primary browser language falls back to English.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

From the parent `webApp` workspace:

```sh
node ./webapp-kit/tools/stability-lint.mjs ca-ccb-check --strict
node ./webapp-kit/tools/stability-smoke.mjs ca-ccb-check
```

## Author and license

I write under the pen name **TaiOne**, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
