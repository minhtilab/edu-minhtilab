// Kawaii Chibi Multi-Theme Registry & Loop-Proof 4-Atlas Loader v7.5.0 (Includes Red-Scarf Pioneers & Pointing Teacher Atlas)
export const CHIBI_THEMES = {
  red_scarf: {
    id: 'red_scarf', col: 0, label: '🧣 Khăn Quàng Đỏ',
    skyTop: '#bde4ff', skyMid: '#eef8ff', cardBg: '#f6fce9',
    signFill: '#0b286d', bookFill: '#2494eb',
    ribbonBg: '#ffe5ee', ribbonBd: '#f48fb1', ribbonSt: '#ec407a',
    meadowBack: '#8ed854', meadowFront: '#6cc234',
    rows: [
      { bgTop: '#fff0f6', bgBot: '#ffddea', border: '#ffffff', stitch: '#e879a8', flower: '#f45b9a', ring: '#c93b76' },
      { bgTop: '#f0fde6', bgBot: '#dcf9c8', border: '#ffffff', stitch: '#65c447', flower: '#70c11c', ring: '#2e8b36' },
      { bgTop: '#fff9e2', bgBot: '#ffefba', border: '#ffffff', stitch: '#f0a83a', flower: '#ffb703', ring: '#c56e20' },
      { bgTop: '#f3edff', bgBot: '#e4d8ff', border: '#ffffff', stitch: '#9a7be8', flower: '#b066f8', ring: '#6540a8' },
    ],
  },
  pink_aodai: {
    id: 'pink_aodai', col: 0, label: '🌸 Cô Giáo Hồng',
    skyTop: '#b9e2ff', skyMid: '#eaf7ff', cardBg: '#fffdf7',
    signFill: '#ec2677', bookFill: '#2494eb',
    ribbonBg: '#ffe5ee', ribbonBd: '#f48fb1', ribbonSt: '#ec407a',
    meadowBack: '#9be268', meadowFront: '#7dd147',
    rows: [
      { bgTop: '#fffad4', bgBot: '#fff0a6', border: '#e5bd53', stitch: '#d29d2b', flower: '#ffb703', ring: '#d97706' },
      { bgTop: '#ecf7ff', bgBot: '#d6ecff', border: '#87c4f9', stitch: '#529ee8', flower: '#f45b9a', ring: '#db2777' },
      { bgTop: '#f2fde7', bgBot: '#dff9c8', border: '#a6db77', stitch: '#75b83e', flower: '#70c11c', ring: '#4d7c0f' },
      { bgTop: '#faeeff', bgBot: '#efdafe', border: '#d2a6f7', stitch: '#af73e6', flower: '#b066f8', ring: '#7e22ce' },
    ],
  },
  sunflower_aodai: {
    id: 'sunflower_aodai', col: 1, label: '🌻 Hướng Dương',
    skyTop: '#ffe7a3', skyMid: '#fff7dc', cardBg: '#fffdf7',
    signFill: '#d97706', bookFill: '#f97316',
    ribbonBg: '#fff1d6', ribbonBd: '#f59e0b', ribbonSt: '#d97706',
    meadowBack: '#a5df64', meadowFront: '#84cc39',
    rows: [
      { bgTop: '#fff9c7', bgBot: '#ffec96', border: '#e5b842', stitch: '#cc951e', flower: '#ffb703', ring: '#d97706' },
      { bgTop: '#fff2e8', bgBot: '#ffe0cc', border: '#f5ad87', stitch: '#e07f52', flower: '#fb7185', ring: '#e11d48' },
      { bgTop: '#f1fce4', bgBot: '#dff7c6', border: '#a3d977', stitch: '#73b342', flower: '#65a30d', ring: '#3f6212' },
      { bgTop: '#e9f9fb', bgBot: '#d0f0f5', border: '#7dd3df', stitch: '#45b1c2', flower: '#0ea5e9', ring: '#0369a1' },
    ],
  },
  bear_bunny: {
    id: 'bear_bunny', col: 2, label: '🐰 Gấu & Thỏ',
    skyTop: '#ffd9e8', skyMid: '#fff0f6', cardBg: '#fffdfd',
    signFill: '#e11d48', bookFill: '#14b8a6',
    ribbonBg: '#ffe4ef', ribbonBd: '#f472b6', ribbonSt: '#db2777',
    meadowBack: '#a2e59b', meadowFront: '#7ad372',
    rows: [
      { bgTop: '#ffeef4', bgBot: '#ffdbe7', border: '#f4a3c0', stitch: '#e07099', flower: '#f45b9a', ring: '#db2777' },
      { bgTop: '#fffad2', bgBot: '#ffefa3', border: '#e6bf55', stitch: '#cf9e28', flower: '#ffb703', ring: '#d97706' },
      { bgTop: '#ecf7ff', bgBot: '#d7edff', border: '#89c4f8', stitch: '#559fe6', flower: '#38bdf8', ring: '#0284c7' },
      { bgTop: '#f7eeff', bgBot: '#ead9ff', border: '#cfa5f7', stitch: '#ab74e3', flower: '#b066f8', ring: '#7e22ce' },
    ],
  },
  astro_star: {
    id: 'astro_star', col: 3, label: '🚀 Phi Hành Gia',
    skyTop: '#c4dcff', skyMid: '#ebf3ff', cardBg: '#fbfdff',
    signFill: '#2563eb', bookFill: '#6366f1',
    ribbonBg: '#e4f1ff', ribbonBd: '#60a5fa', ribbonSt: '#2563eb',
    meadowBack: '#8de0b9', meadowFront: '#64cc9c',
    rows: [
      { bgTop: '#fff9cc', bgBot: '#ffefa6', border: '#e5be54', stitch: '#cf9c28', flower: '#ffb703', ring: '#d97706' },
      { bgTop: '#e8f4ff', bgBot: '#d1e8ff', border: '#80bdf7', stitch: '#4b97e3', flower: '#3b82f6', ring: '#1d4ed8' },
      { bgTop: '#eafcf3', bgBot: '#d1f7e3', border: '#7fd9ad', stitch: '#4bb884', flower: '#10b981', ring: '#047857' },
      { bgTop: '#f4edff', bgBot: '#e4d6ff', border: '#bfa0f7', stitch: '#966de3', flower: '#8b5cf6', ring: '#6d28d9' },
    ],
  },
};

