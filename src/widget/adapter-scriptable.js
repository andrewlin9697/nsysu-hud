'use strict';
// The only place that touches Scriptable's I/O APIs (Request, FileManager, CalendarEvent,
// Notification). Node tests use src/dev/fake-adapter.js with the same shape instead.

const { isSkippedCalendar } = require('./countdown');

function createScriptableAdapter(sc) {
  const fm = sc.FileManager.local();
  const dir = fm.joinPath(fm.libraryDirectory(), 'nsysu-hud-cache');
  if (!fm.fileExists(dir)) fm.createDirectory(dir, true);
  const artDir = fm.joinPath(dir, 'art');
  const file = (key) => fm.joinPath(dir, `${key.replace(/[^a-z0-9_-]/gi, '_')}.json`);

  return {
    now: () => new Date(),

    async fetch(url, opts = {}) {
      const req = new sc.Request(url);
      req.timeoutInterval = opts.timeout || 12;
      req.headers = { Accept: 'application/json, text/plain, */*', ...(opts.headers || {}) };
      const body = await req.loadString();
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
      const calendars = (await sc.Calendar.forEvents()).filter((c) => !isSkippedCalendar(c.title));
      if (!calendars.length) return [];
      const events = await sc.CalendarEvent.between(start, end, calendars);
      return events.map((e) => ({
        title: e.title,
        start: e.startDate,
        end: e.endDate,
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
        req.timeoutInterval = opts.timeout || 12;
        const data = await req.load();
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

    // Unfinished iPhone reminders due from a month ago until the end of tomorrow.
    async reminders(from, to) {
      const list = await sc.Reminder.incompleteDueBetween(from, to);
      return list.map((r) => ({ id: r.identifier, title: r.title, due: r.dueDate, hasTime: r.dueDateIncludesTime, list: r.calendar ? r.calendar.title : null }));
    },

    // done = true ticks a reminder off, false brings it back.
    async completeReminder(id, from, to, done = true) {
      const list = done ? await sc.Reminder.incompleteDueBetween(from, to) : await sc.Reminder.completedDueBetween(from, to);
      const r = list.find((x) => x.identifier === id);
      if (!r) return false;
      r.isCompleted = done;
      r.save();
      return true;
    },

    // Rough position only (about 3 km), and only while the winter-break weather needs it.
    async location() {
      sc.Location.setAccuracyToThreeKilometers();
      const at = await sc.Location.current();
      const lat = Math.round(at.latitude * 100) / 100;
      const lng = Math.round(at.longitude * 100) / 100;
      let name = null;
      try {
        const g = (await sc.Location.reverseGeocode(lat, lng, 'zh_TW'))[0];
        name = (g && (g.locality || g.subAdministrativeArea || g.administrativeArea)) || null;
      } catch (e) {
        // the name is only a label
      }
      return { lat, lng, name };
    },

    // Replaces every pending notification whose id starts with `prefix` by the given plan.
    async replaceNotifications(prefix, plan) {
      const old = (await sc.Notification.allPending()).map((n) => n.identifier).filter((id) => String(id).startsWith(prefix));
      if (old.length) await sc.Notification.removePending(old);
      for (const n of plan) await this.scheduleNotification(n);
    },

    async pendingCount(prefix) {
      return (await sc.Notification.allPending()).filter((n) => String(n.identifier).startsWith(prefix)).length;
    },

    async scheduleNotification(n) {
      const note = new sc.Notification();
      note.identifier = n.id;
      note.title = n.title;
      note.body = n.body;
      note.threadIdentifier = 'nsysu-hud';
      if (n.url) note.openURL = n.url;
      note.setTriggerDate(n.at);
      await note.schedule();
    },

    async cancelNotification(id) {
      await sc.Notification.removePending([id]);
    },

    log(msg) {
      console.log(msg);
    },
  };
}

module.exports = { createScriptableAdapter };
