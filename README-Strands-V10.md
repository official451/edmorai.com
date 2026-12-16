# EDMOR — Capabilities Strands V10

依照使用者提供的 **React Bits Strands (JavaScript + CSS)** 程式碼，轉換成零新依賴的 **Vanilla WebGL2** 實作。原站維持 HTML / CSS / JavaScript 技術。

## 視覺變更

- 移除 Capabilities 右側舊版 SVG 黑色絲綢曲面與外框。
- 改成玻璃球關閉（`glass:false`）的流動光絲；顏色限定 EDMOR #0092DA、#0066AA、#94CBE6 及深藍中性色。
- 保留五項服務、Hover / Focus 換頁狀態、章節數字及標籤。
- 控制柔和亮度與緩慢動態，避免霓虹、彩虹色。
- 支援 reduced-motion、IntersectionObserver、背景分頁暫停、DPR 上限、WebGL 不支援時 CSS 靜態背景。

## 安裝

請將 `index.html`、`capability-strands.css`、`capability-strands.js` 放入現有 EDMOR 專案根目錄，`index.html` 覆蓋原版，新增兩個 Strands 檔案。其他原始程式碼及圖片原封不動，不需要新增 npm 套件。

**注意**：完整 ZIP 含原本 V9 的其他檔案，但原 Repository 的五位舊團隊照片 / EDMOR Logo 仍請留在現有專案中；這次沒有異動那些素材。

## 檢查

瀏覽器 DevTools Console：`document.documentElement.dataset.capabilityStrands`，顯示 `v10` 表示新腳本載入。正式 WebGL 能否繪製以實際瀏覽器硬體為準。還沒有部署至 GitHub。
