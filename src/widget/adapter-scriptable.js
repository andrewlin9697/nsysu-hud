'use strict';
// The only place that touches Scriptable's I/O APIs (Request, FileManager, CalendarEvent,
// Notification). Node tests use src/dev/fake-adapter.js with the same shape instead.

const T = require('../lib/time');
const { isSkippedCalendar } = require('./countdown');

// All-day events and reminders without a time are midnight on the phone's own clock. Abroad that is
// another moment than midnight in Taiwan, so they are moved there to stay on their day.
function sameDayInTaipei(d) {
  if (!d) return d;
  const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const key = `${d.getFullYear()}-${T.pad2(d.getMonth() + 1)}-${T.pad2(d.getDate())}`;
  return new Date(T.at(key, '00:00').getTime() + (d.getTime() - midnight.getTime()));
}

const NET_MS = 18000; // all downloads of one widget run together; iOS ends a run that takes much longer

function createScriptableAdapter(sc) {
  const inWidget = !!(sc.config && sc.config.runsInWidget);
  // These answer in well under a second, but in the app the first one waits for a permission question.
  const CALL_MS = inWidget ? 4000 : 120000;
  const startedAt = Date.now();
  // Seconds a download may take: what was asked for, or what is left of this run.
  const allowed = (seconds) => {
    if (!inWidget) return seconds;
    const left = Math.floor((startedAt + NET_MS - Date.now()) / 1000);
    if (left < 1) throw new Error('這次更新的時間用完了');
    return Math.min(seconds, left);
  };
  const fm = sc.FileManager.local();
  const dir = fm.joinPath(fm.libraryDirectory(), 'nsysu-hud-cache');
  if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
  const artDir = fm.joinPath(dir, 'art');
  // Gives up after `ms`: an awaited system call that never answers would hold everything up until iOS
  // ends the run, and the widget stays blank.
  const within = (promise, ms, what) => (!sc.Timer ? promise : new Promise((resolve, reject) => {
    const timer = sc.Timer.schedule(ms, false, () => reject(new Error(`${what}太久沒有回應`)));
    const done = (fn) => (v) => { timer.invalidate(); fn(v); };
    Promise.resolve(promise).then(done(resolve), done(reject));
  }));
  // Waits for something that may as well finish later: → its value, or null when `ms` are over.
  const atMost = (promise, ms) => within(promise, ms, '').catch(() => null);
  const file = (key) => fm.joinPath(dir, `${key.replace(/[^a-z0-9_-]/gi, '_')}.json`);

  return {
    now: () => new Date(),
    atMost,

    async fetch(url, opts = {}) {
      const req = new sc.Request(url);
      req.timeoutInterval = allowed(opts.timeout || 12);
      req.headers = { Accept: 'application/json, text/plain, */*', ...(opts.headers || {}) };
      const body = await within(req.loadString(), (req.timeoutInterval + 1) * 1000, '網站'); // a slow trickle never trips timeoutInterval
      return { status: req.response ? req.response.statusCode : 200, body };
    },

    readCache(key) {
      const p = file(key);
      if (!fm.fileExists(p)) return null;
      try {
        return JSON.parse(fm.readString(p));
      } catch (e) {
        return null;
      }
    },

    writeCache(key, value) {
      try {
        fm.writeString(file(key), JSON.stringify(value));
      } catch (e) {
        console.log(`快取寫入失敗：${e}`);
      }
    },

    async calendarEvents(start, end) {
      const calendars = (await within(sc.Calendar.forEvents(), CALL_MS, '行事曆')).filter((c) => !isSkippedCalendar(c.title));
      if (!calendars.length) return [];
      const events = await within(sc.CalendarEvent.between(start, end, calendars), CALL_MS, '行事曆');
      return events.map((e) => ({
        title: e.title,
        start: e.isAllDay ? sameDayInTaipei(e.startDate) : e.startDate,
        end: e.isAllDay ? sameDayInTaipei(e.endDate) : e.endDate,
        allDay: e.isAllDay,
        location: e.location || null,
        notes: e.notes || null,
        calendar: e.calendar ? e.calendar.title : null,
      }));
    },

    // Background pictures: kept on disk after the first download (raw bytes, not re-encoded).
    async image(name, url, opts = {}) {
      const p = fm.joinPath(artDir, name);
      if (!fm.fileExists(p)) {
        if (opts.cachedOnly) return null;
        const req = new sc.Request(url);
        req.timeoutInterval = allowed(opts.timeout || 12);
        const data = await within(req.load(), (req.timeoutInterval + 1) * 1000, '圖片');
        if (!req.response || req.response.statusCode !== 200) throw new Error(`HTTP ${req.response ? req.response.statusCode : '?'}`);
        if (!fm.fileExists(artDir)) fm.createDirectory(artDir, true);
        fm.write(p, data);
      }
      try {
        const img = fm.readImage(p);
        if (img) return img;
      } catch (e) {
        // fall through: a broken file is removed and downloaded again next time
      }
      fm.remove(p);
      return null;
    },

    // A picture that is already on the phone, as a data URI for the in-app page.
    pictureUri(name) {
      const p = fm.joinPath(artDir, name);
      if (!sc.Data || !fm.fileExists(p)) return null;
      const data = sc.Data.fromFile(p);
      return data ? `data:image/${/png$/.test(name) ? 'png' : 'jpeg'};base64,${data.toBase64String()}` : null;
    },

    // Writes one event into the iPhone's default calendar (synced with Google like the rest of it).
    async addCalendarEvent(e) {
      const ev = new sc.CalendarEvent();
      ev.title = e.title;
      ev.startDate = e.start;
      ev.endDate = e.end;
      ev.isAllDay = !!e.allDay;
      if (e.location) ev.location = e.location;
      ev.calendar = await sc.Calendar.defaultForEvents();
      ev.save();
      return ev.calendar ? ev.calendar.title : null;
    },

    // Unfinished iPhone reminders due from a month ago until the end of tomorrow.
    async reminders(from, to) {
      const list = await within(sc.Reminder.incompleteDueBetween(from, to), CALL_MS, '提醒事項');
      return list.map((r) => ({ id: r.identifier, title: r.title, due: r.dueDateIncludesTime ? r.dueDate : sameDayInTaipei(r.dueDate), hasTime: r.dueDateIncludesTime, list: r.calendar ? r.calendar.title : null }));
    },

    // done = true ticks a reminder off, false brings it back.
    async completeReminder(id, from, to, done = true) {
      const list = await within(done ? sc.Reminder.incompleteDueBetween(from, to) : sc.Reminder.completedDueBetween(from, to), CALL_MS, '提醒事項');
      const r = list.find((x) => x.identifier === id);
      if (!r) return false;
      r.isCompleted = done;
      r.save();
      return true;
    },

    // Rough position only (about 3 km), and only while the winter-break weather needs it.
    async location(opts = {}) {
      sc.Location.setAccuracyToThreeKilometers();
      const at = await within(sc.Location.current(), opts.timeout || 6000, '位置');
      const lat = Math.round(at.latitude * 100) / 100;
      const lng = Math.round(at.longitude * 100) / 100;
      let name = null;
      try {
        const g = (await within(sc.Location.reverseGeocode(lat, lng, 'zh_TW'), 4000, '地名'))[0];
        name = (g && (g.locality || g.subAdministrativeArea || g.administrativeArea)) || null;
      } catch (e) {
        // the name is only a label
      }
      return { lat, lng, name };
    },

    async pendingIds(prefix) {
      return (await within(sc.Notification.allPending(), CALL_MS, '通知')).map((n) => String(n.identifier)).filter((id) => id.startsWith(prefix));
    },

    async cancelNotifications(ids) {
      await within(sc.Notification.removePending(ids), CALL_MS, '通知');
    },

    // iOS asks for permission when the first notification is scheduled, and only inside the app.
    async askNotifications() {
      const note = new sc.Notification();
      note.identifier = 'nsysu-hud-permission';
      note.title = 'NSYSU HUD';
      note.body = '提醒已經準備好';
      note.setTriggerDate(new Date(Date.now() + 30 * T.DAY_MS));
      await note.schedule();
      await sc.Notification.removePending([note.identifier]);
    },

    async scheduleNotification(n) {
      const note = new sc.Notification();
      note.identifier = n.id;
      note.title = n.title;
      note.body = n.body;
      note.threadIdentifier = 'nsysu-hud';
      if (n.url) note.openURL = n.url;
      if (n.sound) note.sound = n.sound; // silent without it: a phone in a pocket wouldn't even buzz
      note.setTriggerDate(n.at);
      await within(note.schedule(), CALL_MS, '通知');
    },

    async cancelNotification(id) {
      await within(sc.Notification.removePending([id]), CALL_MS, '通知');
    },

    log(msg) {
      console.log(msg);
    },
  };
}

module.exports = { createScriptableAdapter };
