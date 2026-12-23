# 風格（styles）怎麼寫

每套風格是一個檔案，畫的都是同一份資料（`src/widget/focus.js`），所以換風格不會換掉內容。

```js
module.exports = {
  art(f, env) { return ['aurora-1.jpg']; }, // 需要的背景圖（art/ 裡的檔名），沒有就不用寫
  skin(ui, env) { return { bg 或 gradient, card, text, sec, ter, accent, bar }; }, // 按下「行程、課表…」後那幾頁的配色
  render(ui, f, env) { …; env.bar(w, look); return w; }, // 回傳 ListWidget
};
```

`f`（focus）的欄位：`hero`、`items`、`weather`、`date`、`tag`、`temp`、`noticeCount`、`notice`、`night`。
`env`：`ctx`（全部資料）、`now`、`day`（每輪不同，拿來換配色）、`art`、`link(tab)`、`bar(widget, look)`。

沒有 iPhone 也能看：`npm run preview:html -- --style aurora`，用瀏覽器打開 `preview.html`。
