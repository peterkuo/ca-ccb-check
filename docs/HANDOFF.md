# ca-ccb-check 專案交接

## 待辦與發布交接狀態（重要）

- **狀態：待 GH 發布員統一建倉發布**
- **產品標記**：`v001 · Beta`
- **地區分類**：**(A) 硬法規／硬格式地區限定**
- **公開清單標記**：`data-region="CA"`
- **介面語系設定**：Beta 期依使用者授權採 (A) 類硬地區限定語系，UI 僅提供加拿大雙語 `en`（加拿大英文）與 `fr`（加拿大法文），未提供其他 16 語系 UI；公開清單 `tools/directory-names.json` 已填齊全部 18 語系簡短名稱並標示適用加拿大。
- **目標遠端與 Pages 網址**：`peterkuo/ca-ccb-check`（`main` 根目錄部署 → `https://peterkuo.github.io/ca-ccb-check/`）
- **本機開發窗口已止步於本機 Git 提交與 Local 清單登記**：未執行任何 `gh repo create`、`git push`、Pages 啟用或 `publish-app.mjs --publish`。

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
