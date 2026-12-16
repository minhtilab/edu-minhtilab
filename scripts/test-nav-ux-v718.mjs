// v7.1.8 Regression Suite — URL #hash + sessionStorage + History Back/F5 Sync, renderSeq Race Guard & Topbar EN Relocation
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as geoBridge from '../src/core/geo-bridge.js';

// 1. All 7 plugins expose distinct, clean short hash slugs & required exports exist on geo-bridge.js
assert.equal(typeof geoBridge.findPluginByToken, 'function', 'Missing findPluginByToken export');
assert.equal(typeof geoBridge.persistActiveTab, 'function', 'Missing persistActiveTab export');
assert.equal(typeof geoBridge.readStoredActiveTab, 'function', 'Missing readStoredActiveTab export');
assert.equal(typeof geoBridge.syncTabHistory, 'function', 'Missing syncTabHistory export');
assert.equal(typeof geoBridge.bindTabHistoryEvents, 'function', 'Missing bindTabHistoryEvents export');

const PLUGINS = [
  { id: 'roster-hub', hash: 'lop', order: 1 },
  { id: 'daily-card', hash: 'zalo', order: 2 },
  { id: 'classroom-tv', hash: 'tv', order: 3 },
  { id: 'student-cards', hash: 'khen', order: 4 },
  { id: 'export-print', hash: 'in-a4', order: 5 },
  { id: 'extra-class', hash: 'hoc-them', order: 6 },
  { id: 'settings', hash: 'cai-dat', order: 7 },
];

const realPlugins = [];
for (const dir of fs.readdirSync('src/plugins')) {
  const mPath = path.resolve('src/plugins', dir, 'manifest.js');
  const mText = fs.readFileSync(mPath, 'utf8');
  assert.match(mText, /\bhash:\s*'[a-z0-9-]+'/, `Plugin ${dir}/manifest.js must declare a short hash slug`);
  realPlugins.push((await import(`file://${mPath}`)).default);
}
realPlugins.sort((a, b) => (a.order || 99) - (b.order || 99));
assert.equal(realPlugins.length, 7);
assert.equal(new Set(realPlugins.map((p) => p.hash)).size, 7);

// 2. Metamorphic & Alias Token Resolution (canonical id, short hash, #-prefixed, hyphen-free, and negative unknown tokens)
for (const [token, expectedId] of [
  ['#tv', 'classroom-tv'],
  ['tv', 'classroom-tv'],
  ['#classroom-tv', 'classroom-tv'],
  ['#ZALO', 'daily-card'],
  ['#daily-card', 'daily-card'],
  ['#in-a4', 'export-print'],
  ['#ina4', 'export-print'],
  ['#hoc-them', 'extra-class'],
  ['#hocthem', 'extra-class'],
  ['#cai-dat', 'settings'],
  ['#caidat', 'settings'],
  ['#lop', 'roster-hub'],
]) {
  assert.equal(geoBridge.findPluginByToken(PLUGINS, token)?.id, expectedId, `Token ${token} should resolve to ${expectedId}`);
}
assert.equal(geoBridge.findPluginByToken(PLUGINS, '#unknown-tab'), null);
assert.equal(geoBridge.findPluginByToken(PLUGINS, ''), null);

