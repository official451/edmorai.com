# EDMOR Liquid ASCII V12 — QA

## 已驗證（Chromium；local HTML + injected project CSS/JS）
- 1440×900、390×844、320×720 首頁 ASCII Canvas 有繪製內容，JavaScript page errors = 0。
- 三種視窗 `document.documentElement.scrollWidth <= innerWidth`，無水平捲動。
- Capabilities Hover、Amber 團隊成員切換、TailU 文案讀取通過。
- `prefers-reduced-motion: reduce` 測試通過；Canvas 保持靜態。
- 以 `IntersectionObserver` / `visibilitychange` 管理動畫生命週期；桌機 24 FPS / 手機 18 FPS。

## 尚未驗證／限制
- 官方 React Bits Pro 原始碼尚未安裝：目前執行的是獨立 Vanilla JS 模擬水波，非付費 LiquidAscii 元件。
- `reactbits-pro` 內的 CLI / npm bundle 等待使用者在擁有 `REACTBITS_LICENSE_KEY` 的環境中執行。
- 未使用實際 GitHub 原始 Logo 與五位舊成員 WebP 於本機示意圖，因此下載 ZIP 後需合併回原 Repository（保持既有圖片）。
- 尚未執行正式部署、Lighthouse 或各種手機硬體效能測試。
