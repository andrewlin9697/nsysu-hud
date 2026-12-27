# PVQC 機械單字練習頁

獨立的靜態網頁，跟 HUD 小工具無關，只是借用同一個 GitHub Pages。
`scripts/data-job.js` 每次產生 `_site/` 時會把這個資料夾一起放進去，網址是 `/nsysu-hud/pvqc/`。
要拿掉就刪掉這個資料夾，並移除 `scripts/data-job.js` 裡的 `fs.cpSync` 那行。
