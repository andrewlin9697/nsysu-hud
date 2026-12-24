'use strict';
// Strict fakes of the Scriptable APIs we use. Every object only accepts the properties and methods
// the real Scriptable API has (anything else throws), so tests catch typos and API misuse that
// would otherwise only show up on the phone. Dev / test only — not bundled.

// The phone's own clock. All-day events are midnight there, so tests can also travel (PHONE_TZ).
process.env.TZ = process.env.PHONE_TZ || 'Asia/Taipei';

// Works across vm realms (the bundle runs in its own context in tests).
function isDate(d) {
  return Object.prototype.toString.call(d) === '[object Date]' && !isNaN(d.getTime());
}

function strict(target, allowed, label) {
  const ok = new Set([...allowed, 'constructor', 'toJSON', 'then', '_kind', '_children', '_props']);
  return new Proxy(target, {
    get(t, k) {
      if (typeof k === 'symbol' || ok.has(k) || k in Object.prototype) return t[k];
      throw new Error(`Scriptable ${label} 沒有 "${String(k)}"`);
    },
    set(t, k, v) {
      if (!ok.has(k)) throw new Error(`Scriptable ${label} 不能設定 "${String(k)}"`);
      t[k] = v;
      return true;
    },
  });
}

class Color {
  constructor(hex, alpha = 1) {
    if (!/^#?[0-9a-f]{6}$/i.test(hex)) throw new Error(`Color 格式錯誤：${hex}`);
    this.hex = hex.replace('#', '');
    this.alpha = alpha;
  }
  static dynamic(light, dark) {
    if (!(light instanceof Color) || !(dark instanceof Color)) throw new Error('Color.dynamic 需要兩個 Color');
    const c = new Color(light.hex, light.alpha);
    c.dark = dark;
    return c;
  }
}

class Font {
  constructor(name, size) {
    this.name = name;
    this.size = size;
  }
}
const WEIGHTS = ['ultraLight', 'thin', 'light', 'regular', 'medium', 'semibold', 'bold', 'heavy', 'black'];
for (const m of ['systemFont', ...WEIGHTS.flatMap((w) => [`${w}SystemFont`, `${w}MonospacedSystemFont`, `${w}RoundedSystemFont`])]) {
  Font[m] = (size) => {
    if (typeof size !== 'number' || !(size > 0)) throw new Error(`Font.${m} 需要正數字級`);
    return new Font(m, size);
  };
}

class Size {
  constructor(w, h) {
    this.width = w;
    this.height = h;
  }
}

// An image is a symbol, a drawing (DrawContext) or a file; the dev preview turns each into HTML/SVG.
class Image {
  constructor(src, size) {
    this._src = src || null;
    this.size = size || new Size(0, 0);
  }
  static fromFile(p) { return new Image({ type: 'file', path: p }); }
}

class Point {
  constructor(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error(`Point 需要數字，收到 ${x}, ${y}`);
    this.x = x;
    this.y = y;
  }
}

class Rect {
  constructor(x, y, width, height) {
    if (![x, y, width, height].every(Number.isFinite)) throw new Error(`Rect 需要數字，收到 ${x}, ${y}, ${width}, ${height}`);
    Object.assign(this, { x, y, width, height });
  }
}

class LinearGradient {
  constructor() {
    return strict({ colors: [], locations: [], startPoint: null, endPoint: null }, ['colors', 'locations', 'startPoint', 'endPoint'], 'LinearGradient');
  }
}

const isPoint = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.width === undefined;
const isRect = (r) => r && [r.x, r.y, r.width, r.height].every(Number.isFinite);
const need = (ok, what) => { if (!ok) throw new Error(`${what} 參數錯誤`); };

class Path {
  constructor() {
    const cmds = [];
    const p = {
      _cmds: cmds,
      move(a) { need(isPoint(a), 'Path.move'); cmds.push(['M', a.x, a.y]); },
      addLine(a) { need(isPoint(a), 'Path.addLine'); cmds.push(['L', a.x, a.y]); },
      addLines(list) { list.forEach((a, i) => { need(isPoint(a), 'Path.addLines'); cmds.push([i ? 'L' : 'M', a.x, a.y]); }); },
      addCurve(a, c1, c2) { need(isPoint(a) && isPoint(c1) && isPoint(c2), 'Path.addCurve'); cmds.push(['C', c1.x, c1.y, c2.x, c2.y, a.x, a.y]); },
      addQuadCurve(a, c) { need(isPoint(a) && isPoint(c), 'Path.addQuadCurve'); cmds.push(['Q', c.x, c.y, a.x, a.y]); },
      addRect(r) { need(isRect(r), 'Path.addRect'); cmds.push(['R', r.x, r.y, r.width, r.height, 0]); },
      addRects(list) { list.forEach((r) => { need(isRect(r), 'Path.addRects'); cmds.push(['R', r.x, r.y, r.width, r.height, 0]); }); },
      // CoreGraphics stops the process (no exception) when a corner is larger than half a side.
      addRoundedRect(r, w, h) { need(isRect(r) && w >= 0 && h >= 0 && 2 * w <= r.width && 2 * h <= r.height, 'Path.addRoundedRect（圓角不能超過邊長一半，手機會當掉）'); cmds.push(['R', r.x, r.y, r.width, r.height, w]); },
      addEllipse(r) { need(isRect(r), 'Path.addEllipse'); cmds.push(['E', r.x, r.y, r.width, r.height]); },
      closeSubpath() { cmds.push(['Z']); },
    };
    return strict(p, [...Object.keys(p)], 'Path');
  }
}

const DRAW_METHODS = ['getImage', 'drawImageInRect', 'drawImageAtPoint', 'setFillColor', 'setStrokeColor', 'setLineWidth', 'fill', 'fillRect', 'fillEllipse', 'stroke', 'strokeRect', 'strokeEllipse', 'addPath', 'strokePath', 'fillPath', 'drawText', 'drawTextInRect', 'setFontSize', 'setFont', 'setTextColor', 'setTextAlignedLeft', 'setTextAlignedCenter', 'setTextAlignedRight'];
// Counts work done by every context so tests can keep the widget inside iOS's memory and time limits.
const drawStats = { contexts: 0, ops: 0, maxPixels: 0 };

class DrawContext {
  constructor() {
    drawStats.contexts += 1;
    const ops = [];
    const st = { fill: '#000000', fillA: 1, stroke: '#000000', strokeA: 1, line: 1, font: new Font('systemFont', 14), color: new Color('#000000'), align: 'left', path: null };
    const add = (op) => { drawStats.ops += 1; ops.push(op); };
    const c = {
      size: new Size(200, 200), respectScreenScale: false, opaque: true, _ops: ops,
      getImage() {
        need(c.size.width >= 1 && c.size.height >= 1, 'DrawContext.size');
        const k = c.respectScreenScale ? 3 : 1;
        drawStats.maxPixels = Math.max(drawStats.maxPixels, c.size.width * k * c.size.height * k);
        return new Image({ type: 'draw', ops: ops.slice(), width: c.size.width, height: c.size.height, opaque: c.opaque }, new Size(c.size.width, c.size.height));
      },
      setFillColor(x) { need(x instanceof Color, 'setFillColor'); st.fill = x; },
      setStrokeColor(x) { need(x instanceof Color, 'setStrokeColor'); st.stroke = x; },
      setLineWidth(w) { need(Number.isFinite(w), 'setLineWidth'); st.line = w; },
      setFont(f) { need(f instanceof Font, 'setFont'); st.font = f; },
      setFontSize(n) { need(n > 0, 'setFontSize'); st.font = new Font(st.font.name, n); },
      setTextColor(x) { need(x instanceof Color, 'setTextColor'); st.color = x; },
      setTextAlignedLeft() { st.align = 'left'; },
      setTextAlignedCenter() { st.align = 'center'; },
      setTextAlignedRight() { st.align = 'right'; },
      fillRect(r) { need(isRect(r), 'fillRect'); add({ op: 'rect', r, fill: st.fill }); },
      strokeRect(r) { need(isRect(r), 'strokeRect'); add({ op: 'rect', r, stroke: st.stroke, line: st.line }); },
      fillEllipse(r) { need(isRect(r), 'fillEllipse'); add({ op: 'ellipse', r, fill: st.fill }); },
      strokeEllipse(r) { need(isRect(r), 'strokeEllipse'); add({ op: 'ellipse', r, stroke: st.stroke, line: st.line }); },
      addPath(p) { need(p && Array.isArray(p._cmds), 'addPath'); st.path = [...(st.path || []), ...p._cmds]; },
      fillPath() { need(st.path, 'fillPath 之前要先 addPath'); add({ op: 'path', d: st.path, fill: st.fill }); st.path = null; },
      strokePath() { need(st.path, 'strokePath 之前要先 addPath'); add({ op: 'path', d: st.path, stroke: st.stroke, line: st.line }); st.path = null; },
      drawText(t, p) { need(typeof t === 'string' && isPoint(p), 'drawText'); add({ op: 'text', t, r: new Rect(p.x, p.y, 1000, 1000), font: st.font, color: st.color, align: 'left' }); },
      drawTextInRect(t, r) { need(typeof t === 'string' && isRect(r), 'drawTextInRect'); add({ op: 'text', t, r, font: st.font, color: st.color, align: st.align }); },
      drawImageInRect(image, r, rotation) { need(image instanceof Image && isRect(r), 'drawImageInRect'); add({ op: 'image', image, r, rotation: rotation || 0 }); },
      drawImageAtPoint(image, p) { need(image instanceof Image && isPoint(p), 'drawImageAtPoint'); add({ op: 'image', image, r: new Rect(p.x, p.y, image.size.width, image.size.height) }); },
    };
    c.fill = c.fillRect;
    c.stroke = c.strokeRect;
    return strict(c, ['size', 'respectScreenScale', 'opaque', '_ops', ...DRAW_METHODS], 'DrawContext');
  }
}

const KNOWN_SYMBOLS = /^[a-z0-9.]+$/;
class SFSymbol {
  static named(name) {
    if (!KNOWN_SYMBOLS.test(name)) return null;
    const s = { name, image: new Image({ type: 'symbol', name }), applyFont(f) { if (!(f instanceof Font)) throw new Error('applyFont 需要 Font'); } };
    return strict(s, ['name', 'image', 'applyFont'], 'SFSymbol');
  }
}

const DATE_PROPS = ['applyTimeStyle', 'applyDateStyle', 'applyRelativeStyle', 'applyOffsetStyle', 'applyTimerStyle', 'date'];
const TEXT_PROPS = ['text', 'textColor', 'font', 'textOpacity', 'lineLimit', 'minimumScaleFactor', 'shadowColor', 'shadowRadius', 'shadowOffset', 'url', 'leftAlignText', 'centerAlignText', 'rightAlignText'];
const IMAGE_PROPS = ['image', 'resizable', 'imageSize', 'imageOpacity', 'cornerRadius', 'borderWidth', 'borderColor', 'containerRelativeShape', 'tintColor', 'url', 'leftAlignImage', 'centerAlignImage', 'rightAlignImage', 'applyFittingContentMode', 'applyFillingContentMode'];
const CONTAINER_METHODS = ['addText', 'addDate', 'addImage', 'addSpacer', 'addStack', 'setPadding', 'useDefaultPadding', 'addProgress', 'addButton', 'addRefreshButton', 'addToggle'];
const STACK_PROPS = ['backgroundColor', 'backgroundImage', 'backgroundGradient', 'spacing', 'size', 'cornerRadius', 'borderWidth', 'borderColor', 'url', ...CONTAINER_METHODS, 'topAlignContent', 'centerAlignContent', 'bottomAlignContent', 'layoutHorizontally', 'layoutVertically', 'setAction'];
const WIDGET_PROPS = ['backgroundColor', 'backgroundImage', 'backgroundGradient', 'spacing', 'url', 'refreshAfterDate', 'addAccessoryWidgetBackground', 'backgroundStyle', 'presentAccessoryCircular', 'presentAccessoryInline', 'presentAccessoryRectangular', 'presentExtraLargePortrait', ...CONTAINER_METHODS, 'presentSmall', 'presentMedium', 'presentLarge', 'presentExtraLarge'];

// legacy: true = no interactive widgets; 'broken' = they exist but throw (to test the fallback).
function container(kind, props, legacy) {
  const node = { _kind: kind, _children: [], _props: {} };
  const noop = () => {};
  Object.assign(node, {
    addText(text) {
      if (typeof text !== 'string') throw new Error(`addText 需要字串，收到 ${typeof text}`);
      const t = strict({ _kind: 'text', text, leftAlignText: noop, centerAlignText: noop, rightAlignText: noop }, TEXT_PROPS, 'WidgetText');
      node._children.push(t);
      return t;
    },
    addDate(d) {
      if (!isDate(d)) throw new Error('addDate 需要 Date');
      const raw = { _kind: 'date', date: d, _style: 'date', leftAlignText: noop, centerAlignText: noop, rightAlignText: noop };
      for (const k of ['Time', 'Date', 'Relative', 'Offset', 'Timer']) raw[`apply${k}Style`] = () => { raw._style = k.toLowerCase(); };
      const t = strict(raw, [...TEXT_PROPS, ...DATE_PROPS, '_style'], 'WidgetDate');
      node._children.push(t);
      return t;
    },
    addImage(image) {
      if (!(image instanceof Image)) throw new Error('addImage 需要 Image');
      const i = strict({ _kind: 'image', image, leftAlignImage: noop, centerAlignImage: noop, rightAlignImage: noop, applyFittingContentMode: noop, applyFillingContentMode: noop }, IMAGE_PROPS, 'WidgetImage');
      node._children.push(i);
      return i;
    },
    addSpacer(length) {
      if (length != null && typeof length !== 'number') throw new Error('addSpacer 需要數字或不給');
      const s = strict({ _kind: 'spacer', length: length == null ? null : length }, ['length'], 'WidgetSpacer');
      node._children.push(s);
      return s;
    },
    addStack() {
      const s = container('stack', STACK_PROPS, legacy);
      node._children.push(s);
      return s;
    },
    setPadding(...p) {
      if (p.length !== 4 || p.some((x) => typeof x !== 'number')) throw new Error('setPadding 需要 4 個數字');
      node._props.padding = p;
    },
    useDefaultPadding: noop,
    topAlignContent() { node._props.align = 'top'; },
    centerAlignContent() { node._props.align = 'center'; },
    bottomAlignContent() { node._props.align = 'bottom'; },
    layoutHorizontally() { node._props.layout = 'h'; },
    layoutVertically() { node._props.layout = 'v'; },
    presentSmall: async () => { node._props.presented = 'small'; },
    presentMedium: async () => { node._props.presented = 'medium'; },
    presentLarge: async () => { node._props.presented = 'large'; },
    presentExtraLarge: async () => { node._props.presented = 'extraLarge'; },
    presentAccessoryCircular: async () => { node._props.presented = 'accessoryCircular'; },
    presentAccessoryRectangular: async () => { node._props.presented = 'accessoryRectangular'; },
    presentAccessoryInline: async () => { node._props.presented = 'accessoryInline'; },
  });
  // Scriptable 1.8 (interactive widgets). With `legacy` these are undefined, like on older versions.
  if (legacy !== true) {
    const checkId = (o, what) => { if (!o || typeof o.id !== 'string' || !o.id) throw new Error(`${what} 需要 { id: 非空字串 }`); };
    node.addProgress = (value, o = {}) => {
      if (!Number.isFinite(value)) throw new Error('addProgress 需要數字');
      for (const k of Object.keys(o)) if (!['style', 'progressColor', 'trackColor', 'thickness'].includes(k)) throw new Error(`addProgress 沒有選項 "${k}"`);
      const s = container('stack', STACK_PROPS, legacy);
      s._props.progress = { value: Math.min(100, Math.max(0, value)), style: o.style || 'circular', color: o.progressColor || null, track: o.trackColor || null, thickness: o.thickness || 4 };
      s.size = o.style === 'linear' ? new Size(120, 0) : new Size(40, 40);
      node._children.push(s);
      return s;
    };
    node.addButton = (title, o) => { checkId(o, 'addButton'); node._children.push(strict({ _kind: 'button', text: String(title), _props: { id: o.id } }, ['text'], 'button')); };
    node.addRefreshButton = (title) => { node._children.push(strict({ _kind: 'button', text: String(title), _props: {} }, ['text'], 'button')); };
    node.addToggle = (title, isOn, o) => { checkId(o, 'addToggle'); node._children.push(strict({ _kind: 'toggle', text: String(title), _props: { id: o.id, isOn: !!isOn } }, ['text'], 'toggle')); };
    if (kind === 'stack') node.setAction = (title, o) => { if (legacy === 'broken') throw new Error('setAction 壞了'); if (title == null) { delete node._props.action; return; } checkId(o, 'setAction'); node._props.action = { title: String(title), id: o.id }; };
  }
  return strict(node, props, kind === 'widget' ? 'ListWidget' : 'WidgetStack');
}

function ListWidget() {
  return container('widget', WIDGET_PROPS);
}
function LegacyListWidget() {
  return container('widget', WIDGET_PROPS, true);
}
function BrokenListWidget() {
  return container('widget', WIDGET_PROPS, 'broken');
}

const isBox = (n) => n && (n._kind === 'widget' || n._kind === 'stack');
const drawnTexts = (image) => (image && image._src && image._src.type === 'draw' ? image._src.ops.filter((o) => o.op === 'text').map((o) => o.t) : []);

// Collects every text in a widget tree, including text drawn into images (for assertions).
function widgetTexts(node, out = []) {
  if (!node) return out;
  if (node._kind === 'text' || node._kind === 'button' || node._kind === 'toggle') out.push(node.text);
  if (node._kind === 'image') out.push(...drawnTexts(node.image));
  if (isBox(node)) {
    out.push(...drawnTexts(node.backgroundImage));
    for (const c of node._children) widgetTexts(c, out);
  }
  return out;
}

// Every tappable stack: on the phone, taps on a stack without any background do nothing.
function tapTargets(node, out = []) {
  if (!isBox(node)) return out;
  if (node._kind === 'stack' && (node._props.action || node.url)) {
    const a = node._props.action || {};
    out.push({ id: a.id || null, url: node.url || null, label: a.title || null, visible: !!(node.backgroundColor || node.backgroundImage || node.backgroundGradient) });
  }
  for (const c of node._children) tapTargets(c, out);
  return out;
}

function makeUI(record) {
  const CELL_PROPS = ['widthWeight', 'onTap', 'dismissOnTap', 'titleColor', 'subtitleColor', 'titleFont', 'subtitleFont', 'leftAligned', 'centerAligned', 'rightAligned', 'title', 'subtitle', 'kind'];
  const makeCell = (kind, title, subtitle) => strict({ kind, title, subtitle, leftAligned() {}, centerAligned() {}, rightAligned() {} }, CELL_PROPS, 'UITableCell');
  class UITableCell {
    static text(t, s) { return makeCell('text', t, s); }
    static button(t) { return makeCell('button', t); }
    static image() { return makeCell('image'); }
  }
  class UITableRow {
    constructor() {
      const row = { cells: [] };
      Object.assign(row, {
        addCell(c) { row.cells.push(c); },
        addText(t, s) {
          if (t != null && typeof t !== 'string') throw new Error('addText 標題要是字串');
          const c = makeCell('text', t, s);
          row.cells.push(c);
          return c;
        },
        addButton(t) {
          const c = makeCell('button', t);
          row.cells.push(c);
          return c;
        },
        addImage() {
          const c = makeCell('image');
          row.cells.push(c);
          return c;
        },
      });
      return strict(row, ['cells', 'cellSpacing', 'height', 'isHeader', 'dismissOnSelect', 'onSelect', 'backgroundColor', 'addCell', 'addText', 'addButton', 'addImage', 'addImageAtURL'], 'UITableRow');
    }
  }
  class UITable {
    constructor() {
      const t = { rows: [] };
      Object.assign(t, {
        addRow(r) { t.rows.push(r); },
        removeRow(r) { t.rows = t.rows.filter((x) => x !== r); },
        removeAllRows() { t.rows = []; },
        reload() { record.reloads = (record.reloads || 0) + 1; },
        async present(fullscreen) { record.presented = { fullscreen }; record.table = t; },
      });
      return strict(t, ['rows', 'showSeparators', 'addRow', 'removeRow', 'removeAllRows', 'reload', 'present'], 'UITable');
    }
  }
  class Alert {
    constructor() {
      const a = { actions: [] };
      Object.assign(a, {
        addAction(x) { a.actions.push(x); },
        addCancelAction(x) { a.actions.push(x); },
        addDestructiveAction(x) { a.actions.push(x); },
        async presentAlert() { record.alerts = [...(record.alerts || []), { title: a.title, message: a.message }]; return 0; },
        async presentSheet() { return 0; },
        async present() { return 0; },
      });
      return strict(a, ['title', 'message', 'actions', 'addAction', 'addCancelAction', 'addDestructiveAction', 'addTextField', 'presentAlert', 'presentSheet', 'present'], 'Alert');
    }
  }
  const Safari = { open(url) { record.opened = [...(record.opened || []), url]; }, openInApp: async () => {} };
  return { UITable, UITableRow, UITableCell, Alert, Safari };
}

/**
 * Builds a full fake Scriptable environment.
 * opts: { fetch(url) → { status, body } (may throw), calendars, events, files, family, runsInWidget }
 */
function createScriptableEnv(opts = {}) {
  const record = { requests: [], scheduled: [], removed: [] };
  const files = opts.files || {};
  const fmImpl = {
    joinPath: (a, b) => `${a.replace(/\/$/, '')}/${b}`,
    libraryDirectory: () => '/Library',
    documentsDirectory: () => '/Documents',
    cacheDirectory: () => '/Caches',
    temporaryDirectory: () => '/tmp',
    fileExists: (p) => p in files || Object.keys(files).some((k) => k.startsWith(`${p}/`)) || (files.__dirs || []).includes(p),
    isDirectory: (p) => (files.__dirs || []).includes(p),
    createDirectory: (p) => { files.__dirs = [...(files.__dirs || []), p]; },
    readString: (p) => {
      if (!(p in files)) throw new Error(`找不到檔案 ${p}`);
      return files[p].content;
    },
    writeString: (p, s) => {
      if (typeof s !== 'string') throw new Error('writeString 需要字串');
      files[p] = { content: s, mtime: opts.now ? opts.now() : new Date() };
    },
    write: (p, data) => {
      if (!data || data._bytes === undefined) throw new Error('write 需要 Data');
      files[p] = { content: data._bytes, mtime: opts.now ? opts.now() : new Date() };
    },
    readImage: (p) => {
      if (!(p in files)) throw new Error(`找不到檔案 ${p}`);
      return new Image({ type: 'file', path: p, bytes: files[p].content }, new Size(100, 100));
    },
    remove: (p) => { delete files[p]; },
    listContents: (dir) => Object.keys(files).filter((k) => k.startsWith(`${dir}/`)).map((k) => k.slice(dir.length + 1)),
    modificationDate: (p) => (files[p] ? files[p].mtime : null),
  };
  const FileManager = {
    local: () => strict({ ...fmImpl }, Object.keys(fmImpl), 'FileManager'),
    iCloud: () => strict({ ...fmImpl }, Object.keys(fmImpl), 'FileManager'),
  };

  class Request {
    constructor(url) {
      if (typeof url !== 'string') throw new Error('Request 需要網址字串');
      const r = { url, method: 'GET', headers: {}, timeoutInterval: 60, response: null };
      r.loadString = async () => {
        record.requests.push(r.url);
        const res = await (opts.fetch ? opts.fetch(r.url, r) : { status: 404, body: '' });
        r.response = { statusCode: res.status, headers: {} };
        return res.body;
      };
      r.loadJSON = async () => JSON.parse(await r.loadString());
      r.load = async () => {
        record.requests.push(r.url);
        const res = await (opts.fetch ? opts.fetch(r.url, r) : { status: 404, body: '' });
        r.response = { statusCode: res.status, headers: {} };
        return new Data(res.bytes || res.body || '');
      };
      return strict(r, ['url', 'method', 'headers', 'body', 'timeoutInterval', 'response', 'allowInsecureRequest', 'load', 'loadString', 'loadJSON', 'loadImage'], 'Request');
    }
  }

  class Data {
    constructor(bytes) { this._bytes = bytes; }
    toRawString() { return String(this._bytes); }
  }

  // iPhone reminders: opts.reminders = [{ id, title, due, hasTime, done }] or 'deny'
  const reminderList = async (done) => {
    if (opts.reminders === 'deny') throw new Error('Reminders access denied');
    return (opts.reminders || []).filter((r) => !!r.done === done).map((r) => strict({
      identifier: r.id, title: r.title, dueDate: r.due ? new Date(r.due) : null, dueDateIncludesTime: !!r.hasTime, isCompleted: done, isOverdue: false, notes: null, priority: 0, calendar: { title: '提醒事項' },
      save() {
        if (r.locked) throw new Error('提醒事項不能修改');
        const list = this.isCompleted ? 'completedReminders' : 'reopenedReminders';
        r.done = this.isCompleted;
        record[list] = [...(record[list] || []), r.id];
      },
    }, ['identifier', 'title', 'notes', 'isCompleted', 'isOverdue', 'priority', 'dueDate', 'dueDateIncludesTime', 'completionDate', 'creationDate', 'calendar', 'save', 'remove'], 'Reminder'));
  };
  const dueBetween = async (done, a, b) => (await reminderList(done)).filter((r) => r.dueDate && r.dueDate >= a && r.dueDate < b);
  const Reminder = {
    allIncomplete: () => reminderList(false),
    incompleteDueBetween: (a, b) => dueBetween(false, a, b),
    completedDueBetween: (a, b) => dueBetween(true, a, b),
  };

  // Fires in real time, but 100 times as fast so tests don't wait.
  const Timer = {
    schedule(ms, repeats, fn) { const t = setTimeout(fn, ms / 100); return { invalidate() { clearTimeout(t); } }; },
  };

  const Location = {
    current: async () => {
      if (opts.location === 'never') return new Promise(() => {});
      if (!opts.location) throw new Error('Location access denied');
      record.located = (record.located || 0) + 1;
      return { latitude: opts.location.lat, longitude: opts.location.lng, altitude: 0, horizontalAccuracy: 1000, verticalAccuracy: 0 };
    },
    reverseGeocode: async () => [{ locality: opts.location ? opts.location.name : null, administrativeArea: null, subLocality: null }],
  };
  for (const k of ['Best', 'TenMeters', 'HundredMeters', 'Kilometer', 'ThreeKilometers']) Location[`setAccuracyTo${k}`] = () => {};
  const URLScheme = { forRunningScript: () => 'scriptable:///run/NSYSU%20HUD' };
  const Device = { screenSize: () => new Size(390, 844), screenScale: () => 3, isUsingDarkAppearance: () => true, systemVersion: () => '27.2' };

  const calendars = (opts.calendars || ['個人', '台灣節日']).map((title) => ({ title, identifier: title }));
  const Calendar = { forEvents: async () => calendars, defaultForEvents: async () => calendars.find((c) => c.title === '個人') || calendars[0] };
  class CalendarEvent {
    save() {
      if (opts.calendarDenied) throw new Error('Calendar access denied');
      if (!this.title || !isDate(this.startDate) || !isDate(this.endDate) || this.endDate < this.startDate) throw new Error('CalendarEvent.save: 標題或時間不對');
      opts.events.push({ title: this.title, start: this.startDate, end: this.endDate, allDay: !!this.isAllDay, location: this.location || null, calendar: this.calendar ? this.calendar.title : '個人' });
    }

    static async between(start, end, cals) {
      if (!isDate(start) || !isDate(end)) throw new Error('CalendarEvent.between 需要 Date');
      if (opts.calendarDenied) throw new Error('Calendar access denied');
      const names = new Set((cals || []).map((c) => c.title));
      return (opts.events || [])
        .filter((e) => names.size === 0 || names.has(e.calendar || '個人'))
        .filter((e) => e.end > start && e.start < end)
        .map((e) => ({ title: e.title, startDate: e.start, endDate: e.end, isAllDay: !!e.allDay, location: e.location || null, notes: e.notes || null, calendar: { title: e.calendar || '個人' } }));
    }
  }

  const pending = opts.pendingNotifications || new Map();
  class Notification {
    constructor() {
      const n = { actions: {} };
      n.setTriggerDate = (d) => {
        if (!isDate(d)) throw new Error('setTriggerDate 需要 Date');
        n._trigger = d;
      };
      n.addAction = (title, url) => { n.actions[title] = url; };
      n.schedule = async () => {
        if (opts.notificationsDenied) throw new Error('Notifications not allowed');
        const e = { id: n.identifier, title: n.title, body: n.body, at: n._trigger };
        if (n.openURL) e.url = n.openURL;
        if (n.sound) e.sound = n.sound;
        record.scheduled.push(e);
        pending.set(e.id, e);
      };
      return strict(n, ['identifier', 'title', 'subtitle', 'body', 'threadIdentifier', 'sound', 'openURL', 'userInfo', 'actions', 'addAction', 'setTriggerDate', 'schedule', 'remove', '_trigger'], 'Notification');
    }
    static async removePending(ids) {
      if (!Array.isArray(ids)) throw new Error('removePending 需要陣列');
      record.removed.push(...ids);
      ids.forEach((id) => pending.delete(id));
    }
    static async allPending() { return [...pending.values()].map((e) => ({ identifier: e.id, title: e.title, body: e.body })); }
  }
  record.pending = pending;

  const Script = {
    setWidget(w) { record.widget = w; },
    complete() { record.completed = true; },
    setShortcutOutput(x) { record.shortcutOutput = x; },
    name: () => 'NSYSU HUD',
  };

  const ui = makeUI(record);
  const globals = {
    ListWidget: opts.brokenActions ? BrokenListWidget : opts.legacy ? LegacyListWidget : ListWidget, Color, Font, Size, SFSymbol, Image, Point, Rect, Path, DrawContext, LinearGradient, Data, Reminder, Location, URLScheme, Device, Request, FileManager, Calendar, CalendarEvent, Notification, Timer, Script, ...ui,
    config: {
      runsInWidget: !!opts.runsInWidget,
      runsInApp: !opts.runsInWidget,
      widgetFamily: opts.runsInWidget ? opts.family || 'large' : null,
    },
    args: { widgetParameter: opts.widgetParameter || null, queryParameters: opts.queryParameters || {}, widgetAction: opts.widgetAction || null, shortcutParameter: opts.shortcutParameter == null ? null : opts.shortcutParameter, plainTexts: [] },
  };
  return { globals, record, files };
}

module.exports = { createScriptableEnv, widgetTexts, tapTargets, drawStats, strict, Color, Font, Size, Image };
