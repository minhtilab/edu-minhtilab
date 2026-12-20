// Minimal in-memory IndexedDB (FIFO async requests, tx.oncomplete after drain) for behavioural photo-GC tests. Test-only.
export function installFakePhotoIdb(handles = null) {
  const hadWindow = 'window' in globalThis, prevWindow = globalThis.window;
  const dbs = new Map();
  const later = (fn) => setTimeout(fn, 0);
  const indexedDB = {
    open(name) {
      const req = {};
      later(() => {
        let data = dbs.get(name);
        const isNew = !data;
        if (!data) { data = new Map(); dbs.set(name, data); }
        const h = {
          name,
          closed: false,
          onversionchange: null,
          objectStoreNames: { contains: (n) => data.has(n) },
          createObjectStore: (n) => data.set(n, new Map()),
          close() { this.closed = true; },
          transaction(storeName) {
            const store = data.get(storeName), tx = {};
            let pending = 0;
            const settle = () => later(() => { if (pending === 0 && !tx.done) { tx.done = true; tx.oncomplete?.(); } });
            const mk = (fn) => { const r = {}; pending++; later(() => { r.result = fn(); r.onsuccess?.(); pending--; settle(); }); return r; };
            tx.objectStore = () => ({
              get: (k) => mk(() => store.get(k)),
              put: (v, k) => mk(() => { store.set(k, structuredClone(v)); }),
              delete: (k) => mk(() => { store.delete(k); }),
              getAllKeys: () => mk(() => [...store.keys()]),
              count: () => mk(() => store.size),
            });
            settle();
            return tx;
          },
        };
        if (Array.isArray(handles)) handles.push(h);
        req.result = h;
        if (isNew) req.onupgradeneeded?.();
        req.onsuccess?.();
      });
      return req;
    },
  };
  globalThis.window = { indexedDB };
  return () => { if (hadWindow) globalThis.window = prevWindow; else delete globalThis.window; };
}
