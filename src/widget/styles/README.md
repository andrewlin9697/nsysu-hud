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
`env`：`ctx`（全部資料）、`now`、`day`（這套風格第幾次出場，0、1、2…，拿來換配色：`day % 幾種`）、`art`、`link(tab)`、`bar(widget, look)`。

沒有 iPhone 也能看：`npm run preview:html -- --style aurora`，用瀏覽器打開 `preview.html`。

注意：
- `art/` 的圖在手機上用檔名快取，永遠不會重抓。改了圖就要換檔名。
- 圓角不能超過邊長的一半，不然 iOS 會直接結束小工具（用 `cv.round()` 就不會）。
- 畫完跑 `node --test test/large-matrix.test.js` 和 `npm run preview:html`，用瀏覽器逐張看。
