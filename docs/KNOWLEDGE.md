# ca-ccb-check 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `ca-ccb-check` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 讓加拿大育兒家庭在 1 秒內離線估算每月免稅 Canada Child Benefit (CCB)，並直覺看出投入 RRSP（Line 20800）降低 AFNI 後能額外解鎖多少免稅 CCB。

### 🏛️ 不可動憲法原則
- 列為 **(A) 硬法規／硬格式地區限定**（ISO 3166-1 alpha-2：`CA`，公開清單標記 `data-region="CA"`）；Beta 期僅提供目標地區英文（`en`，加拿大英文）與法文（`fr`，加拿大法文），公開清單 `tools/directory-names.json` 須填齊 18 語系簡短名稱。
- 嚴守 `TASTE.md`：無印風格極簡、零 emoji 按鈕、等寬數字防抖動、100% 本機零上傳與離線單檔可用，並明確標示 CRA 參數年度與「非正式稅務／法律意見」免責聲明。
- 開發與 GH 發布解耦：開發窗口完成本機驗收、標記 `v001 · Beta`、本機 `git commit`、登記 `catalog.mjs` 與釋放鎖即可；GitHub 建倉、推送與 Pages 發布由常駐「GH 發布員」單線處理。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-26`：「Estimates monthly tax-free Canada Child Benefit by AFNI and children's ages and shows how much extra CCB an RRSP contribution unlocks.」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜CRA 參數年度選擇｜預設採用 CRA **Jul 2026 – Jun 2027**（對應 2025 AFNI：`u6=$8,157`、`o6=$6,883`、`T1=$38,237`、`T2=$82,847`），並在「？」偏好內保留 **Jul 2025 – Jun 2026**（對應 2024 AFNI）切換；不包含各省補助或 CDB 以守住 80/20 首屏極簡｜未來可在「？」擴充 2027–28 完整二階參數與 CDB 選項。
- `2026-12-26`｜共用工具鎖與封存相容限制｜`tools/history.mjs` 的 `fixedHTML()` 會嚴格拒絕 `offline.html` 中出現 `localStorage.clear()`、`fetch(`、`location.reload` 與 `src=`/`href=` 字面；本機 Playwright 未全域安裝，本地煙霧與深度 E2E 需透過 `webapp-kit/tools/stability-smoke.mjs`（Edge CDP + `concurrency-gate.mjs`）執行｜`tools/smoke.mjs` 仍保留給 GitHub Actions CI 使用。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2027-01-01`｜A 軌 `calculator-kit` 同位取代與單一引擎架構｜改以 `tools/calculator-kit/descriptor.json`（純 L1 JSON、雙年度半開區間 `[2025-07-01, 2026-07-01)` / `[2026-07-01, 2027-07-01)`）與 BigInt `X20k`（`$0.00005`，含 50% 共同監護零損失）計算後再 `HALF_UP` 至 cents（`annualCcbCad`、`monthlyCcbCad = round2(annual / 12)`），保證 `annual + extraAnnual === boostedAnnual` 與 `monthly + extraMonthly === boostedMonthly` 雙重守恆；`ccb.js` 轉為薄轉接層並保留既有 `ca-ccb-check.state.v1` 與 `#afni=...` 無損相容。
- `2026-12-26`｜R100 頂列收斂｜將 `#language`、共同監護 50% 切換與年度切換收進「？」頂端，手機 `390×844` 首屏上方先顯示每月 CCB 與 RRSP 增額結果卡，下方緊接單手可調的 AFNI／子女加減／RRSP 控件，調數值時無須捲動即可看結果。

### 踩坑與解法（防重踩）
- `2027-01-01`｜IEEE-754 浮點 `HALF_UP` 誤差 54 組｜舊版 `ccb.js` 在 `75,000 / 1 u6 + 1 o6` 算出 `10076.994999999999` 導致 `Intl.NumberFormat` 誤顯 `$10,076.99`（正確 `$10,077.00`）；在 `82,847 / 1 u6` 算出 `5034.299999999999` 導致月領誤顯 `$419.52`（正確 `$419.53`）→ 切換 BigInt `X20k` + `HALF_UP` 全數根除。
- `2027-01-01`｜`fr-CA` 空格千分位與分享摘要共同監護遺漏｜法文介面顯示 `75 000 $`，若只開逗號千分位會拒收使用者輸入；且純文字分享摘要漏標 `50% shared custody` 會誤導收件者 → `parseStrictMoneyCad` 開啟 `allowSpaceGrouping: true`，摘要改由 `locales.js` 動態輸出雙語並顯式附加共同監護說明。
- `2027-01-01`｜`vm.runInNewContext` 頂層 `const` 與 `URLSearchParams`｜測試載入經典腳本 `ccb.js` 時，頂層 `const` 不會自動掛載於 `sandbox` 屬性，且 `engine.mjs` 產生 `shareFragment` 需 `URLSearchParams`/`Intl` → 於 `verify.mjs` 注入 `{ URLSearchParams, Intl }` 並回傳顯式匯出物件。
- `2027-01-01`｜`stability-lint` 掃描字面量 `LAW_META` 與 `reviewDue` 次數｜必須在純邏輯 JS 中以字面量物件鍵定義 `LAW_META` 並搭配 `reviewDue` 檢查函式（`>= 2` 次）才能通過 `--strict`。
- `2026-12-26`｜`offline.html` 封存白名單誤觸 `src =`｜`const src = ...` 在 `app.js` 會觸發 `verify.mjs` 與 `history.mjs` 的 `/(?:href|src)\s*=/i` 檢查 → 改命名為 `data`，且 DOM 建立改用 `createElement`/`textContent` 徹底避開屬性字串。
- `2026-12-26`｜Top-Layer `#toast` 遮擋底部按鈕｜`#toast` 設 `pointer-events: auto` 時會在 1.8 秒淡出期間擋住下方滑桿與按鈕的 `elementFromPoint` 點擊 → `#toast` 恆設 `pointer-events: none`，僅內部 `#undoBtn` 設 `pointer-events: auto`。
- `2026-12-26`｜同頁 URL `#` 深層連結切換無效｜同頁僅變更 `#afni=...` 時瀏覽器只觸發 `hashchange` 而不重載 → 補上 `window.addEventListener('hashchange', ...)` 即時套用連結參數。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-26`｜不在 Beta 期硬翻 18 語介面或實作省級兒童補助明細｜避免過早膨脹表單與翻譯 Token 成本；省級補助於轉正或有明確需求後再評估。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無未壓縮項目）
