'use strict';
// Placeholder until the new in-app dashboard is finished: main.js falls back to the native list.
module.exports = { createWebApp: () => { const loaded = Promise.reject(new Error('還沒做好')); loaded.catch(() => {}); return { loaded, present: async () => {}, render() {} }; } };