// 3. sessionStorage Persistence + History pushState / replaceState + Back/Forward popstate & F5 Reload Restoration
function makeFakeEnv(initialPath = '/', initialHash = '', attrPluginId = '') {
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  const stack = [{ state: null, url: `${initialPath}${initialHash}` }];
  let idx = 0;
  const listeners = new Map();
  const loc = {
    origin: 'https://edu.minhtilab.com',
    pathname: initialPath,
    search: '',
    hash: initialHash,
  };
  function applyUrl(urlStr) {
    const u = new URL(urlStr, loc.origin);
    loc.pathname = u.pathname;
    loc.search = u.search;
    loc.hash = u.hash;
  }
  const history = {
    get state() { return stack[idx]?.state ?? null; },
    get length() { return stack.length; },
    pushState(st, _t, url) {
      stack.splice(idx + 1);
      stack.push({ state: st, url });
      idx = stack.length - 1;
      applyUrl(url);
    },
    replaceState(st, _t, url) {
      stack[idx] = { state: st, url };
      applyUrl(url);
    },
    back() {
      if (idx > 0) {
        idx--;
        applyUrl(stack[idx].url);
        for (const fn of listeners.get('popstate') || []) fn({ state: stack[idx].state });
      }
    },
  };
  const win = {
    location: loc,
    history,
    addEventListener(ev, fn) {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    removeEventListener(ev, fn) {
      listeners.set(ev, (listeners.get(ev) || []).filter((f) => f !== fn));
    },
  };
  const root = {
    querySelector: (sel) => (sel === 'article' && attrPluginId ? { getAttribute: (a) => (a === 'data-plugin-id' ? attrPluginId : '') } : null),
  };
  return { storage, loc, history, win, root, stack };
}

{
  // Journey: Open / -> switch to Chiếu TV Lớp (#tv) -> switch to Phiếu Zalo (#zalo) -> Mobile Back -> #tv -> Mobile Back -> /
  const env = makeFakeEnv('/', '');
  let active = 'roster-hub';
  const boot = geoBridge.resolveInitialRouteBridge(env.root, PLUGINS, () => {}, { loc: env.loc, hist: env.history, storage: env.storage });
  assert.equal(boot.initialTabId, 'roster-hub');
  geoBridge.persistActiveTab(active, env.storage);
  geoBridge.syncTabHistory(PLUGINS[0], PLUGINS, { replace: true, win: env.win });
  assert.equal(env.loc.hash, '');
  assert.equal(env.stack.length, 1);

  const unbind = geoBridge.bindTabHistoryEvents(PLUGINS, () => active, (nextId) => {
    active = nextId;
    geoBridge.persistActiveTab(active, env.storage);
  }, env.win);

  // Switch to Chiếu TV Lớp
  active = 'classroom-tv';
  geoBridge.persistActiveTab(active, env.storage);
  geoBridge.syncTabHistory(PLUGINS[2], PLUGINS, { replace: false, win: env.win });
  assert.equal(env.loc.hash, '#tv');
  assert.equal(env.stack.length, 2);

  // Repeated click on same tab must NOT push duplicate history entry
  geoBridge.syncTabHistory(PLUGINS[2], PLUGINS, { replace: false, win: env.win });
  assert.equal(env.stack.length, 2);

  // Simulate F5 reload while on #tv
  const f5Boot = geoBridge.resolveInitialRouteBridge(env.root, PLUGINS, () => {}, { loc: env.loc, hist: env.history, storage: env.storage });
  assert.equal(f5Boot.initialTabId, 'classroom-tv', 'F5 on #tv must stay on classroom-tv');

  // Switch to Phiếu Zalo (#zalo), then press Mobile Back twice
  active = 'daily-card';
  geoBridge.persistActiveTab(active, env.storage);
  geoBridge.syncTabHistory(PLUGINS[1], PLUGINS, { replace: false, win: env.win });
  assert.equal(env.loc.hash, '#zalo');
  assert.equal(env.stack.length, 3);

  env.history.back();
  assert.equal(active, 'classroom-tv', '1st Back must return to classroom-tv instead of exiting site');
  assert.equal(env.storage.getItem('edu_active_tab'), 'classroom-tv');

  env.history.back();
  assert.equal(active, 'roster-hub', '2nd Back must return to roster-hub');
  assert.equal(env.loc.hash, '');
  unbind();
}

{
  // Deep SSG route /vi/tro-choi-chieu-tv-lop-dua-vit-hop-qua/ switched to roster-hub must keep #lop so F5 does not snap back
  const env = makeFakeEnv('/vi/tro-choi-chieu-tv-lop-dua-vit-hop-qua/', '', 'classroom-tv');
  const first = geoBridge.resolveInitialRouteBridge(env.root, PLUGINS, () => {}, { loc: env.loc, hist: env.history, storage: env.storage });
  assert.equal(first.initialTabId, 'classroom-tv');
  geoBridge.persistActiveTab('roster-hub', env.storage);
  geoBridge.syncTabHistory(PLUGINS[0], PLUGINS, { replace: false, win: env.win });
  assert.equal(env.loc.hash, '#lop');
  const afterF5 = geoBridge.resolveInitialRouteBridge(env.root, PLUGINS, () => {}, { loc: env.loc, hist: env.history, storage: env.storage });
  assert.equal(afterF5.initialTabId, 'roster-hub');
}

// 4. Stale Slow-4G Chunk Failure Must Not Trigger Reload for Superseded Tab + Source Guards (renderSeq & Docs EN Relocation)
{
  let reloads = 0;
  const res = await geoBridge.loadPluginViewSafely(
    { id: 'roster-hub', loadView: async () => { throw new Error('SLOW_4G_STALE'); } },
    {},
    { isStale: () => true, resetMemGuard: true, reloadFn: () => { reloads++; } }
  );
  assert.equal(res, null);
  assert.equal(reloads, 0, 'Superseded tab chunk error must never reload over newer tab');
}

const mainCode = fs.readFileSync('src/main.js', 'utf8');
assert.ok(mainCode.includes('const seq = ++renderSeq') && mainCode.includes('seq !== renderSeq'), 'src/main.js must guard renderShell() with renderSeq');
assert.equal(mainCode.includes('href="/en/"'), false, 'Topbar in src/main.js must not expose misleading raw EN button');
const settingsFaqCode = fs.readFileSync('src/plugins/07-settings/tech-faq.js', 'utf8');
assert.ok(settingsFaqCode.includes('href="/en/"') && settingsFaqCode.includes('Docs EN'), '07-settings/tech-faq.js must expose clear Docs EN link');
console.log('ALL V7.1.8 NAVIGATION, F5/BACK HISTORY SYNC, RENDERSEQ RACE GUARD & DOCS-EN UX TESTS PASSED!');