export const CHIBI_THEME_LIST = Object.values(CHIBI_THEMES);

export function getChibiTheme(themeId) {
  return Object.hasOwn(CHIBI_THEMES, themeId) ? CHIBI_THEMES[themeId] : CHIBI_THEMES.pink_aodai;
}

export const STICKER_ATLAS_MAP = {
  math: [0, 0], reading: [1, 0], viet: [2, 0], writing: [2, 0], notebook_heart: [2, 0],
  exam: [3, 0], star: [4, 0], food: [0, 1], milk: [1, 1], medicine: [2, 1], sleep: [3, 1], backpack: [4, 1],
};

export const WEEKEND_ATLAS_MAP = {
  girl_wink: [0, 0], boy_thumb: [1, 0], girl_read_blue: [2, 0], books_3stack: [3, 0],
  math_blue: [0, 1], viet_book: [1, 1], clipboard: [2, 1], prep_book: [3, 1],
};

let cachedThemesImg = null, cachedStickersImg = null, cachedWeekendImg = null, cachedPioneersImg = null;
let loadPromise = null, attemptedAll = false;
const canvasJobs = new WeakMap(), activeRerenders = new WeakSet();

function resolveAssetUrl(key, fallbackPath) {
  if (typeof window !== 'undefined' && window.__CHIBI_INLINE_ASSETS?.[key]) return window.__CHIBI_INLINE_ASSETS[key];
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  return `${base.replace(/\/$/, '')}${fallbackPath}`;
}

function loadOneBrowserImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') img.decode().catch(() => {}).finally(() => resolve(img));
      else resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function ensureChibiImagesLoaded() {
  if (globalThis.__CHIBI_NODE_IMAGES) {
    cachedThemesImg = globalThis.__CHIBI_NODE_IMAGES.themesImg || null;
    cachedStickersImg = globalThis.__CHIBI_NODE_IMAGES.stickersImg || null;
    cachedWeekendImg = globalThis.__CHIBI_NODE_IMAGES.weekendImg || null;
    cachedPioneersImg = globalThis.__CHIBI_NODE_IMAGES.pioneersImg || null;
    return Promise.resolve({ themesImg: cachedThemesImg, stickersImg: cachedStickersImg, weekendImg: cachedWeekendImg, pioneersImg: cachedPioneersImg, newlyLoaded: false, ready: true });
  }
  if (typeof Image === 'undefined') return Promise.resolve({ themesImg: null, stickersImg: null, weekendImg: null, pioneersImg: null, newlyLoaded: false, ready: true });
  if (cachedThemesImg && cachedStickersImg && cachedWeekendImg && cachedPioneersImg) {
    return Promise.resolve({ themesImg: cachedThemesImg, stickersImg: cachedStickersImg, weekendImg: cachedWeekendImg, pioneersImg: cachedPioneersImg, newlyLoaded: false, ready: true });
  }
  if (!loadPromise) {
    const hadT = Boolean(cachedThemesImg), hadS = Boolean(cachedStickersImg), hadW = Boolean(cachedWeekendImg), hadP = Boolean(cachedPioneersImg);
    loadPromise = Promise.all([
      cachedThemesImg ? Promise.resolve(cachedThemesImg) : loadOneBrowserImage(resolveAssetUrl('themes', '/chibi/themes-hd.webp')),
      cachedStickersImg ? Promise.resolve(cachedStickersImg) : loadOneBrowserImage(resolveAssetUrl('stickers', '/chibi/stickers-hd.webp')),
      cachedWeekendImg ? Promise.resolve(cachedWeekendImg) : loadOneBrowserImage(resolveAssetUrl('weekend', '/chibi/weekend-hd.webp')),
      cachedPioneersImg ? Promise.resolve(cachedPioneersImg) : loadOneBrowserImage(resolveAssetUrl('pioneers', '/chibi/pioneers-hd.webp')),
    ]).then(([tImg, sImg, wImg, pImg]) => {
      if (tImg) cachedThemesImg = tImg;
      if (sImg) cachedStickersImg = sImg;
      if (wImg) cachedWeekendImg = wImg;
      if (pImg) cachedPioneersImg = pImg;
      attemptedAll = true;
      loadPromise = null;
      const newlyLoaded = (!hadT && Boolean(tImg)) || (!hadS && Boolean(sImg)) || (!hadW && Boolean(wImg)) || (!hadP && Boolean(pImg));
      const ready = Boolean(cachedThemesImg && cachedStickersImg && cachedWeekendImg && cachedPioneersImg);
      return { themesImg: cachedThemesImg, stickersImg: cachedStickersImg, weekendImg: cachedWeekendImg, pioneersImg: cachedPioneersImg, newlyLoaded, ready };
    });
  }
  return loadPromise;
}

export function getChibiSheetsSync() {
  if (globalThis.__CHIBI_NODE_IMAGES) {
    return {
      themesImg: globalThis.__CHIBI_NODE_IMAGES.themesImg || null,
      stickersImg: globalThis.__CHIBI_NODE_IMAGES.stickersImg || null,
      weekendImg: globalThis.__CHIBI_NODE_IMAGES.weekendImg || null,
      pioneersImg: globalThis.__CHIBI_NODE_IMAGES.pioneersImg || null,
      ready: true,
    };
  }
  const ready = Boolean(cachedThemesImg && cachedStickersImg && cachedWeekendImg && cachedPioneersImg) || typeof Image === 'undefined';
  return { themesImg: cachedThemesImg, stickersImg: cachedStickersImg, weekendImg: cachedWeekendImg, pioneersImg: cachedPioneersImg, ready };
}

export function cancelCanvasChibiJob(canvas) {
  if (!canvas) return;
  const prev = canvasJobs.get(canvas);
  canvasJobs.set(canvas, { jobId: (prev?.jobId || 0) + 1, readyPromise: Promise.resolve() });
}

export function registerCanvasChibiJob(canvas, rerenderFn) {
  if (!canvas || typeof Image === 'undefined' || globalThis.__CHIBI_NODE_IMAGES || activeRerenders.has(canvas)) return getChibiSheetsSync();
  const cur = getChibiSheetsSync();
  const prev = canvasJobs.get(canvas) || { jobId: 0, readyPromise: Promise.resolve() };
  const jobId = prev.jobId + 1;
  if (cur.ready || (attemptedAll && !loadPromise)) {
    canvasJobs.set(canvas, { jobId, readyPromise: Promise.resolve() });
    return cur;
  }
  const readyPromise = ensureChibiImagesLoaded().then(({ newlyLoaded }) => {
    if (!newlyLoaded || canvasJobs.get(canvas)?.jobId !== jobId) return;
    activeRerenders.add(canvas);
    try { rerenderFn(); } finally { activeRerenders.delete(canvas); }
  });
  canvasJobs.set(canvas, { jobId, readyPromise });
  return cur;
}

export function waitForCanvasChibiReady(canvas) {
  const job = canvas ? canvasJobs.get(canvas) : null;
  return job?.readyPromise ? job.readyPromise : Promise.resolve();
}
