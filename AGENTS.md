# ca-ccb-check 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes ca-ccb-check`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。先累積的事項待確認後才施工。跨案問題回報，不代改其他 App。
- 從本機總覽的本產品頁查待確認續談，換題時記下進度並主動確認是否續談。文件化要核對可從該頁找到。整理最有價值的產品特色，供公開清單徵詢。可質疑共通規範，與相關窗口及使用者討論，由使用者定案。
- App 交付內容修改後先核對 origin/main，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs` 及共用庫 `stability-lint.mjs` / `stability-smoke.mjs`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。提供預覽後問「要不要 git & gh？」未獲同意先保留工作區，不暫存或提交。只同意 Git 就只做本機提交。
- 明確同意 Git 與 GH 後才依共用流程存檔並發布。確認該 App 的 GitHub 目的地、隱私、授權與 Pages 設定，乾淨的 main 使用 `node tools/publish.mjs`，只核對並使用已預覽的版號，不再加一。另行等待 Pages 部署並核對線上版號及離線檔。

## 本專案分類與地區設定（(A) 類硬地區限定）

- **地區類別**：**(A) 硬法規／硬格式地區限定**（僅適用加拿大聯邦 CRA Canada Child Benefit 稅務試算規則）
- **ISO 3166-1 alpha-2 地區代碼**：`CA`（公開清單 `webApps` 必須標記 `data-region="CA"`）
- **目標遠端與 Pages 路徑**：`peterkuo/ca-ccb-check` → `https://peterkuo.github.io/ca-ccb-check/`
- **Beta 期介面語系例外（依據 `languages.md` 與使用者授權）**：
  - 本版為 `v001 · Beta`，UI 僅提供加拿大官方雙語 **加拿大英文 `en`** 與 **加拿大法文 `fr`**，免硬翻 18 語介面；不支援之首選語系依 `languages.md` 一律回退 `en`。
  - 公開清單用的 `tools/directory-names.json` 已填齊全部 18 語系簡短公開名稱（並註明適用加拿大）。
  - 未來由 `Beta` 轉正式版（GA）前，依 `languages.md` 補齊全 18 語系 UI 並通過 5 角色黑盒假人驗貨（`PERSONA-QA.md`）。

## 本專案特有規範

- **試算公式來源與免責聲明**：採用加拿大稅務局（CRA）公開之 **Jul 2026 – Jun 2027**（預設，對應 2025 AFNI）與 **Jul 2025 – Jun 2026**（可選，對應 2024 AFNI）參數；主頁與「？」說明頁須保留明顯免責聲明（「僅供本機試算參考，非正式 CRA 稅務或法律意見」）。
- **歷史單檔隔離相容底線**：`app.js` 僅允許使用 `localStorage.getItem` / `setItem` / `removeItem`，不得出現 `localStorage.clear()`、`fetch(`、`location.reload` 或字串字面 `href=` / `src=`，以確保 `tools/history.mjs` 封存與 `tools/verify.mjs` 全過。
