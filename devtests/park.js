// Dual-copy localStorage park/check/restore — generic, no app references.
// Load in the live page via page_eval {path:"..."}, then park() before risky
// work, dump the map to scratch/p0/parks/, and restore() + page_refresh after.
if (!window.__park) {
  window.__park = (function () {
    const KEY = "__test_backup_v10";
    const KEY2 = "__test_backup_v10b"; // second copy: concurrent-tab writes can dirty one restore
    const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0"); };
    const snap = () => { const m = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); m[k] = localStorage.getItem(k); } return m; };
    const canon = (m) => Object.keys(m).sort().map(k => k + "=" + m[k]).join("\n");
    const keysOf = (m) => Object.keys(m).sort();

    function park() {
      if (localStorage.getItem(KEY) !== null || localStorage.getItem(KEY2) !== null) return { staleBackup: true, keys: [KEY, KEY2].filter(k => localStorage.getItem(k) !== null) };
      const m = snap();
      const json = JSON.stringify(m);
      localStorage.setItem(KEY, json);
      localStorage.setItem(KEY2, json);
      const back = JSON.parse(localStorage.getItem(KEY));
      const okReadBack = keysOf(m).length === keysOf(back).length && keysOf(m).every(k => back[k] === m[k]);
      const hash = fnv(canon(m));
      const userKeys = keysOf(m).filter(k => k !== KEY && k !== KEY2);
      window.__parked = { hash, count: userKeys.length, keys: userKeys };
      return { count: window.__parked.count, okReadBack, hash, keys: window.__parked.keys };
    }

    function restoreFrom(k) {
      const m = JSON.parse(localStorage.getItem(k));
      for (const k2 of keysOf(snap())) localStorage.removeItem(k2);
      for (const k2 of keysOf(m)) localStorage.setItem(k2, m[k2]);
      localStorage.removeItem(KEY);
      const now = snap();
      const hash = fnv(canon(now));
      const keys = keysOf(now);
      return { hash, byteIdentical: hash === window.__parked.hash, keys, parkKeyGone: localStorage.getItem(KEY) === null, strays: keys.filter(k => k.startsWith("__")) };
    }

    function check() {
      const now = snap();
      delete now[KEY];
      delete now[KEY2];
      const hash = fnv(canon(now));
      const keys = keysOf(now);
      return { hash, matchesParked: hash === window.__parked.hash, keys, added: keys.filter(k => !window.__parked.keys.includes(k)), removed: window.__parked.keys.filter(k => !keys.includes(k)) };
    }

    function restore() {
      const r = restoreFrom(KEY);
      localStorage.removeItem(KEY2);
      return r;
    }

    return { park, check, restore, restoreRetry: () => restoreFrom(KEY2), fnv, PARK_KEY: KEY, PARK_KEY2: KEY2 };
  })();
}
window.__parkReady = true;
