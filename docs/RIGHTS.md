# ca-ccb-check 素材與授權

起始程式架構、離線封裝與驗證工具來自本機 `webapp-kit`（MIT License）。應用程式核心邏輯（`ccb.js`、`app.js`）、介面文案（`locales.js`）與幾何應用程式圖示（`tools/icons.mjs` 產製之 `icons/app-{180,192,512}.png`）均為本專案原創實作，無任何外部字型、CDN 或第三方素材套件。`TaiOne` 僅作個人筆名。

| 內容與來源 | 權利人與授權 | 修改與散布條件 | 聲明位置及查核日期 |
| --- | --- | --- | --- |
| `webapp-kit` 範本與工具鏈 | TaiOne · MIT License | 保留原 MIT 授權聲明 | `LICENSE`（2026-12-26） |
| CCB 試算引擎與 UI (`ccb.js`, `app.js`, `style.css`, `locales.js`) | TaiOne · MIT License | 保留原 MIT 授權聲明 | `LICENSE`（2026-12-26） |
| 幾何應用程式圖示 (`icons/app-{180,192,512}.png`) | TaiOne · MIT License | 由 `tools/icons.mjs` 純程式產生 | `tools/icons.mjs`（2026-12-26） |
| CRA CCB 聯邦級距與上限常數 | Government of Canada (CRA 公開法規數據) | 純公開法規數字參數，介面與說明標示非官方意見 | `README.md`、`index.html`、`ccb.js`（2026-12-26） |

## 歷史版本

每次封存核對原版 LICENSE、第三方素材與再散布條件，保留原始署名及完整授權。封存自乾淨的單檔，為隔離偏好、限制連線與下載加入必要程式，未新增外部服務。歷史檔不載入統計，排除重大風險版時也要撤下檔案。

## 瀏覽統計（2026-12-26）

正式站僅於 `https://peterkuo.github.io/ca-ccb-check/` 線上頂層瀏覽時以 [GoatCounter 計數端點](https://www.goatcounter.com/help/pixel) 統計一次瀏覽。未散布第三方統計程式。固定路徑 `/ca-ccb-check/` 與標題，排除 URL 參數、片段、操作與輸入。見[隱私說明](https://www.goatcounter.com/help/privacy)和[使用條款](https://www.goatcounter.com/help/terms)。本機預覽與離線單檔皆不啟用統計。
