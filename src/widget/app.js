'use strict';
// Full dashboard shown when the widget is tapped (runs inside the Scriptable app) — a native UITable
// with segment-style tabs.

const T = require('../lib/time');
const M = require('../lib/macro');
const K = require('./stocks');
const F = require('./feeds');
const W = require('./weather');
const S = require('./schedule');
const { dayInfo } = require('./semester');
const A = require('./activities-view');
const { NAMES: STYLE_NAMES, rotationOf } = require('./rotation');
const { shortTitle } = require('./notice-view');
const { correction } = require('./exam-title');

const TABS = [
  ['agenda', '行程'],
  ['schedule', '課表'],
  ['stocks', '台股'],
  ['youbike', '單車'],
  ['notices', '公告'],
  ['activities', '活動'],
  ['weather', '天氣'],
  ['settings', '設定'],
];

// Names used by the widget's links → tabs here.
const TAB_FOR = { main: 'agenda', agenda: 'agenda', late: 'agenda', class: 'schedule', stocks: 'stocks', weather: 'weather' };

function createApp(deps) {
  const { sc, theme } = deps;
  const table = new sc.UITable();
  table.showSeparators = true;
  const wanted = TAB_FOR[deps.initialTab] || deps.initialTab;
  const state = { tab: TABS.some(([k]) => k === wanted) ? wanted : 'agenda', youbike: null, youbikeLoading: false, showHidden: false, showLate: deps.initialTab === 'late' };

  const header = (title, subtitle) => {
    const r = new sc.UITableRow();
    r.isHeader = true;
    r.height = subtitle ? 56 : 40;
    const c = subtitle ? r.addText(title, subtitle) : r.addText(title);
    c.titleFont = sc.Font.boldSystemFont(subtitle ? 22 : 17);
    if (subtitle) {
      c.subtitleFont = sc.Font.systemFont(13);
      c.subtitleColor = theme('secondary');
    }
    table.addRow(r);
    return r;
  };

  const section = (title) => {
    const r = new sc.UITableRow();
    r.height = 34;
    r.backgroundColor = theme('card');
    const c = r.addText(title);
    c.titleFont = sc.Font.semiboldSystemFont(13);
    c.titleColor = theme('secondary');
    table.addRow(r);
  };

  // item = { title, subtitle, value, valueColor, titleColor, onSelect, height }
  const item = (o) => {
    const r = new sc.UITableRow();
    r.height = o.height || (o.subtitle ? 58 : 44);
    r.cellSpacing = 8;
    const left = o.subtitle ? r.addText(o.title, o.subtitle) : r.addText(o.title);
    left.titleFont = o.bold ? sc.Font.semiboldSystemFont(15) : sc.Font.systemFont(15);
    left.titleColor = theme(o.titleColor || 'primary');
    left.subtitleFont = sc.Font.systemFont(12);
    left.subtitleColor = theme('secondary');
    left.widthWeight = o.value ? 70 : 100;
    if (o.value) {
      const right = o.valueSub ? r.addText(o.value, o.valueSub) : r.addText(o.value);
      right.rightAligned();
      right.widthWeight = 30;
      right.titleFont = sc.Font.semiboldSystemFont(15);
      right.titleColor = theme(o.valueColor || 'secondary');
      right.subtitleFont = sc.Font.systemFont(11);
      right.subtitleColor = theme('secondary');
    }
    if (o.onSelect) {
      r.onSelect = o.onSelect;
      r.dismissOnSelect = false;
    }
    table.addRow(r);
    return r;
  };

  const note = (text) => item({ title: text, titleColor: 'gray' });

  const tabsRow = () => {
    const r = new sc.UITableRow();
    r.height = 44;
    for (const [key, label] of TABS) {
      const b = r.addButton(label);
      b.centerAligned();
      b.titleColor = key === state.tab ? theme('blue') : theme('secondary');
      b.titleFont = key === state.tab ? sc.Font.boldSystemFont(15) : sc.Font.systemFont(15);
      b.onTap = () => {
        state.tab = key;
        render();
      };
      b.dismissOnTap = false;
    }
    table.addRow(r);
  };

  const alertBox = async (title, message) => {
    const a = new sc.Alert();
    a.title = title;
    a.message = message;
    a.addAction('好');
    await a.presentAlert();
  };

  // ------------------------------------------------------------ tabs

  // Asks what to do with a list item; ticking it off also completes an iPhone reminder.
  async function itemMenu(i, details, entry) {
    const a = new sc.Alert();
    a.title = i.title;
    a.message = details;
    const acts = [];
    if (i.url) { a.addAction('打開網頁'); acts.push(() => sc.Safari.open(i.url)); }
    if (i.canDone && deps.markDone) { a.addAction('標成完成'); acts.push(() => deps.markDone(i.id)); }
    const fix = deps.fixKind && correction(entry);
    if (fix) { a.addAction(fix.label); acts.push(() => deps.fixKind(fix.title, fix.to)); }
    if (!acts.length) {
      a.addAction('好');
      await a.presentAlert();
      return;
    }
    a.addCancelAction('取消');
    const n = await a.presentAlert();
    if (n >= 0 && acts[n]) await acts[n]();
  }

  // 「微積分小考 下週三早上十點」 → the calendar
  async function quickAdd() {
    const a = new sc.Alert();
    a.title = '新增考試、作業';
    a.message = '直接打一句話，例如「微積分小考 下週三早上十點」';
    a.addTextField('科目、類型、日期、時間', '');
    a.addAction('看看');
    a.addCancelAction('取消');
    if ((await a.presentAlert()) < 0) return;
    const draft = deps.parseAdd(a.textFieldValue(0));
    if (!draft.ok) { await alertBox('還差一點', draft.missing.includes('date') ? '看不出是哪一天，日期寫「下週三」或「3/12」都可以。' : '看不出要加什麼。'); return; }
    const b = new sc.Alert();
    b.title = draft.title;
    b.message = draft.say;
    b.addAction('加進行事曆');
    b.addCancelAction('取消');
    if ((await b.presentAlert()) < 0) return;
    const r = await deps.addEvent(draft);
    await alertBox(r.ok ? '加好了' : '沒有加成功', r.message);
  }

  function agendaTab(ctx) {
    const f = ctx.focus;
    if (deps.parseAdd) item({ title: '＋ 新增考試、作業', titleColor: 'blue', onSelect: () => quickAdd() });
    const raw = new Map(ctx.countdown.items.map((e) => [`cal:${e.title}|${e.startKey}`, e]));
    const all = f.items.filter((i) => i.kind !== 'macro'); // they have their own section below
    const h = f.hero;
    if (h.id && !all.some((i) => i.id === h.id)) {
      const key = T.addDays(ctx.today, h.days || 0);
      all.unshift({ id: h.id, title: h.title, when: h.unit === '天' ? `${h.big} 天後` : h.when, dateText: T.mdw(key), place: h.place, note: h.placeNote, color: h.color, days: h.days || 0, at: h.at || T.at(key, '00:00'), kind: h.kind, url: h.url, canDone: !['exam', 'class', 'now', 'term', 'opening'].includes(h.kind), first: true });
    }
    const show = (i) => {
      const e = raw.get(i.id);
      const range = e ? (e.allDay ? `${T.mdw(e.startKey)}${e.lastKey !== e.startKey ? `–${T.mdw(e.lastKey)}` : ''}（全天）` : `${T.mdw(e.startKey)} ${T.hm(e.start)}–${T.hm(e.end)}`) : i.when;
      const sub = [i.days >= 2 ? i.dateText : null, i.place, i.note, i.tentative ? '日期未確定' : null].filter(Boolean).join(' · ');
      item({
        title: i.title,
        subtitle: sub || null,
        value: i.when.replace(/^(?:今天|明天) (?=\d)/, ''),
        valueColor: i.color,
        bold: !!i.first,
        titleColor: i.tentative ? 'gray' : 'primary',
        onSelect: () => itemMenu(i, [range, i.place ? `地點：${i.place}${i.note === '平常教室' ? '（平常上課的教室）' : ''}` : null, e && e.calendar ? `行事曆：${e.calendar}` : null, e && e.notes ? `\n${e.notes}` : null].filter(Boolean).join('\n'), e),
      });
    };
    if (ctx.countdown.error) note(ctx.countdown.error);
    const groups = [['今天', all.filter((i) => i.days <= 0)], ['明天', all.filter((i) => i.days === 1)], ['接下來', all.filter((i) => i.days > 1)]];
    for (const [name, list] of groups) {
      if (!list.length && name !== '今天') continue;
      section(`${name}${name === '接下來' ? '' : ` ${T.mdw(name === '今天' ? ctx.today : ctx.tomorrow)}`}${list.length ? ` · ${list.length} 項` : ''}`);
      if (!list.length) note('今天沒有安排');
      list.sort((x, y) => x.at - y.at).slice(0, 40).forEach(show);
    }
    const late = f.overdue || [];
    if (late.length) {
      section(`過期 · ${late.length} 項`);
      item({ title: state.showLate ? '收合' : '展開', titleColor: 'blue', onSelect: () => { state.showLate = !state.showLate; render(); } });
      if (state.showLate) late.slice(0, 40).forEach(show);
    }
    section('美股大事（台北時間）');
    const events = M.upcoming(ctx.cfg.macro, ctx.now).slice(0, 6);
    if (!events.length) note('config/macro-events.json 沒有之後的事件');
    for (const e of events) {
      const days = M.daysUntil(e.time, ctx.now);
      item({
        title: e.title,
        subtitle: `${M.whenText(e.time)}${e.confirmed === false ? ' · 預估，尚未正式公布' : ''}`,
        value: days <= 0 ? '今天' : days === 1 ? '明天' : `${days} 天`,
      });
    }
  }

  function scheduleTab(ctx) {
    const st = ctx.status;
    section(`今天 ${T.mdw(ctx.today)}${ctx.todayInfo.exam ? ` · ${ctx.todayInfo.exam.label}` : ''}`);
    if (!ctx.todayInfo.classDay) note(`今天沒有課（${ctx.todayInfo.offLabel || '放假'}）`);
    else if (!st.blocks.length) note('今天沒有課');
    for (const b of st.blocks) {
      const now = st.current && st.current.startMin === b.startMin && st.current.course.id === b.course.id;
      item({
        title: `${b.start}–${b.end}  ${b.course.name}`,
        subtitle: `${b.course.room}${b.course.roomChanged ? `（原 ${b.course.configRoom}，已異動）` : ''} · ${b.course.teacher || ''}`,
        titleColor: b.endAt <= ctx.now ? 'gray' : 'primary',
        value: now ? `剩 ${st.current.minutesLeft} 分` : b.endAt <= ctx.now ? '已下課' : '',
        valueColor: now ? 'blue' : 'gray',
      });
    }
    if (st.next && st.next.dateKey !== ctx.today) {
      item({ title: `下一堂：${st.next.rel} ${st.next.start} ${st.next.course.short || st.next.course.name}`, subtitle: st.next.course.room, titleColor: 'secondary' });
    }
    const monday = T.weekStart(ctx.today);
    section(`本週課表（${T.md(monday)}–${T.md(T.addDays(monday, 4))}）`);
    for (let i = 0; i < 5; i++) {
      const key = T.addDays(monday, i);
      const info = dayInfo(key, ctx.cfg.semester || {});
      const blocks = S.blocksForDate(key, ctx.courses, ctx.cfg.semester || {});
      const text = blocks.length ? blocks.map((b) => `${b.start} ${b.course.short || b.course.name}`).join('、') : info.offLabel || '沒有課';
      item({ title: `週${T.weekdayName(key)} ${T.md(key)}${info.exam ? ' · 考試週' : ''}`, subtitle: text, titleColor: key === ctx.today ? 'blue' : 'primary' });
    }
    const changes = (ctx.courseState && ctx.courseState.changes) || [];
    if (changes.length) {
      section('最近的課程異動');
      for (const c of changes.slice(0, 5)) item({ title: c.message, subtitle: `${T.mdw(T.dateKey(T.parseTime(c.at)))} 偵測到`, titleColor: 'orange' });
    }
  }

  function stocksTab(ctx) {
    const s = ctx.stocks;
    const dates = (ctx.market && ctx.market.events) || [];
    if (dates.length) {
      section('台股日程');
      for (const e of dates) item({ title: e.title, subtitle: e.note === T.mdw(e.key) ? null : e.note, value: T.mdw(e.key), valueColor: 'secondary' });
    }
    section(`台股觀察清單 · ${s.status.label || '—'}`);
    if (!s.ok) {
      note(`台股資料暫時抓不到${s.error ? `（${s.error}）` : ''}`);
      return;
    }
    const stockItem = (q, name) => item({
      title: `${name || q.name}  ${q.code}`,
      subtitle: `成交量 ${K.formatVolume(q.volume)}${q.priceSource !== 'trade' ? ` · 參考價（${{ bid: '買一', ask: '賣一', prev: '昨收' }[q.priceSource]}）` : ''}`,
      value: K.formatPrice(q.price),
      valueSub: `${K.formatPct(q.changePct)}${K.limitText(q.limit) ? ` ${K.limitText(q.limit)}` : ''}`,
      valueColor: K.trendColor(q.changePct),
    });
    for (const q of s.pinned) stockItem(q);
    if (s.index) item({ title: `${s.index.name}`, subtitle: `昨收 ${K.formatPrice(s.index.prev)}`, value: K.formatPrice(s.index.price), valueSub: K.formatPct(s.index.changePct), valueColor: K.trendColor(s.index.changePct) });
    const wl = ctx.cfg.watchlist || {};
    (wl.themes || []).forEach((theme, i) => {
      const sum = s.themes[i];
      section(`${theme.name}　平均 ${K.formatPct(sum && sum.avg)}`);
      for (const st of theme.stocks) {
        const q = s.quotes[st.code];
        if (q) stockItem(q, st.name);
        else item({ title: `${st.name}  ${st.code}`, subtitle: '沒有資料', titleColor: 'gray' });
      }
    });
    note('紅漲綠跌 · 資料來自證交所基本市況報導，僅供參考。');
  }

  function youbikeTab(ctx) {
    const live = state.youbike;
    const usingLive = !!(live && live.stations && live.stations.length);
    const stations = usingLive ? live.stations : [];
    section(usingLive ? `即時資料 · ${live.updatedAt ? T.hm(T.parseTime(live.updatedAt)) : ''}${live.fromCache ? '（2 分鐘內的快取）' : ''}` : '即時資料');
    if (state.youbikeLoading) note('正在抓即時資料（約 6 MB）…');
    if (live && live.error) note(`即時資料抓不到：${live.error}`);
    if (!stations.length && !state.youbikeLoading) note('沒有 YouBike 資料');
    const sorted = stations.slice().sort((a, b) => Number(!!b.favorite) - Number(!!a.favorite));
    for (const st of sorted) {
      const upd = F.stationUpdatedAt(st, live);
      const stale = F.isStationStale(st, live, ctx.now);
      item({
        title: `${st.favorite ? '★ ' : ''}${F.shortStationName(st.name)}`,
        subtitle: `可還 ${st.docks == null ? '—' : st.docks} · 共 ${st.total == null ? '—' : st.total} 位${upd ? ` · ${T.hm(upd)} 更新` : ''}${st.status != null && st.status !== 1 ? ' · 暫停營運' : ''}`,
        value: `可借 ${st.bikes == null ? '—' : st.bikes}`,
        valueColor: stale ? 'gray' : st.bikes <= 2 ? 'orange' : 'primary',
        titleColor: stale ? 'gray' : 'primary',
      });
    }
    item({ title: '重新抓即時資料', titleColor: 'blue', onSelect: () => loadYoubike(true) });
  }

  function noticesTab(ctx) {
    const n = ctx.notices;
    const every = F.sortedNotices(n.feed);
    const list = every.filter((x) => !x.hidden);
    const hidden = every.filter((x) => x.hidden);
    const recent = new Set(n.recent.map((x) => x.id));
    if (n.deadlines && n.deadlines.length) {
      section('快截止的公告');
      for (const x of n.deadlines.slice(0, 8)) item({ title: x.short, subtitle: x.group, value: `${T.md(x.deadline)} 截止`, valueColor: T.diffDays(ctx.today, x.deadline) <= 2 ? 'orange' : 'secondary', onSelect: () => sc.Safari.open(x.url) });
    }
    section(`公告（${list.length} 則${n.checkedAt ? ` · ${T.hm(n.checkedAt)} 檢查` : ''}）`);
    if (!n.feed) note(n.missing ? '公告資料還沒建立（GitHub Actions 第一次執行後就會有）' : '公告資料暫時抓不到');
    for (const e of (n.feed && n.feed.errors) || []) note(`⚠︎ ${e.name || e.source}：${e.message}`);
    for (const x of list.slice(0, 80)) {
      item({
        title: `${recent.has(x.id) ? '🆕 ' : ''}${x.title}`,
        subtitle: `${x.group}${x.unit ? `・${x.unit}` : ''}${x.date ? ` · ${x.date.replace(/-/g, '/')}` : ''}`,
        value: x.deadline ? `${T.md(x.deadline)} 截止` : null,
        valueColor: 'secondary',
        onSelect: () => sc.Safari.open(x.url),
        height: 64,
      });
    }
    if (hidden.length) {
      section(`收起來的公告（${hidden.length} 則）`);
      item({ title: state.showHidden ? '收合' : '展開看看', subtitle: '碩博士班、替代役、徵才等，不推播也不放小工具', titleColor: 'blue', onSelect: () => { state.showHidden = !state.showHidden; render(); } });
      if (state.showHidden) for (const x of hidden.slice(0, 40)) item({ title: shortTitle(x.title), subtitle: `${x.group}${x.date ? ` · ${x.date.replace(/-/g, '/')}` : ''}`, titleColor: 'secondary', onSelect: () => sc.Safari.open(x.url) });
    }
  }

  function activitiesTab(ctx) {
    const a = ctx.activities;
    section('EEARS 活動（14 天內）');
    if (!a.feed) {
      note('活動資料還沒建立或暫時抓不到');
      return;
    }
    if (a.opening) item({ title: `🔔 ${T.mdw(T.dateKey(a.opening.openAt))}${T.hm(a.opening.openAt)} 開放預約`, subtitle: `${a.opening.name} ${T.mdw(a.opening.dateKey)}${a.opening.start}`, titleColor: 'orange' });
    if (!a.upcoming.length) note('14 天內沒有場次');
    const booking = ((a.feed && a.feed.source) || '').replace(/\/api\/?$/, '/events');
    for (const s of a.upcoming) {
      const opened = !s.openAt || s.openAt <= ctx.now;
      const when = `${T.mdw(s.dateKey)}${s.start}${s.end ? `–${s.end}` : ''}`;
      const extra = s.declined ? '這次不去' : s.conflict ? `跟「${s.conflict}」衝堂` : opened ? '' : `${T.mdw(T.dateKey(s.openAt))}${T.hm(s.openAt)} 開放預約`;
      item({
        title: s.name,
        subtitle: [when, s.location, extra].filter(Boolean).join(' · '),
        titleColor: s.conflict ? 'gray' : 'primary',
        value: A.spotsText(s) || (opened ? '' : '未開放'),
        valueColor: s.avail === 0 ? 'gray' : s.avail != null && s.avail <= 3 ? 'orange' : 'secondary',
        onSelect: booking ? () => sc.Safari.open(booking) : null,
      });
    }
  }

  function weatherTab(ctx) {
    const w = ctx.weather;
    section(`${ctx.place && ctx.place.name ? `${ctx.place.name}（現在的位置）` : ctx.cfg.location.name}天氣${w.fetchedAt ? ` · ${T.hm(w.fetchedAt)} 更新` : ''}`);
    if (!w.ok) {
      note(`天氣暫時抓不到${w.error ? `（${w.error}）` : ''}`);
      return;
    }
    if (w.current) item({ title: `現在 ${Math.round(w.current.temp)}° ${w.current.text}`, subtitle: w.current.apparent != null ? `體感 ${Math.round(w.current.apparent)}°` : null, bold: true });
    const u = w.umbrellaToday;
    if (u) item({ title: u.need ? `要帶傘：${W.rangeText(u.range)} 最可能下雨` : '到 20:00 不用帶傘', subtitle: `降雨機率最高 ${u.maxPop}%`, titleColor: u.need ? 'orange' : 'primary' });
    if (w.sun) item({ title: w.sun.text, titleColor: w.sun.kind === 'strong' ? 'orange' : 'primary' });
    if (ctx.airNow) item({ title: `空氣品質：${ctx.airNow.level.label}`, subtitle: `AQI ${ctx.airNow.aqi}${ctx.airNow.pm25 != null ? ` · PM2.5 ${Math.round(ctx.airNow.pm25)}` : ''}（模式推估，不是測站實測）` });
    if (ctx.sun) item({ title: `${ctx.sun.next === 'sunset' ? '日落' : '日出'} ${T.hm(ctx.sun.nextAt)}`, subtitle: ctx.sun.cloud != null ? `雲量約 ${Math.round(ctx.sun.cloud)}%` : null });
    const plan = w.notification;
    if (plan) item({ title: plan.action === 'schedule' ? `已排 ${plan.dayWord} 07:30 帶傘提醒` : '明早不需要帶傘提醒', titleColor: 'secondary' });
    section('逐時預報（溫度 · 降雨機率 · 雨量 · UV）');
    const hours = W.hoursBetween(w.wx, ctx.now, new Date(ctx.now.getTime() + 24 * 3600000));
    for (const h of hours) {
      const d = W.describeCode(h.code, h.isDay);
      item({
        title: `${h.key === ctx.today ? '' : '明天 '}${T.pad2(h.hour)}:00  ${d.text}`,
        subtitle: `降雨 ${h.pop == null ? '—' : h.pop}% · ${h.precip == null ? '—' : h.precip} mm · UV ${h.uv == null ? '—' : Math.round(h.uv)}`,
        value: `${Math.round(h.temp)}°`,
        valueColor: W.isWet(h) ? 'blue' : 'primary',
        height: 50,
      });
    }
  }

  function settingsTab(ctx) {
    if (deps.previewWidget) {
      section(`大尺寸小工具的風格（今天：${STYLE_NAMES[deps.styleName ? deps.styleName() : ''] || '—'}）`);
      const looks = rotationOf(ctx.cfg.styles);
      for (let k = 0; k < looks.length; k += 4) {
        const r = new sc.UITableRow();
        r.height = 44;
        for (const name of looks.slice(k, k + 4)) {
          const b = r.addButton(STYLE_NAMES[name]);
          b.centerAligned();
          b.titleColor = theme('blue');
          b.titleFont = sc.Font.systemFont(15);
          b.dismissOnTap = false;
          b.onTap = () => deps.previewWidget(name);
        }
        table.addRow(r);
      }
      if (deps.nextStyle) item({ title: '今天換下一套', subtitle: '小工具上的刷子按鈕也可以換；每天零點會自動換', titleColor: 'blue', onSelect: () => deps.nextStyle() });
      item({ title: '預覽深夜版', titleColor: 'blue', onSelect: () => deps.previewWidget('night') });
      item({ title: '預覽中尺寸', titleColor: 'blue', onSelect: () => deps.previewWidget('medium') });
      item({ title: '預覽小尺寸', titleColor: 'blue', onSelect: () => deps.previewWidget('small') });
    }
    if (deps.flags) {
      section('開關');
      const fl = deps.flags();
      const sw = (key, title, subtitle) => item({ title, subtitle, value: fl[key] ? '開' : '關', valueColor: fl[key] ? 'blue' : 'gray', onSelect: () => deps.toggleFlag(key) });
      sw('remindersOn', '顯示 iPhone 提醒事項', '到期的提醒事項會出現在行程裡，按圓圈就完成');
      sw('locationOn', '寒假天氣跟著我走', '只在寒假用大概位置（約 3 公里）查天氣');
      sw('tapOpensApp', '小工具按鈕改成打開 App', '按了沒反應時再打開');
      sw('classicLarge', '大尺寸改回原本的版面', '不想每天換風格，或畫面怪怪的時候再打開');
      if (deps.settings) {
        const st = deps.settings();
        section('提醒和自動換畫面');
        const auto = (key, title, subtitle) => item({ title, subtitle, value: st.off[key] ? '關' : '開', valueColor: st.off[key] ? 'gray' : 'blue', onSelect: () => deps.saveSettings({ off: { ...st.off, [key]: !st.off[key] } }) });
        auto('leave', '該出門了', '每天第一堂或考試，算好走路時間提醒');
        auto('select', '選課提醒', '開始前 10 分鐘、截止前 1 小時');
        auto('sunset', '夕陽預報', '70 分以上，日落前 40 分鐘');
        auto('close', '收盤小卡', '收盤後第一次更新時傳一則');
        auto('word', '天氣一句話', '前一晚 20:30，明天特別不一樣才傳');
        auto('autoStyle', '風格跟著日子換', '考試前換成打王，節日換成當天的畫面');
        const campus = ctx.cfg.campus || { dorms: {} };
        const dorms = Object.keys(campus.dorms);
        const dorm = st.dorm || campus.defaultDorm;
        item({ title: '我住在', subtitle: '用來算走到教室要幾分鐘', value: campus.dorms[dorm] || '—', valueColor: 'blue', onSelect: () => deps.saveSettings({ dorm: dorms[(dorms.indexOf(dorm) + 1) % dorms.length] }) });
        section('其他開關');
      }
      const done = Object.keys(ctx.done || {}).length;
      if (done) item({ title: `恢復已完成的 ${done} 項`, subtitle: '只影響小工具，不會動到 iPhone 提醒事項', titleColor: 'blue', onSelect: () => deps.clearDone() });
    }
    statusRows(ctx);
  }

  // How the last large-widget run went; a screenshot of this is enough to find a problem.
  function statusRows(ctx) {
    const e = deps.lastRun && deps.lastRun();
    const r = e && e.json;
    const at = e && T.parseTime(e.savedAt);
    if (deps.flags && deps.flags().notifyFailed) item({ title: '通知沒有打開', subtitle: '到 iPhone 設定 → Scriptable → 通知 打開，上課和考試提醒才會出現', titleColor: 'orange' });
    section('大尺寸小工具的狀態');
    if (!r || !at) {
      note('還沒在主畫面上畫過');
      return;
    }
    const day = T.dateKey(at) === ctx.today ? '' : `${T.md(T.dateKey(at))} `;
    const name = STYLE_NAMES[r.style] || '沒有畫出來';
    item({
      title: r.problem ? '上次有問題，請把這一頁截圖給 Claude' : `${day}${T.hm(at)} 更新正常`,
      subtitle: [r.problem, name, r.missingArt ? `少 ${r.missingArt} 張背景圖（下次再下載）` : null, Number.isFinite(r.ms) ? `${(r.ms / 1000).toFixed(1)} 秒` : null].filter(Boolean).join(' · '),
      titleColor: r.problem ? 'orange' : 'primary',
      height: r.problem ? 76 : 58,
    });
  }

  // ------------------------------------------------------------ footer

  function footer(ctx) {
    section('其他');
    if (deps.refresh) item({ title: '重新抓所有資料', titleColor: 'blue', onSelect: () => deps.refresh() });
    if (deps.updateScript) item({ title: '立即更新主程式與設定', subtitle: '平常會自己更新，不用按', titleColor: 'blue', onSelect: () => deps.updateScript() });
    const src = ctx.cfg._sources || {};
    const builtin = Object.keys(src).filter((k) => src[k] === 'builtin');
    item({
      title: `NSYSU HUD ${deps.version || ''}`,
      subtitle: builtin.length ? `設定檔使用內建版本：${builtin.join('、')}` : `模式：${ctx.mode.reason.startsWith(ctx.mode.title) ? ctx.mode.reason : `${ctx.mode.title}（${ctx.mode.reason}）`}`,
      titleColor: 'secondary',
    });
  }

  async function loadYoubike(force) {
    if (state.youbikeLoading) return;
    state.youbikeLoading = true;
    render();
    try {
      state.youbike = await deps.loadLiveYoubike({ forceRefresh: !!force });
    } catch (e) {
      state.youbike = { stations: [], error: e.message };
    }
    state.youbikeLoading = false;
    render();
  }

  const TAB_RENDER = { agenda: agendaTab, schedule: scheduleTab, stocks: stocksTab, youbike: youbikeTab, notices: noticesTab, activities: activitiesTab, weather: weatherTab, settings: settingsTab };

  function render() {
    const ctx = deps.getContext();
    table.removeAllRows();
    header('NSYSU HUD', `${ctx.mode.title} · ${T.mdw(ctx.today)} ${T.hm(ctx.now)}`);
    tabsRow();
    try {
      TAB_RENDER[state.tab](ctx);
    } catch (e) {
      note(`這一頁暫時無法顯示：${e.message}`);
    }
    footer(ctx);
    table.reload();
    if (state.tab === 'youbike' && !state.youbike && !state.youbikeLoading) loadYoubike(false);
  }

  return {
    table,
    state,
    render,
    loadYoubike,
    async present() {
      render();
      await table.present(true);
    },
  };
}

module.exports = { createApp, TABS, TAB_FOR };
