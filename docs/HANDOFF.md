# ca-ccb-check 專案交接

## 同位取代完成狀態（`v003 · Beta` — `calculator-kit` A 軌）

- **狀態**：已完成 `calculator-kit` 同位取代、全套硬防線與獨立評審團 2.1（**94 / 100**）驗收，準備依 R162 自動提交推送並投遞 `directory-queue`（既有 GitHub 遠端倉 `https://github.com/peterkuo/ca-ccb-check`）。
- **產品標記**：`v003 · Beta`
- **地區分類**：**(A) 硬法規／硬格式地區限定**（`data-region="CA"`）
- **介面語系設定**：Beta 期依使用者授權採 (A) 類硬地區限定語系，UI 提供加拿大雙語 `en`（加拿大英文）與 `fr`（加拿大法文），涵蓋 `fr-CA` 空格千分位容錯、`fmtInt`/`fmtPct`/年度標籤/快選晶片/`aria-label`/分享摘要本地化；公開清單 `tools/directory-names.json` 已填齊全部 18 語系簡短名稱。
- **目標遠端與 Pages 網址**：`peterkuo/ca-ccb-check`（`main` 根目錄部署 → `https://peterkuo.github.io/ca-ccb-check/`）
- **保留之本機未提交修復**：承接並強化先前 `CA-CCB-CHECK-P1-001`（升級為 `afniInput`＋`rrspInput` 雙欄位嚴格驗證、就地撤回讀數顯示 `—` 而不整卡隱藏、滑桿降透明提示、禁用分享）與 `CA-CCB-CHECK-P3-001`（`#moreApps` 置於「？」底部並納入離線白名單）；另補齊 `LAW_META` 與 `reviewDue`（`2027-06-01`）跨期低調黃條（R130/R196）。
- **R274 法規核對與限制**：`check-law-spec.mjs ca-ccb-check --require-r0-verified` → `ok: true`（`R0-VERIFIED`）。註：`webapp-kit/tools/regional-inventory.json` 位於共用庫禁區內，本窗口未代改，請總控後續同步將 `ca-ccb-check` 狀態標記更新為 `migrated` / `calculator-kit`。

## 施工前查核與適用條件

- **查核日期**：`2026-12-26`
- **依循規範**：`webApp/AGENTS.md`、`webapp-kit/AGENTS.md`、`webapp-kit/design.md`、`webapp-kit/languages.md`、`webapp-kit/publishing.md`、`webapp-kit/docs/TASTE.md`
- **主要裝置**：全裝置（手機 `390×844` 單手優先，桌機 `1280×800` 雙欄並排）
- **分享歸類（R053）**：屬於「成果／帶參數設定型工具」，主頁與結算區保留唯一高強調主按鈕「Share estimate」（支援 `navigator.share` 與剪貼簿摘要＋`#afni=...&u6=...&o6=...&rrsp=...` 深層連結），「？」偏好區另附「Copy shareable link」。
- **破壞性操作防護（R099）**：「Reset」採中性次要鈕，點擊後於 Top-Layer `#toast` (`popover="manual"`, R098) 提供 4.5 秒「Undo」還原。
- **Siri 捷徑 / 多份安裝 / 先設定再啟動**：不提供 Siri `.shortcut`；URL `#` 參數可重現指定試算組合；`localStorage` 單機保存最近一次輸入（含 `schemaVersion: 1`）。

## 目標與使用情境

- 讓加拿大育兒家庭輸入 **AFNI（Line 23600）**、**未滿 6 歲／6–17 歲子女人數**與 **RRSP 供款金額（Line 20800）**，1 秒即時試算每月／每年免稅 **Canada Child Benefit (CCB)**，並量化 RRSP 供款額外解鎖多少免稅 CCB 與等值回報率。
- 結果區與「？」均明確標示：**僅供本機試算參考，非正式 CRA 稅務或法律意見**，並列出所依據之 CRA `Jul 2026 – Jun 2027`（2025 AFNI）與 `Jul 2025 – Jun 2026`（2024 AFNI）官方級距與比率。

## 檔案分工、資料保存、版本與快取機制

