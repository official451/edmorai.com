# EDMOR Liquid ASCII V12 — 工作版本

## 本版內容
- 以 EDMOR V11 官網為基礎，保留標題 `Real World.` 的原有 Strands Shader、Capabilities 光帶、TailU 數位孿生顏文字、團隊六人展示（含 Amber）。
- 新增首頁右側低亮度的 ASCII 水波。游標接近會產生漣漪、離開可見範圍或切換分頁則暫停；支援 reduced motion。
- 沒有取得 React Bits Pro 授權金鑰，因此現在立即可用的版本是 **自行撰寫的 Vanilla JS 視覺近似版**，不冒稱為官方付費元件。
- `reactbits-pro/` 為官方元件的授權安裝整合資料夾，已設定 `components.json` 的兩個 registry 與環境變數，完成授權安裝後才可切換至原版 Liquid Ascii。

## 直接使用
將整包內容合併至原 EDMOR GitHub Repository 根目錄，保留原始商標與團隊圖片。直接使用原本的靜態網站部署方式。
若檔案已覆蓋卻沒有更新，請按 Ctrl+Shift+R；在 Console 輸入 `document.documentElement.dataset.edmorLiquidAscii`，目前原生版應顯示 `v12-vanilla-fallback`。

## 授權版安裝
詳見 `reactbits-pro/INSTALL-REACTBITS-PRO.md`。在該目錄中設定 `.env.local`，並執行：
```
npm install
npx shadcn@latest add @reactbits-starter/liquid-ascii-tw
npm run build
```
**不要將 `.env.local` 或授權金鑰推送至 GitHub。**

## 注意
- `edmor-liquid-ascii-pro.js` 與 `.css` 目前是占位檔，安裝官方元件後才會被編譯輸出取代。
- 由於正式 EDMOR Logo 與舊團隊圖片仍依原專案相同路徑載入，完整預覽請在原始 Repository 中開啟。
- 此版本並未推送至遠端 GitHub。
