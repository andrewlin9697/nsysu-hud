'use strict';
// What every tab, page and sheet of the dashboard looks like: (model, UI state, { now, w }) → [[key, html]].
// client.js only touches the parts whose HTML changed. Runs inside the web view (see kit.js): K = kit(),
// D = draw(). Moments that tick (data-t, data-bar, data-ring) are filled in by client.js.

module.exports = function views(K, D) {
  const { h, raw, ic, rel, clock, wd, md, clamp, slug, light } = K;
  const join = (l) => l.filter(Boolean).join('・');
  const pct = (n) => `${(clamp(n, 0, 1) * 100).toFixed(1)}%`;

  // ------------------------------------------------------------ pieces

  const title = (t, sub, glow) => ['title', h`${glow ? h`<div class="glow" style="--g:${glow}"></div>` : ''}<div class="lt"><p>${sub || ''}</p><h1>${t}</h1></div>`];
  const head = (t, note, btn) => h`<div class="sh"><h2>${t}</h2>${note ? h`<small>${note}</small>` : ''}${btn || ''}</div>`;
  const sorry = (icon, t, sub, btn) => h`<div class="card sorry">${ic(icon, 34)}<b>${t}</b>${sub ? h`<p>${sub}</p>` : ''}${btn || ''}</div>`;
  const again = h`<button class="pill" data-a="refresh">${ic('refresh', 17)}重新抓</button>`;
  const badge = (icon, tone, n) => h`<span class="bdg t-${tone || 'sec'}">${ic(icon, n || 21)}</span>`;
  const bar = (p, live) => h`<span class="pb"><i ${live ? raw(`data-bar="${Number(live[0])},${Number(live[1])}" style="width:0"`) : raw(`style="width:${pct(p)}"`)}></i></span>`;
  const seg = (n, on, buttons, cls) => h`<div class="seg ${cls || ''}" style="--n:${n}"><i style="transform:translateX(${on * 100}%)${on < 0 ? ';opacity:0' : ''}"></i>${buttons}</div>`;
  const count = (t) => h`<b class="num" data-t="${t}">0:00</b>`;

  // One line of a list. "5 天" gets a big number.
  function row(i, now) {
    const m = /^(約 )?(\d+) 天$/.exec(i.main);
    const soon = i.group === 'today' && i.at > now ? rel(i.at - now) : '';
    const right = m ? h`${m[1] ? h`<em>約 </em>` : ''}<b class="num">${m[2]}</b><em>天</em>` : h`<b class="${/^\d/.test(i.main) ? 'num' : 'w'}">${i.main}</b>`;
    return h`<div class="it" data-row="${i.id}">${i.tick
      ? h`<button class="ck t-${i.tone}" data-a="tick" data-id="${i.id}" aria-label="完成：${i.title}"><i>${ic('check', 17)}</i></button>`
      : h`<span class="ck">${badge(i.icon, i.tone, 19)}</span>`}<button class="tx" data-a="item" data-id="${i.id}"><span class="ti"><b>${i.title}</b>${i.sub ? h`<small>${i.sub}</small>` : ''}</span><span class="rt t-${i.tone}">${right}${soon ? h`<small>${soon}</small>` : ''}</span></button></div>`;
  }

  // ------------------------------------------------------------ 重點

  const picture = (file, cls, style) => (file ? h`<div class="${cls} pic-${slug(file)}" style="${style || ''}"></div>` : '');

  function leaveCard(l) {
    return h`<button class="lv${l.late ? ' late' : ''}" data-a="tab" data-to="class"><div><span class="w">${ic('walk', 27)}</span><span><b>${l.late ? '該出門了' : `${l.time} 出門`}</b><small>走到${l.to} ${l.minutes} 分鐘</small></span><span class="c">${count(l.late ? l.start : l.at)}<small>${l.late ? (l.exam ? '後開始' : '後上課') : '後出門'}</small></span></div><div class="way"><span>${l.from}</span><u></u><i></i><u></u><span>${l.room || l.to}・${l.begins} ${l.what}</span></div></button>`;
  }

  function ticketCard(t) {
    return h`<button class="tk" data-a="item" data-id="${t.id}"><div class="a"><div class="h"><b>${t.train ? `高鐵 ${t.train}` : '高鐵'}</b><span>${t.day.includes('/') ? t.date : `${t.day} ${t.date}`}</span></div><div class="m"><b class="num">${t.depart}</b><span>${join([t.from, t.to]).replace('・', ' → ')}</span></div><div class="f">${t.car ? h`<span>${t.car} 車</span>` : ''}${t.seat ? h`<span>${t.seat}</span>` : ''}${t.arrive ? h`<span>${t.arrive} 到</span>` : ''}${!t.car && !t.seat && !t.arrive ? h`<span>座位沒有寫在行事曆</span>` : ''}</div></div><div class="b">${t.gone ? h`<b>開車了</b>` : h`<em>還有</em>${count(t.at)}`}</div></button>`;
  }

  function hero(m, done) {
    const d = m.main.hero;
    const a = m.style.art || {};
    const g = m.main.glance;
    const big = String(d.big || '');
    const at = a.tall ? `background-size:auto ${a.tall}px;background-position:${a.flip ? 'right' : 'left'} ${a.left}px top calc(var(--sat) - ${a.up}px);` : a.x != null ? `background-position:${a.x}% ${-(a.up || 0)}px;` : '';
    return h`<div class="hero"><div class="art${a.turn ? ' turn' : ''}${m.style.look === 'wave' ? ' wave' : ''}" data-art>${/^(?:wave|metro|night)$/.test(m.style.look) ? D.scene(m.style.look, 'hero', big) : h`<div class="soft">${D.scene(m.style.look, 'hero', big)}</div>`}${picture(a.back, `pic${a.pixel ? ' px' : ''}${a.fit ? ' fit' : ''}${a.flip ? ' flip' : ''}`, at)}</div>${m.leave || m.ticket ? '' : picture(a.front, `front f-${m.style.look}${a.pixel ? ' px' : ''}`)}<div class="scrim${m.style.look === 'neon' ? ' dusk' : ''}"></div>
<div class="lt"><p>${m.main.line}${g ? h`<span class="gl">${D.wx(g.icon, 19)}${g.temp}${g.text ? ` ${g.text}` : ''}</span>` : ''}</p><h1>重點</h1></div>${m.leave ? leaveCard(m.leave) : ''}${m.ticket ? ticketCard(m.ticket) : ''}
<div class="hb t-${d.tone === 'sec' ? 'blue' : d.tone}" data-a="hero" role="button" style="${done ? 'opacity:.45' : ''}"><span class="tag">${ic(d.icon, 17)}${d.label}</span><div class="big${/[\u3400-\u9fff]/.test(big) ? ' cjk' : ''}">${big}${d.unit ? h`<em>${d.unit}</em>` : ''}</div><h2>${d.title}</h2>${d.place || d.when ? h`<p>${join([d.at || !d.when ? null : d.when, d.place, d.note])}</p>` : ''}${d.at || d.bar || d.p ? h`<div class="cd">${d.at ? h`${count(d.at)}<span>${d.verb}</span>` : d.bar ? h`<span style="margin:0">${d.bar}</span>` : ''}${bar(d.p, d.at && d.from ? [d.from, d.at] : null)}</div>` : ''}${d.tick ? h`<button class="okb" data-a="tick" data-id="${d.id}" data-name="${d.title}" aria-label="完成">${ic('check', 26)}</button>` : ''}</div></div>`;
  }

  function quick(m) {
    const t = m.tools || {};
    const s = t.study || {};
    const f = t.food || {};
    return h`<div class="qa"><button data-a="add">${badge('plus', 'blue', 24)}<span>新增</span></button>${s.on
      ? h`<button data-a="page" data-to="tools"><span class="rg">${D.ring(0, { size: 40, w: 5, id: 'qr', from: '#ffc24b', to: '#ff8a00', live: `${s.from},${s.to}` })}<b>${ic('book', 16)}</b></span><span class="num" data-t="${s.to}">0:00</span></button>`
      : h`<button data-a="study" data-n="25">${badge('timer', 'orange', 24)}<span>讀書 25 分</span></button>`}<button data-a="eat">${badge('fork', 'green', 22)}<span>${f.pick ? String(f.pick).slice(0, 6) : `${f.meal || '今晚'}吃什麼`}</span></button><button data-a="style">${badge('brush', 'pink', 22)}<span>換風格</span></button></div>`;
  }

  function main(m, s, e) {
    const d = m.main;
    if (!d) return [title('重點'), ['sorry', sorry('warn', '這一頁暫時畫不出來', '下拉重新抓一次資料', again)]];
    const gone = (id) => s.gone[id] > e.now;
    const out = [['hero', hero(m, gone(d.hero.id))], ['quick', quick(m)]];
    // Asked right here until it is answered, instead of waiting to be found in the settings.
    const ask = m.settings && m.settings.dorm && m.settings.dorm.ask && !s.dorm ? m.settings.dorm : null;
    if (ask) out.push(['dorm', h`${head('你住哪？', '選了，出門時間和地圖才會準')}<div class="card"><div class="btns" style="margin-top:0">${ask.list.map((x) => h`<button class="btn" data-a="dorm" data-id="${x.id}">${x.name}</button>`)}</div></div>`]);
    if (d.error) out.push(['error', h`<div style="height:12px"></div>${sorry('warn', '讀不到行事曆', `${d.error}。到 iPhone 設定 → Scriptable，打開「行事曆」。`)}`]);
    for (const g of d.groups) {
      const list = g.items.filter((i) => !gone(i.id));
      if (!list.length && g.key !== 'today') continue;
      if (g.key === 'late') { // folded: one line until asked for
        out.push(['g-late', h`${head(g.name, `${list.length} 項`, h`<button data-a="late">${s.late ? '收合' : '展開'}</button>`)}${s.late ? h`<div class="card flat">${list.map((i) => row(i, e.now))}</div>` : ''}`]);
        continue;
      }
      out.push([`g-${g.key}`, h`${head(g.name, join([g.date, list.length > 1 ? `${list.length} 項` : null]))}<div class="card flat">${list.length ? list.map((i) => row(i, e.now)) : h`<div class="it"><span class="ck">${badge('leaf', 'green', 19)}</span><span class="tx"><span class="ti"><b>今天沒有別的事</b></span></span></div>`}</div>`]);
    }
    return out;
  }

  // ------------------------------------------------------------ 課表

  function nowCard(t) {
    return h`<button class="card now${t.on ? ' on' : ''}${light(t.hue) ? ' lt1' : ''}" style="--c:${t.hue}" data-a="course" data-id="${t.id || ''}"><div class="r"><span class="l">${t.label}</span>${t.live ? h`<span>${count(t.on ? t.to : t.from)} ${t.verb}</span>` : h`<span>${t.start}</span>`}</div><h3>${t.name}${t.exam && t.exam !== t.name ? ` ${t.exam}` : ''}</h3><p>${join([t.place, t.changed ? '教室有改' : null, t.teacher]) || '地點沒有寫'}</p>${t.on ? bar(0, [t.from, t.to]) : h`<div style="height:10px"></div>`}<div class="k"><span>${t.start}${t.on ? '' : `–${t.end}`}</span><span>${t.on ? t.end : t.walk ? `${t.walk.from}走過去 ${t.walk.minutes} 分` : ''}</span></div></button>`;
  }

  const half = (n) => (/^[\u3400-\u9fff]{4}$/.test(n) ? h`${n.slice(0, 2)}<br>${n.slice(2)}` : n);

  function grid(w, c, now) {
    const H = 52; // points per hour
    const y = (min) => ((min - c.from * 60) * H) / 60;
    const t = clock(now);
    const on = w.days.some((d) => d.key === t.key) && t.min >= c.from * 60 && t.min <= c.to * 60;
    const height = (c.to - c.from) * H;
    const hours = Array.from({ length: c.to - c.from + 1 }, (_, i) => c.from + i);
    const block = (b, d) => {
      const live = b.from <= now && now < b.to;
      const [code, no] = String(b.room || '').split(/ (?=\d)/);
      return h`<button class="bk${b.to <= now ? ' past' : live ? ' live' : ''}${light(b.hue) ? ' lt1' : ''}${b.exam ? ' ex' : ''}" style="--c:${b.hue};top:${y(b.s).toFixed(1)}px;height:${(((b.e - b.s) * H) / 60).toFixed(1)}px" data-a="course" data-id="${b.id}" data-day="${d.key}"><b>${half(b.name)}</b><em>${b.exam ? h`<u>${b.exam.type}</u>` : ''}${code}${no ? h`<br>${no}` : ''}</em></button>`;
    };
    return h`<div class="tt"><span></span>${w.days.map((d) => h`<div class="d${d.key === t.key ? ' today' : d.key < t.key ? ' past' : ''}">${d.name}<b>${d.date}</b>${d.mark === 'exam' ? h`<i></i>` : ''}</div>`)}
<div class="ax" style="height:${height}px">${hours.map((x) => (on && Math.abs(x * 60 - t.min) < 17 ? '' : h`<span style="top:${y(x * 60)}px">${x}</span>`))}${on ? h`<span class="n" style="top:${y(t.min).toFixed(1)}px">${t.hm}</span>` : ''}</div>${w.days.map((d) => h`<div class="co${d.key === t.key ? ' today' : ''}${d.off && !d.blocks.length ? ' off' : ''}">${d.off && !d.blocks.length ? h`<span>${d.off.name || d.off.label || '沒有課'}</span>` : d.blocks.map((b) => block(b, d))}${on && d.key === t.key ? h`<i class="nl" style="top:${y(t.min).toFixed(1)}px"></i>` : ''}</div>`)}</div>`;
  }

  const dateRow = (x, right, sub, attr) => h`<${raw(attr ? `button ${attr}` : 'div')} class="dl"><span class="db"><b>${x.md}</b><small>${x.wd}</small></span><span class="ti"><b>${x.title}</b>${sub ? h`<small>${sub}</small>` : ''}</span>${right || ''}</${raw(attr ? 'button' : 'div')}>`;

  function classes(m, s, e) {
    const c = m.classes;
    if (!c) return [title('課表'), ['sorry', sorry('cal', '課表暫時畫不出來', '下拉重新抓一次資料', again)]];
    const out = [title('課表', c.line, c.top ? c.top.hue : '#0a84ff')];
    if (c.term) out.push(['term', h`<div class="term">${Array.from({ length: c.term.total }, (_, i) => h`<i class="${i + 1 < c.term.week ? 'd' : i + 1 === c.term.week ? 'n' : ''}${c.term.exams.includes(i + 1) ? ' e' : ''}"></i>`)}</div>`]);
    if (c.top) out.push(['top', nowCard(c.top)]);
    if (c.wait) out.push(['wait', h`<div class="card wait"><div class="rg">${D.ring(c.wait.total ? c.wait.week / c.wait.total : 0, { size: 116, w: 11, id: 'wr', from: '#7cc4ff', to: '#0a84ff', track: 'rgba(255,255,255,.16)' })}<b class="num">${c.wait.days}</b></div><div><p>${c.wait.label}</p><h3>${c.wait.title}</h3><p>${c.wait.when}</p></div></div>`]);
    if (c.unset) out.push(['unset', sorry('cal', '新學期課表還沒設定', '選完課，把課號給 Claude 就會更新')]);
    const n = c.weeks.length;
    if (n) {
      const k = Math.min(s.week == null ? c.pick : s.week, n - 1);
      const w = c.weeks[k];
      out.push(['grid', h`<div class="card"><div class="wh"><div><b>${w.exam || (n > 1 ? '課表' : w.label)}</b><small>${w.range}</small></div>${n > 1 ? seg(n, k, c.weeks.map((x, i) => h`<button class="${i === k ? 'on' : ''}" data-a="week" data-n="${i}">${x.label}</button>`)) : ''}</div>${grid(w, c, e.now)}</div>`]);
    } else if (!c.wait && !c.unset) out.push(['none', sorry('leaf', '這陣子沒有課')]);
    if (c.exams.length) out.push(['exams', h`${head(c.pick ? '下週的考試' : '這週的考試')}<div class="card flat">${c.exams.map((x) => dateRow(x, h`<span class="x">${x.tentative ? '未確定' : ''}</span>`, join([x.when, x.place])))}</div>`]);
    if (c.dates.length) out.push(['dates', h`${head('重要日期')}<div class="card flat">${c.dates.map((i) => row(i, e.now))}</div>`]);
    if (c.changes.length) out.push(['changes', h`${head('課程有異動')}<div class="card flat">${c.changes.map((x) => h`<div class="it"><span class="ck">${badge('bolt', 'orange', 19)}</span><span class="tx"><span class="ti"><b>${x.text}</b><small>${x.when}</small></span></span></div>`)}</div>`]);
    return out;
  }

  // ------------------------------------------------------------ 台股

  const values = (q) => q.pts.map((p) => p[1]);

  function tile(q) {
    return h`<button class="qt ${q.dir}" data-a="stock" data-id="${q.code}"><b>${q.name}</b><span class="p">${q.price}</span><span class="c">${q.pct}${q.lim ? ` ${q.lim}` : ''}${q.chg ? h`<small>${q.chg}</small>` : ''}</span>${q.pts.length > 2 ? D.spark(values(q), { w: 180, h: 62, id: `s${q.code}`, dir: q.dir, line: 2.4 }) : h`<span style="flex:1;min-height:26px"></span>`}<div class="z">${q.at == null ? '' : h`<div class="dr"><i style="left:${pct(q.at)}"></i></div><div class="dk"><span>${q.low}</span><span>${q.high}</span></div>`}</div></button>`;
  }

  function quoteRow(q, name) {
    if (!q) return h`<div class="qr"><span><b>${name.name}</b><small>${name.code}</small></span><span></span><span class="e"><small>沒有資料</small></span></div>`;
    return h`<button class="qr ${q.dir}" data-a="stock" data-id="${q.code}"><span><b>${q.name}</b><small>${q.code}${q.lim ? `・${q.lim}` : ''}</small></span><span>${q.pts.length > 2 ? D.spark(values(q), { w: 64, h: 30, id: `r${q.code}`, dir: q.dir, line: 1.8, end: false, pad: 3 }) : ''}</span><span class="e"><b>${q.price}</b><span class="qp">${q.pct}</span></span></button>`;
  }

  // Deeper colour = bigger move; white text stays readable on the deepest one.
  const heat = (t) => { const [r, g, b] = { up: [190, 36, 30], down: [22, 118, 56], flat: [70, 70, 76] }[t.dir]; const k = 0.34 + 0.66 * clamp(t.k, 0, 1); return `rgb(${[r, g, b].map((v, i) => Math.round([30, 30, 33][i] * (1 - k) + v * k)).join(',')})`; };

  function stocks(m) {
    const s = m.stocks;
    const flow = s && s.tiles[0] && s.quotes[s.tiles[0]] ? s.quotes[s.tiles[0]].dir : 'flat';
    const out = [title('台股', s ? s.status : '', { up: '#ff453a', down: '#30d158', flat: '#5b6b85' }[flow])];
    if (!s) return [...out, ['sorry', sorry('chart', '台股暫時畫不出來', '', again)]];
    if (!s.ok || !Object.keys(s.quotes).length) out.push(['sorry', sorry('chart', '抓不到台股報價', s.error || '等一下再試一次', again)]);
    else {
      if (s.tiles.length) out.push(['tiles', h`<div class="q2">${s.tiles.map((c) => tile(s.quotes[c]))}</div>`]);
      if (s.themes.length) out.push(['themes', h`${head('題材', s.waiting ? '開盤後才有漲跌' : '顏色越深，漲跌越多')}<div class="heat">${s.themes.map((t, i) => h`<button class="${i < 2 || s.themes.length < 3 ? 'w3' : ''}" style="background:${heat(t)}" data-a="theme" data-n="${i}"><b>${t.name}</b><span><span class="num">${t.pct}</span>${t.lead ? h`<small>${t.lead}</small>` : ''}</span></button>`)}</div>`]);
      const side = (t, l) => h`<div><h4>${t}</h4>${l.map((c) => s.quotes[c]).filter(Boolean).map((q) => h`<button class="${q.dir}" data-a="stock" data-id="${q.code}"><span>${q.name}</span><span>${q.pct}</span></button>`)}</div>`;
      if (s.up.length || s.down.length) out.push(['movers', h`<div class="mv">${s.up.length ? side('漲最多', s.up) : ''}${s.down.length ? side('跌最多', s.down) : ''}</div>`]);
    }
    if (s.dates.length) out.push(['dates', h`${head('台股日程')}<div class="card flat">${s.dates.map((d) => dateRow({ ...d, title: d.title }, h`<span class="x">${d.left}</span>`, h`${d.us ? h`<span class="us">美股</span>` : ''}${d.note || (d.us ? '' : '台股')}`))}</div>`]);
    out.push(['note', h`<p class="note">紅漲綠跌。報價來自證交所基本市況報導，只供參考。</p>`]);
    return out;
  }

  // ------------------------------------------------------------ 天氣

  const hourText = (x) => h`<b>${x.day} ${x.h}:00</b><span>${Math.round(x.t)}°${x.text ? `・${x.text}` : ''}・降雨 ${x.pop}%${x.uv != null ? `・UV ${x.uv}` : ''}</span>`;

  function weather(m, s, e) {
    const w = m.weather;
    if (!w || !w.ok) return [title('天氣', w ? w.place : ''), ['sorry', sorry('cloudsun', '抓不到天氣', (w && w.error) || '等一下再試一次', again)]];
    const out = [title('天氣', join([w.place, w.stale ? `${w.updated}，還沒更新` : w.updated]))];
    const n = w.now;
    if (n) out.push(['now', h`<div class="wn"><div><div class="t">${n.temp}</div><p>${n.text || '—'}</p><small>${join([n.feels, w.span ? `${w.span.lo}–${w.span.hi}°` : null])}</small></div>${D.wx(n.icon, 128)}</div>`]);
    if (w.umbrella) out.push(['umbrella', h`<div class="card um${w.umbrella.need ? ' need' : ''}">${badge('umbrella', '', 26)}<div><b>${w.umbrella.title}</b><small>${w.umbrella.sub}</small></div></div>`]);
    if (w.hours.length > 3) {
      const pop = Math.max(...w.hours.map((x) => x.pop));
      const uv = Math.max(...w.hours.map((x) => x.uv || 0));
      const at = w.hours.find((x) => (x.uv || 0) === uv);
      out.push(['hours', h`<div class="card"><div class="rd"><b>接下來 24 小時</b><span>手指滑過看每小時</span></div><div class="plot" data-plot="hours">${D.dayChart(w.hours, Math.min(e.w, 640) - 64)}</div><div class="lg"><span><i></i>降雨機率，最高 ${pop}%</span>${uv >= 1 ? h`<span><i class="u"></i>UV 最高 ${uv}（${at.h} 點）</span>` : ''}</div></div>`]);
    }
    if (w.sunset) {
      const x = w.sunset;
      out.push(['sunset', h`<div class="card ss"><div class="r"><div><small>${x.day}的夕陽</small><div class="s">${x.score}<em>分</em></div><p>${x.label}</p><small>${join([x.reason, x.time ? `${x.time} 日落` : null])}</small></div>${x.days.length > 1 ? h`<div class="bars">${x.days.map((d, i) => h`<div class="${i ? '' : 'on'}"><b>${d.score}</b><i style="height:${Math.round(8 + d.score * 0.62)}px"></i>${d.name.replace(/^週/, '')}</div>`)}</div>` : ''}</div></div>`]);
    }
    if (w.days.length > 2) {
      const lo = Math.min(...w.days.map((d) => d.lo));
      const hi = Math.max(...w.days.map((d) => d.hi));
      const at = (v) => (hi === lo ? 0 : (v - lo) / (hi - lo));
      out.push(['days', h`<div class="card"><h4>${ic('cal', 17)}接下來幾天</h4>${w.days.map((d) => h`<div class="fd"><span>${d.name}</span>${D.wx(d.icon, 30)}<small>${d.pop >= 20 ? `${d.pop}%` : ''}</small><span class="num cool">${d.lo}°</span><span class="tr"><i style="left:${pct(at(d.lo))};right:${pct(1 - at(d.hi))}"></i></span><span class="num">${d.hi}°</span></div>`)}</div>`]);
    } else if (w.tomorrow) {
      const t = w.tomorrow;
      out.push(['days', h`<div class="card um">${D.wx(t.icon, 46)}<div><b>明天 ${t.lo == null ? '' : `${t.lo}–${t.hi}°`}</b><small>${join([t.text, t.pop == null ? null : `降雨 ${t.pop}%`, t.uv == null ? null : `UV ${t.uv}`])}</small></div></div>`]);
    }
    const a = w.air;
    const x = w.sun;
    if (a || x) {
      out.push(['pair', h`<div class="w2">${a ? h`<div class="card aq"><h4>${ic('leaf', 17)}空氣品質</h4><b>${a.aqi}</b><p>${a.label}</p><div class="g"><i style="left:${pct(clamp(a.aqi / 300, 0.03, 0.97))}"></i></div><small>${join([a.pm == null ? null : `PM2.5 ${a.pm}`, a.peak])}${a.pm != null || a.peak ? '。' : ''}模式推估，不是測站實測</small></div>` : ''}${x ? h`<div class="card"><h4>${ic('sunset', 17)}${x.next}</h4><div class="sn"><span><b data-t="${x.nextAt}">0:00</b>後${x.next}</span></div>${D.arc(x.up ? clamp((e.now - x.from) / (x.to - x.from), 0, 1) : null, 140)}<div class="sn" style="font-size:13px;margin-top:-6px"><span>${x.rise}</span><span>${x.set}</span></div></div>` : ''}</div>`]);
    }
    if (w.sunshine || w.plan) out.push(['tips', h`<div class="card" style="display:grid;gap:12px">${w.sunshine ? h`<div class="um">${badge('sunset', '', 25)}<div><small>${w.sunshine.text}</small></div></div>` : ''}${w.plan ? h`<div class="um">${badge('bell', '', 23)}<div><small>${w.plan}</small></div></div>` : ''}</div>`]);
    return out;
  }

  // ------------------------------------------------------------ 更多

  const box = (icon, color) => h`<span class="g" style="--gc:${color}">${ic(icon, 23)}</span>`;
  const RED = 'linear-gradient(#ff6b5e,#e8352b)';
  const GREEN = 'linear-gradient(#4fe07f,#1fae4c)';
  const BLUE = 'linear-gradient(#4aa5ff,#0a72e8)';
  const ORANGE = 'linear-gradient(#ffb84a,#f58400)';
  const GRAY = 'linear-gradient(#9a9aa1,#636369)';
  const VIOLET = 'linear-gradient(#a78bff,#6a45e8)';

  function more(m) {
    const n = m.notices || { due: [], fresh: 0 };
    const a = m.activities || { list: [] };
    const t = m.tools || {};
    const next = a.list.find((x) => !x.clash && !x.full && !x.no);
    const study = t.study || {};
    const g = t.game || {};
    const lines = [...(n.due || []).slice(0, 2).map((x) => [x.md, `${x.title} 截止`]), ...(n.list || []).filter((x) => x.fresh).map((x) => [null, x.title])].slice(0, 3);
    const top = Math.max(30, ...(study.week || []).map((d) => d.min));
    return [title('更多', '', '#7d7aff'), ['cards', h`<div class="mo"><button class="wide" data-a="page" data-to="notices"><span class="top">${box('mega', RED)}${n.fresh ? h`<span class="n">${n.fresh}</span>` : ''}</span><h3>公告</h3>${lines.length ? lines.map(([k, t]) => h`<span class="ln">${k ? h`<b>${k}</b>` : h`<i></i>`}<span>${t}</span></span>`) : h`<p>${n.text || '沒有新的，也沒有快截止的'}</p>`}</button>
<button data-a="page" data-to="acts">${box('people', BLUE)}<h3>活動</h3><p>${next ? `${next.md}（${next.wd}）${next.name}` : a.ok ? '這兩週沒有場次' : '暫時抓不到'}</p></button><button data-a="page" data-to="bikes">${box('bike', GREEN)}<h3>單車</h3><p>打開看即時車數</p></button>
<button class="wide" data-a="page" data-to="tools"><span class="top">${box('timer', ORANGE)}${study.on ? h`<span class="num" style="font-size:24px;font-weight:700" data-t="${study.to}">0:00</span>` : h`<span class="mini">${(study.week || []).map((d) => h`<i class="${d.today ? 'on' : ''}" style="height:${Math.round((d.min / top) * 40)}px"></i>`)}</span>`}</span><h3>工具</h3><p>${join([study.today ? `今天讀了 ${study.today} 分` : '讀書計時', '今晚吃什麼', `打王記分 Lv.${g.level || 1}`])}</p></button><button class="wide low" data-a="page" data-to="settings">${box('gear', GRAY)}<span class="ti"><h3>設定</h3><p>${m.style.name ? `今天的風格：${m.style.name}` : '風格、通知、走路時間'}</p></span>${ic('right', 20)}</button></div>`]];
  }

  function notices(m, s) {
    const n = m.notices;
    if (!n || !n.ok) return [title('公告'), ['sorry', sorry('mega', (n && n.text) || '公告暫時抓不到', '', again)]];
    const q = String(s.q || '').trim().toLowerCase();
    const hit = (x) => !q || `${x.full} ${x.from}`.toLowerCase().includes(q);
    const line = (x) => h`<button class="dl pl nt" data-a="open" data-url="${x.url || ''}"><span class="ti"><b>${x.title}</b><small>${q && x.fresh ? h`<em>新的</em>・` : ''}${join([x.from, x.date])}</small></span>${x.due ? h`<span class="x">${x.due} 截止</span>` : ''}</button>`;
    const due = n.due.filter(hit);
    const list = n.list.filter(hit);
    const hidden = n.hidden.filter(hit);
    const out = [title('公告', join([n.checked])), ['find', h`<label class="find">${ic('search', 20)}<input id="q" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" placeholder="找公告" aria-label="找公告"></label>`]];
    if (n.errors.length && !q) out.push(['errors', h`<p class="note">${n.errors.join('；')}</p>`]);
    if (due.length) out.push(['due', h`${head('快截止')}<div class="card flat">${due.map((x) => h`<button class="dl nt" data-a="open" data-url="${x.url || ''}"><span class="db${x.hot ? ' hot' : ''}"><b>${x.md}</b><small>${x.wd}</small></span><span class="ti"><b>${x.title}</b><small>${x.from}</small></span><span class="x${x.hot ? ' hot' : ''}">${x.left}</span></button>`)}</div>`]);
    // New ones have a heading of their own, so that nothing has to be said on every line.
    const fresh = q ? [] : list.filter((x) => x.fresh);
    const rest = q ? list : list.filter((x) => !x.fresh);
    if (fresh.length) out.push(['fresh', h`${head('新的', `${fresh.length} 則`)}<div class="card flat">${fresh.map(line)}</div>`]);
    if (rest.length) out.push(['list', h`${head(q ? '找到的公告' : fresh.length || due.length ? '其他' : '全部', `${rest.length} 則`)}<div class="card flat">${rest.slice(0, s.all ? 200 : 40).map(line)}${rest.length > 40 && !s.all ? h`<button class="li blue no" data-a="all"><span class="ti"><b>再看 ${rest.length - 40} 則</b></span></button>` : ''}</div>`]);
    else if (!fresh.length) out.push(['list', sorry('search', q ? '找不到這個詞' : '目前沒有公告')]);
    if (hidden.length) out.push(['hidden', h`${head('收起來的', `${hidden.length} 則`, h`<button data-a="hidden">${s.hidden || q ? '收合' : '展開'}</button>`)}${s.hidden || q ? h`<div class="card flat">${hidden.map(line)}</div>` : h`<p class="note" style="margin-top:0">碩博士班、替代役、徵才這類，不通知也不放在小工具上。</p>`}`]);
    return out;
  }

  function acts(m) {
    const a = m.activities;
    if (!a || !a.ok) return [title('活動'), ['sorry', sorry('people', '活動暫時抓不到', '', again)]];
    const out = [title('活動', 'EEARS，接下來 14 天')];
    if (a.opening) out.push(['opening', h`<button class="card um" style="width:calc(100% - 32px);background:linear-gradient(150deg,#7a4a00,#3a2300)" data-a="open" data-url="${a.url || ''}">${badge('bell', 'orange', 24)}<div><b>${a.opening.when} 開放預約</b><small>${a.opening.name}，${a.opening.slot}</small></div></button>`]);
    // One card a day, times on the left. The bar says it at a glance: green = open now, orange = not yet, grey = no.
    const slot = (x) => {
      const off = x.clash || x.full || x.no;
      const say = x.no ? '這次不去' : x.clash ? `跟「${x.clash}」衝堂` : x.opens;
      return h`<${raw(a.url ? `button data-a="open" data-url="${K.esc(a.url)}"` : 'div')} class="dl so${off ? ' off' : ''}" style="--c:${off ? '#8e8e93' : x.opens ? '#ff9f0a' : '#30d158'}"><span class="tm"><b>${x.start}</b><small>${x.end}</small></span><i></i><span class="ti"><b>${x.name}</b><small>${x.place}</small>${say ? h`<small class="s">${say}</small>` : ''}</span>${x.spots ? h`<span class="x${x.few ? ' hot' : ''}">${x.spots}</span>` : ''}</${raw(a.url ? 'button' : 'div')}>`;
    };
    for (const k of new Set(a.list.map((x) => x.key))) {
      const l = a.list.filter((x) => x.key === k);
      const date = `${l[0].md}（${l[0].wd}）`;
      out.push([`d-${k}`, h`${head(l[0].day || date, l[0].day ? date : '')}<div class="card flat">${l.map(slot)}</div>`]);
    }
    if (!a.list.length) out.push(['none', sorry('leaf', '這兩週沒有場次')]);
    out.push(['note', h`<p class="note">點一下打開預約網站。跟上課衝堂或額滿的會變淡。</p>`]);
    return out;
  }

  function bikes(m, s) {
    const b = s.bikes;
    const out = [title('單車', s.busy.bikes ? '正在抓即時車數…' : b ? b.updated : '')];
    if (!b) return [...out, ['wait', sorry('bike', s.busy.bikes ? '抓資料中' : '還沒有資料', '全台資料約 6 MB，用行動網路會慢一點')]];
    if (b.error) out.push(['error', h`<p class="note" style="margin-bottom:10px">抓不到最新的：${b.error}</p>`]);
    out.push(['list', b.list.length ? h`<div class="card flat">${b.list.map((x) => h`<div class="bi${x.stale || x.closed ? ' old' : x.bikes != null && x.bikes <= 2 ? ' low' : ''}"><div class="n">${x.bikes == null ? '—' : x.bikes}<small>可借</small></div><div><b>${x.star ? h`<u>★</u>` : ''}${x.name}</b>${x.total ? bar((x.bikes || 0) / x.total) : ''}</div><small>${x.closed ? '暫停' : x.docks == null ? '' : `可還 ${x.docks}`}${x.time ? h`<br>${x.time}` : ''}</small></div>`)}</div>` : sorry('bike', '沒有站點資料')]);
    out.push(['again', h`<div class="btns" style="margin:14px 16px 0"><button class="btn" data-a="bikes" ${s.busy.bikes ? raw('disabled') : ''}>${ic('refresh', 19)}${s.busy.bikes ? '正在抓' : '重新抓'}</button></div>`]);
    return out;
  }

  // ------------------------------------------------------------ 工具

  function foodCard(m, s) {
    const f = (m.tools || {}).food || { list: [] };
    const n = (s.foods || f.list).length;
    return h`<div class="card fo"><small>${f.meal || '今晚'}吃</small><div class="pick" data-pick>${f.pick || (n ? '還沒抽' : '清單是空的')}</div><div class="btns" style="margin-top:8px"><button class="btn" data-a="food" ${n ? '' : raw('disabled')}>${f.pick ? '再抽一次' : '抽一個'}</button><button class="btn" data-a="foods">清單（${n}）</button></div></div>`;
  }

  function tools(m, s) {
    const t = m.tools;
    if (!t) return [title('工具'), ['sorry', sorry('timer', '工具暫時畫不出來', '', again)]];
    const y = t.study;
    const g = t.game;
    const top = Math.max(60, ...y.week.map((d) => d.min));
    const k = Math.max(0, y.lengths.indexOf(s.len));
    const face = y.on ? h`<div class="num" data-t="${y.to}">0:00</div><small>${y.min} 分鐘</small>` : h`<div class="num">${y.lengths[k]}:00</div><small>今天 ${y.today} 分</small>`;
    return [title('工具', '', '#ff9f0a'),
      ['study', h`<div class="card sy"><div class="rg">${D.ring(0, { size: 216, w: 15, id: 'sr', from: '#ffc24b', to: '#ff7a00', track: 'rgba(255,159,10,.2)', live: y.on ? `${y.from},${y.to}` : null })}<div>${face}</div></div>${y.on ? '' : h`<div style="width:100%;margin-top:18px">${seg(y.lengths.length, k, y.lengths.map((n, i) => h`<button class="${i === k ? 'on' : ''}" data-a="len" data-n="${n}">${n} 分鐘</button>`))}</div>`}<div class="btns">${y.on ? h`<button class="btn" data-a="stop">${ic('stop', 18)}結束</button>` : h`<button class="btn main" data-a="study">${ic('play', 18)}開始讀書</button>`}</div></div>`],
      ['week', h`<div class="card"><div class="wt"><b>這 7 天</b><small>共 ${y.sum} 分鐘</small></div><div class="wb">${y.week.map((d) => h`<div class="${d.today ? 'on' : ''}">${d.min ? h`<b>${d.min}</b>` : ''}<i style="height:${Math.round((d.min / top) * 58)}px"></i>${d.day}</div>`)}</div></div>`],
      ['food', foodCard(m, s)],
      ['game', h`<div class="card ga"><div class="r"><span class="lv1">Lv.${g.level}</span><div class="xp">${bar(g.have / g.need)}<small>${g.have}/${g.need}</small></div><span class="fl">${D.pixel('flame', 24)}<span><b>${g.streak}</b> 天</span></span></div><div class="lo">${g.chest ? h`<div class="q">${D.pixel('chest', 44)}<small>${g.chest.left}打開</small></div>` : ''}${g.loot.map((l) => h`<div>${D.pixel(l.item, 44)}<b>${l.label}</b><small>${l.name}</small></div>`)}${!g.chest && !g.loot.length ? h`<div class="e">${D.pixel('chest', 44)}<small>還沒有寶物</small></div>` : ''}</div></div>`],
      ['note', h`<p class="note">完成事情和讀書會加經驗值，考完一科掉一件寶物。${g.best > 1 ? `最長連續 ${g.best} 天。` : ''}</p>`]];
  }

  // ------------------------------------------------------------ 設定

  const sw = (on) => h`<span class="sw${on ? ' on' : ''}"></span>`;
  const toggle = (attr, on, t, sub, icon) => h`<button class="li${icon ? '' : ' no'}" role="switch" aria-checked="${String(!!on)}" ${raw(attr)}>${icon || ''}<span class="ti"><b>${t}</b>${sub ? h`<small>${sub}</small>` : ''}</span>${sw(on)}</button>`;
  const link = (attr, t, sub) => h`<button class="li blue no" ${raw(attr)}><span class="ti"><b>${t}</b>${sub ? h`<small>${sub}</small>` : ''}</span></button>`;
  const si = (icon, color) => h`<span class="g" style="--gc:${color}">${ic(icon, 20)}</span>`;

  function settings(m, s) {
    const d = m.settings;
    const st = m.style;
    if (!d) return [title('設定'), ['sorry', sorry('gear', '設定暫時畫不出來', '', again)]];
    const flag = (k) => (k in s.sw ? s.sw[k] : d.flags[k]);
    const on = (k, v) => (k in s.sw ? s.sw[k] : v);
    const thumb = (act, say) => (x) => h`<button data-a="${act}" data-id="${x.id}" class="${x.id === (s.wear || st.id) ? 'on' : ''}" aria-label="${say}${x.name}"><span>${D.scene(x.id, `t-${x.id}`, '09:10')}</span>${x.name}</button>`;
    const min = (b) => (b.id in s.walk ? s.walk[b.id] : b.min);
    const step = (b) => h`<div class="li no"><span class="ti"><b>${b.name}</b><small>${b.code}</small></span><span class="sp"><button data-a="step" data-id="${b.id}" data-n="-1" aria-label="${b.name}少一分鐘">${ic('minus', 18)}</button><b>${min(b)} 分</b><button data-a="step" data-id="${b.id}" data-n="1" aria-label="${b.name}多一分鐘">${ic('plus', 18)}</button></span></div>`;
    const mine = d.walk.filter((b) => b.mine);
    const rest = d.walk.filter((b) => !b.mine);
    const dorm = d.dorm ? Math.max(0, d.dorm.list.findIndex((x) => x.id === (s.dorm || d.dorm.id))) : 0;
    const icons = { leave: ['walk', ORANGE], sunset: ['sunset', 'linear-gradient(#ff9a5a,#d8456f)'], close: ['chart', RED], word: ['cloudsun', BLUE], select: ['book', GREEN] };
    return [title('設定'),
      ['style', h`${head('今天的風格', s.wear ? '正在換…' : join([`${st.name || ''}${{ 考試: '（因為要考試）', 下雨: '（因為下雨）', 節日: '（因為是節日）' }[st.reason] || ''}`, '點一下就換']))}<div class="card"><div class="sg">${st.list.map(thumb('wear', '換成'))}</div></div>`],
      ['special', h`${head('特別版', '點一下看大圖')}<div class="card"><div class="sg">${st.extra.map(thumb('preview', '看'))}</div></div><div class="card flat">${toggle('data-a="sw" data-k="autoStyle"', on('autoStyle', d.auto), '風格跟著天氣或考試換', '下雨、考前和節日自動換', si('brush', VIOLET))}${toggle('data-a="sw" data-k="ticket"', on('ticket', d.ticket), '高鐵車票畫面', '開車前一天換成車票', si('tram', ORANGE))}</div>`],
      ['look', h`${head('小工具現在的樣子')}<div class="card"><div class="btns" style="margin-top:0">${[['large', '大'], ['medium', '中'], ['small', '小']].map(([id, t]) => h`<button class="btn" data-a="preview" data-id="${id}" aria-label="看${t}尺寸">${t}</button>`)}</div></div>`],
      ['notify', h`${head('通知')}<div class="card flat">${d.muted ? h`<div class="li"><span class="g" style="--gc:${RED}">${ic('warn', 20)}</span><span class="ti"><b>通知沒有打開</b><small>到 iPhone 設定 → Scriptable → 通知，打開才收得到</small></span></div>` : ''}${d.switches.map((x) => toggle(`data-a="sw" data-k="${x.key}"`, on(x.key, x.on), x.name, x.sub, si(...(icons[x.key] || ['bell', GRAY]))))}</div>`],
      ['walk', h`${head('走路時間')}<div class="card">${d.dorm ? seg(d.dorm.list.length, dorm, d.dorm.list.map((x, i) => h`<button class="${i === dorm ? 'on' : ''}" data-a="dorm" data-id="${x.id}">${x.name}</button>`)) : ''}<div style="margin:8px -16px -14px">${mine.map(step)}${s.moreWalk ? rest.map(step) : ''}${rest.length ? link('data-a="walks"', s.moreWalk ? '收合' : `其他 ${rest.length} 棟`) : ''}</div></div>`],
      ['phone', h`${head('小工具和 App')}<div class="card flat">${toggle('data-a="flag" data-k="remindersOn"', flag('remindersOn'), 'iPhone 提醒事項', '到期的會出現在「重點」，按圓圈就完成', si('tick', BLUE))}${toggle('data-a="flag" data-k="locationOn"', flag('locationOn'), '放假時天氣跟著我走', '寒暑假才用大概位置查天氣', si('loc', GREEN))}${toggle('data-a="flag" data-k="tapOpensApp"', flag('tapOpensApp'), '小工具按鈕改成打開 App', '按了沒反應時再打開', si('phone', GRAY))}${toggle('data-a="flag" data-k="classicLarge"', flag('classicLarge'), '大尺寸改回原本的版面', '不想每天換風格的時候', si('grid', GRAY))}${toggle('data-a="flag" data-k="classicApp"', flag('classicApp'), 'App 改回舊的清單', '下次打開 App 時生效', si('doc', GRAY))}</div>`],
      ['do', h`${head('資料')}<div class="card flat">${link('data-a="siri"', '用 Siri 新增考試', '說一句話就寫進行事曆')}${link('data-a="refresh"', s.busy.refresh ? '正在抓…' : '重新抓資料')}${link('data-a="update"', s.busy.update ? '正在更新…' : '立即更新主程式與設定', '平常會自己更新，不用按')}${d.done ? link('data-a="clear"', `恢復已完成的 ${d.done} 項`, '只影響小工具，不會動到 iPhone 提醒事項') : ''}</div>`],
      ['status', h`${head('大尺寸小工具')}<div class="card um">${badge(d.status.bad ? 'warn' : 'check', d.status.bad ? 'orange' : 'green', 22)}<div class="sel"><b>${d.status.title}</b><small>${d.status.sub}</small></div></div>`],
      ['version', h`<p class="note sel">NSYSU HUD ${d.version}${d.builtin ? h`<br>${d.builtin}` : ''}</p>`]];
  }

  // ------------------------------------------------------------ sheets: (model, state, env) → { title, parts }

  const kv = (rows) => h`<dl class="kv">${rows.map(([k, v]) => h`<div><dt>${k}</dt><dd class="sel">${v}</dd></div>`)}</dl>`;

  const sheet = {
    item(m, i) {
      return { title: h`${i.title}`, icon: badge(i.icon, i.tone, 21), parts: [['kv', h`<div class="card" style="padding:4px 16px">${kv(i.rows)}</div>`], ['notes', i.notes ? h`<div class="card"><p class="ntx sel">${i.notes}</p></div>` : ''], ['do', i.url || i.tick || i.fix || i.go === 'stocks' ? h`<div class="btns" style="margin-top:4px">${i.url ? h`<button class="btn${i.tick ? '' : ' main'}" data-a="open" data-url="${i.url}">${ic('arrowup', 18)}打開網頁</button>` : ''}${i.tick ? h`<button class="btn main" data-a="tick" data-id="${i.id}" data-name="${i.title}">${ic('check', 19)}標成完成</button>` : ''}${i.fix ? h`<button class="btn" data-a="fix" data-title="${i.fix.title}" data-to="${i.fix.to}">${i.fix.label}</button>` : ''}</div>` : '']] };
    },
    course(m, c) {
      return { title: h`${c.name}${c.en ? h`<small>${c.en}</small>` : ''}`, parts: [
        ['hd', h`<div class="hd" style="--c:${c.hue}"><b>${c.room || '教室沒有寫'}</b><p>${c.was ? `教室有改，原本在 ${c.was}` : c.walk ? `${c.walk.to}，${c.walk.from}走過去 ${c.walk.minutes} 分鐘` : ''}</p></div>`],
        ['kv', h`<div class="card" style="padding:4px 16px">${kv([['時間', join([c.when, c.periods])], ['老師', c.teacher], ['課號', c.id], ...c.exams.map((x) => ['考試', h`${x.title}<br><small style="color:var(--sec)">${x.when}，${x.left}</small>`])].filter((r) => r[1]))}</div>`],
        ['do', h`<div class="btns" style="margin-top:4px"><button class="btn main" data-a="add" data-course="${c.id}">${ic('plus', 20)}新增考試或作業</button></div>`]] };
    },
    stock(m, q) {
      const v = values(q);
      return { title: h`${q.name}<small>${q.code === 't00' ? '台股大盤' : q.code}</small>`, parts: [
        ['p', h`<div class="${q.dir}"><div class="num" style="font-size:44px;font-weight:700;line-height:1.1;letter-spacing:-1.200px">${q.price}</div><div class="num" style="font-size:19px;font-weight:600;color:var(--q)">${join([`${q.pct}${q.chg ? `（${q.chg}）` : ''}`, q.lim, q.src])}</div></div>`],
        ['plot', v.length > 2 ? h`<div class="rd" style="margin:12px 0 0"><b>最近 ${v.length} 個交易日</b><span>收盤價</span></div><div class="plot" data-plot="${q.code}" style="margin:0 -16px">${D.spark(v, { w: 400, h: 170, id: 'big', dir: q.dir, line: 2.6, pad: 16, dots: v.length < 22, stretch: false })}<div class="pc"><i></i></div></div>` : h`<p class="note" style="margin:14px 0 0">手機收集三天以上的收盤價之後，這裡會有走勢圖。</p>`],
        ['st', h`<div class="card" style="margin-top:14px"><div class="st" style="margin:0">${[['開盤', q.open], ['最高', q.high], ['最低', q.low], ['昨收', q.prev], ['成交量', q.vol], ['這週', q.week]].filter((x) => x[1]).map(([k, x]) => h`<div>${k}<b>${x}</b></div>`)}</div></div>`]] };
    },
    theme(m, t) {
      return { title: h`${t.name}<small>平均 ${t.pct}</small>`, parts: [['list', h`<div class="card flat">${t.stocks.map((x) => quoteRow(m.stocks.quotes[x.code], x))}</div>`]] };
    },
    eat(m, _, s) { return { title: '吃什麼', parts: [['food', foodCard(m, s)]] }; },
    foods(m, _, s) {
      const f = m.tools.food;
      const list = s.foods || f.list;
      return { title: h`吃什麼清單<small>${list.length} 家</small>`, parts: [
        ['new', h`<form data-form="food"><label class="fld">${ic('plus', 20)}<input id="f-food" type="text" maxlength="20" enterkeyhint="done" autocomplete="off" placeholder="加一家"></label></form><div style="height:12px"></div>`],
        ['list', list.length ? h`<div class="card flat">${list.map((x) => h`<div class="li no"><span class="ti"><b>${x}</b></span><button class="cl" style="color:#ff7a70;padding:8px;margin:-4px -6px" data-a="fooddel" data-id="${x}" aria-label="刪掉${x}">${ic('trash', 21)}</button></div>`)}</div>` : ''],
        ['reset', f.own || s.foods ? h`<button class="btn" style="width:100%" data-a="foodreset">換回原本的清單</button>` : '']] };
    },
    siri() {
      const one = (t) => h`<li><span>${t}</span></li>`;
      return { title: '用 Siri 新增', parts: [['steps', h`<div class="card" style="padding:5px 16px"><ol class="steps">${[h`打開「捷徑」App，按右上角 ＋，名稱取「新增考試」`, h`加入「聽寫文字」，語言選中文（台灣）`, h`加入 Scriptable 的「執行工序指令」，選 NSYSU HUD`, h`參數選「聽寫的文字」，按完成`].map(one)}</ol></div><div class="card"><p class="ntx">說「嘿 Siri，新增考試」，再說「微積分小考，下週三早上十點」。</p></div>`]] };
    },
    add(m, f) {
      const c = m.courses[f.course];
      const t = m.add;
      const hue = c ? c.hue : '#8e8e93';
      const types = ['考試', '小考', '作業', '報告'];
      const known = types.includes(f.type) ? f.type : /考/.test(f.type || '') ? '考試' : null;
      const k = types.indexOf(known);
      const other = f.key && !t.days.includes(f.key);
      const word = (key, i) => ['今天', '明天', '後天'][i] || `週${wd(key)}`;
      const held = f.course && t.held[f.course] ? t.held[f.course] : [];
      const inClass = c && f.key && c.start && new Date(`${f.key}T00:00:00Z`).getUTCDay() === c.wd;
      const g = f.draft;
      const pill = (id, label) => h`<button class="chip${f.mode === id ? ' on' : ''}" style="--c:${f.mode === id ? '#0a84ff' : '#8e8e93'}" data-a="mode" data-id="${id}">${label}</button>`;
      return { title: '新增', parts: [
        ['text', h`<label class="fld mag">${ic('spark', 22)}<input id="f-text" data-f="text" type="text" enterkeyhint="done" autocomplete="off" autocorrect="off" placeholder="直接打：微積分小考 下週三 10 點"></label>`],
        ['course', h`<h4>科目</h4><div class="chips">${t.order.map((id) => m.courses[id]).filter(Boolean).map((x) => h`<button class="chip${f.course === x.id ? ' on' : ''}${light(x.hue) ? ' lt1' : ''}" style="--c:${x.hue}" data-a="subject" data-id="${x.id}">${x.short}</button>`)}<button class="chip${f.course === 'other' ? ' on' : ''}" data-a="subject" data-id="other">其他</button></div>`],
        ['name', f.course === 'other' ? h`<label class="fld">${ic('pencil', 20)}<input id="f-name" data-f="name" type="text" enterkeyhint="done" autocomplete="off" placeholder="名稱，例如：健康檢查"></label>` : ''],
        ['type', h`<h4>類型</h4>${seg(4, k, types.map((x) => h`<button class="${x === known ? 'on' : ''}" data-a="type" data-id="${x}">${x}</button>`))}`],
        ['date', h`<h4>日期</h4><div class="strip" style="--c:${hue}">${t.days.map((key, i) => h`<button class="${key === f.key ? 'on' : /[六日]/.test(wd(key)) ? 'we' : ''}" data-a="date" data-id="${key}">${word(key, i)}${key.slice(8) === '01' || i === 0 ? h`<b class="s">${md(key)}</b>` : h`<b>${Number(key.slice(8))}</b>`}${held.includes(key) ? h`<i></i>` : ''}</button>`)}<label class="${other ? 'on' : ''}">${other ? h`${`週${wd(f.key)}`}<b class="s">${md(f.key)}</b>` : h`${ic('cal', 24)}其他`}<input type="date" data-f="key" min="${t.days[0] || ''}" aria-label="選其他日期"></label></div>`],
        ['time', h`<h4>時間</h4><div class="tms">${inClass ? pill('class', `上課時間 ${c.start}`) : ''}${pill('all', '全天')}${f.mode === 'set' ? '' : pill('set', '選時間')}</div>${f.mode === 'set' ? h`<div class="tms" style="margin-top:8px"><label class="fld">從<input type="time" id="f-time" data-f="time" aria-label="開始時間"></label><label class="fld">到<input type="time" id="f-end" data-f="end" aria-label="結束時間"></label></div>` : ''}`],
        ['place', h`<label class="fld">${ic('pin', 20)}<input id="f-place" data-f="place" type="text" enterkeyhint="done" autocomplete="off" placeholder="${inClass && known !== '作業' && c.room ? c.room : '地點，可以不填'}"></label>`],
        ['say', h`<div class="say" style="--c:${c ? c.hue : '#0a84ff'}"><i></i>${g && g.ok ? h`<div><b>${md(g.key)}（${wd(g.key)}）${g.allDay ? '全天' : `${g.time}${g.endTime && g.endTime !== g.time ? `–${g.endTime}` : ''}`}</b><small>${join([g.title, g.place])}</small></div>` : h`<span class="q">${!f.course ? '選科目，或在上面直接打' : f.course === 'other' && !f.name ? '打一個名稱' : !f.key ? '選一個日期' : '…'}</span>`}</div>`],
        ['go', h`<div class="go"><button class="btn main" style="width:100%" data-a="save" ${g && g.ok && !f.busy ? '' : raw('disabled')}>${f.busy ? '寫進去…' : '加進行事曆'}</button></div>`]] };
    },
  };

  return { panels: { main, class: classes, stocks, weather, more, notices, acts, bikes, tools, settings }, sheet, hourText, row, quoteRow };
};