- `index.html`、`style.css`：無印風格紙感極簡介面、R100 精簡頂列（`#language` 收進「？」頂端）、R042 頁首純文字 `v001 · Beta by TaiOne`。
- `ccb.js`：純函數 CRA CCB & RRSP 試算引擎（含 2026–27 與 2025–26 參數、50% 共同監護與輸入安全鉗位）。
- `app.js`：狀態管理、URL `#` 深層連結（含 `hashchange`）、`localStorage.getItem/setItem/removeItem` 安全讀寫（`try/catch` + `schemaVersion: 1`）、Top-Layer `#toast` 與全域錯誤逃生橫幅（不依賴 `location.reload`）。
- `locales.js`：加拿大英文 (`en`) 與加拿大法文 (`fr`) 完整字典與主語言回退邏輯。
- `version.js`：`const RELEASE = 'v001';`
- `sw.js`、`site.js`、`download.js`、`versions.js`：雙快取隔離（瀏覽器自動更新／主畫面安裝手動更新）、GoatCounter `/ca-ccb-check/`（僅正式站線上頂層計數）、離線單檔下載、按需歷史版本。

## 單檔離線版產生與驗收、授權和素材來源

- 執行 `node tools/prepare-preview.mjs` 產生 `offline.html`（內嵌 `style.css`、`version.js`、`locales.js`、`ccb.js`、`app.js` 與 MIT `LICENSE`，保留 `#feedback` 白名單連結，無外部資源或統計程式）。
- 圖示由 `tools/icons.mjs` 原創繪製並產出 `icons/app-{180,192,512}.png`（MIT 授權）。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態

- **Local 測試清單（`webapp-kit/catalog.local`）**：已執行 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add ca-ccb-check` 登記。
- **GitHub 公開目錄（`webApps`）**：尚未同步，**待 GH 發布員統一建倉發布**並補標 `data-region="CA"` 與低調 `Beta` 標籤。

## 本機預覽、測試、建置及發布指令

```sh
# 專案根目錄 (C:\projects\webApp\ca-ccb-check)
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs

# 共用庫根目錄 (C:\projects\webApp)
node ./webapp-kit/tools/stability-lint.mjs ca-ccb-check --strict
node ./webapp-kit/tools/stability-smoke.mjs ca-ccb-check
```

## 已測項目與結果、實機待測項目

- **已測項目（全部 PASS）**：
  - `node tools/prepare-preview.mjs`：`Preview v001` 成功生成 `offline.html`。
  - `node --test tools/verify.mjs`：20/20 PASS（涵蓋 CRA 2026–27 / 2025–26 雙區間與 RRSP / 50% 共同監護數學測試、`en/fr` 語系與回退、`offline.html` 一致性、`history.mjs` 封存隔離、SW 雙快取、GoatCounter 隔離、無孤兒控件）。
  - `stability-lint.mjs ca-ccb-check --strict`：PASS（0 error, 0 warn）。
  - `stability-smoke.mjs ca-ccb-check`：PASS（5/5 gates：clean-load、corrupt-storage、3 視窗零溢位、離線互動、連點防呆）。
  - 無頭 Edge CDP 深度 DOM & E2E 實測（桌機 `1280×800` + 手機 `390×844`）：全部可見控件通過 `elementFromPoint` 命中檢測與 `≥44×44px` 觸控尺寸、`Reset + Undo`、`localStorage` 重載還原、`?` 切換 `fr` 與 50% 共同監護、Top-Layer `#toast`、URL `#` 深層連結與 `hashchange`、`file://offline.html` 完整互動，0 錯誤。
- **實機待測項目**：
  - iPhone / iPad Safari 與 Android Chrome 實機「加入主畫面」安裝與離線單檔儲存實測（留待發布後或實機測試階段）。

## 已知限制與下一步

