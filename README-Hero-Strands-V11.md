# EDMOR 首頁 Strands 標題效果（V11）

這一版將上一版 React Bits Strands 的藍色光絲特效套入首頁文字 **Real World.**。前半句「Making Sense of the」保留白色以維持主題可讀性。Capabilites 右側 Strands 與 V10 的所有頁面功能繼續保留。

## 安裝

建議解壓縮後把 `index.html`、`capability-strands.js`、`hero-strands-text.css`、`hero-strands-text.js` 複製到 EDMOR 根目錄並覆蓋同名檔案（CSS/JS 兩個新檔要一併放入）。其他正式圖檔、部署檔保留原本版本。

依賴：零 npm、零 React；WebGL2 Canvas + Canvas2D text mask。瀏覽器沒有 WebGL2 或啟用減少動態效果，仍會有靜態/柔和 CSS 文字底色。

版本檢查：瀏覽器 Console 輸入 `document.documentElement.dataset.heroStrands`，正常執行時顯示 `v11`。