- **已知限制**：僅含聯邦 CRA CCB 計算，不含省級兒童補助（如 OCB/BC Family Benefit）或 Child Disability Benefit (CDB)；Beta 期 UI 僅支援 `en` / `fr`。
- **下一步**：交由 **GH 發布員** 依 `peterkuo/ca-ccb-check` 建倉、推送 `main`、啟用 Pages、驗收正式站並投遞 `webApps`（含 `data-region="CA"` 與 `Beta` 標記）。未來轉正前須補齊 18 語系 UI 並通過 `PERSONA-QA.md`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T11:02:01.062Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ca-ccb-check（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ca-ccb-check/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ca-ccb-check --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v003 `calculator-kit` 同位取代驗收紀錄（2027-01-01）

- **架構與檔案**：新增 `tools/calculator-kit/descriptor.json`（純 L1 JSON、雙年度半開區間 `2025-2026` / `2026-2027`、`LAW_META`）、`tools/oracles/index.json`（18 筆獨立手算 Oracle ＋ 7 項 R230 探針）、`tools/calculator-kit/legacy-ccb-baseline.cjs`（舊引擎對拍基準）、`tools/migration-verify.mjs`，並編譯產出 16 份單庫自足鎖版產物（`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/runtime/*.mjs`、`calculator-kit.lock.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`）。`ccb.js` 改為單一引擎轉接層並保留 `LAW_META`、`CCB_YEARS`、`calculateCCB` 相容匯出與嚴格 `evaluateCCB`。
- **Parity Matrix**：11/11 項功能零閹割承接（CRA 2026–27 / 2025–26 參數、RRSP 增額、50% 共同監護、`en`/`fr` 雙語、`#moreApps`、`#feedback`、`Reset + Undo`、`ca-ccb-check.state.v1` 與 `#fragment` 無損相容、SW 雙快取隔離、`offline.html` 單檔、免責聲明）；浮點誤差與輸入驗證列為 `improved`。
- **三方對拍（`node tools/migration-verify.mjs`）**：**1,250 組**（含 18 筆 Oracle Manifest、端點與跨年邊界、固定種子隨機、29 筆非法/跨期拒絕）→ `regressions: 0`、`unresolved: 0`、`invariantFailures: 0`、**`legacyFloatOrRoundingFixes: 54`**（根除如 `75,000 / 1 u6 + 1 o6` 浮點 `10076.994999999999 -> $10,076.99` 誤差，修正為精確 `HALF_UP` `$10,077.00`；`82,847 / 1 u6` 月領 `$419.52 -> $419.53`）。
- **突變測試**：**8/8 攔截（100%）**（`M01–M08`）。
- **資料遷移與回退演練**：PASS（保留既有 `ca-ccb-check.state.v1` 與 `#afni=...&u6=...&o6=...&rrsp=...&custody=shared&year=2025-2026` 無損讀寫、回退再升級、損毀 JSON 與未來 `schemaVersion: 99` 不覆蓋）。
- **全套硬防線**：
  - `node tools/prepare-preview.mjs`：`Preview v003`
  - `node --test tools/verify.mjs`：**20/20 PASS**
  - `node tools/verify-calc-app.mjs ca-ccb-check --require-law-spec --smoke`：**PASS**（18 Oracle、7 R230 探針、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）
  - 雙端 Chrome CDP 實測（桌機 `1280×800`＋手機 `390×844` EN/FR＋無效草稿＋`?` 彈窗＋`file://offline.html`）：`hdrH=49`、`ovX=false`、`scrollH=800/800`、`smallBtns=[]`、分享摘要雙語含 `50% shared custody` / `garde partagée 50 %`、`fr-CA` 空格輸入 `80 000` 通過。
- **獨立唯讀評審團 2.1**：初審 89/100（指出分享摘要漏標共同監護與 `fr-CA` 空格千分位/混雜英法）→ 第 1 輪修繕後增量複驗 **94 / 100（0 P0 / 0 P1，放行通過）**。
- **殘留極輕微 P2（非阻擋，留待未來 GA 打磨）**：法文態 `$` 輸入前置符號；手機長表單滑至 RRSP 時可評估精簡置頂金額列。
- **發布後同步**：由本窗口直接 `git push origin main` 並執行 `publish-app.mjs ca-ccb-check --sync --queue`；實機 iOS/Android 安裝待後續抽測。
