// Build-Time SSG + 8-Gate GEO/WebMCP Engine v7.1.2 for https://edu.minhtilab.com (Unbroken h1->h2->h3 Hierarchy)
import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const PLUGINS_DIR = path.resolve('src/plugins');
const SITE_ORIGIN = (process.env.SITE_ORIGIN || 'https://edu.minhtilab.com').replace(/\/+$/, '');
const RAW_BASE = process.env.BASE_PATH || '/';
const BASE_PATH = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;
const INDEXNOW_KEY = (process.env.INDEXNOW_KEY || '').trim();
const TODAY = new Date().toISOString().slice(0, 10);

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fullUrl = (rel = '') => `${SITE_ORIGIN}${BASE_PATH}${String(rel).replace(/^\/+/, '')}`;

function writeOut(rel, content) {
  const dest = path.join(DIST_DIR, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content, 'utf8');
}

function buildJsonLd({ url, lang, title, desc, faqs = [], features = [] }) {
  const graph = [
    {
      '@type': 'Organization',
      '@id': 'https://minhtilab.com/#organization',
      name: 'MinhTiLab',
      url: 'https://minhtilab.com/',
      email: 'minhtilab@gmail.com',
      sameAs: ['https://github.com/minhtilab', 'https://minhtilab.com/', 'https://docs.minhtilab.com/', 'https://robot.minhtilab.com/'],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: 'Sổ Chủ Nhiệm 1-Chạm — MinhTiLab Edu',
      publisher: { '@id': 'https://minhtilab.com/#organization' },
      inLanguage: ['vi', 'en'],
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${url}#software`,
      name: title,
      url,
      inLanguage: lang,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All (100% Client-Side Browser IndexedDB & PWA)',
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      publisher: { '@id': 'https://minhtilab.com/#organization' },
      description: desc,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      ...(features.length ? { featureList: features } : {}),
    },
  ];
  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

function injectPage({ baseHtml, lang, title, desc, canonical, enUrl, viUrl, xDef, jsonLd, bodyHtml }) {
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="en" href="${esc(enUrl)}" />`,
    `<link rel="alternate" hreflang="vi" href="${esc(viUrl)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${esc(xDef)}" />`,
    `<link rel="alternate" type="text/markdown" href="${esc(BASE_PATH)}llms.txt" title="LLM Context" />`,
    `<link rel="api-catalog" href="${esc(BASE_PATH)}.well-known/ai-catalog.json" type="application/json" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="MinhTiLab Edu" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');

  let out = baseHtml.replace(/<html[^>]*>/i, `<html lang="${esc(lang)}" data-theme="light">`);
  out = out.replace(/<title>[\s\S]*?<\/title>/i, '');
  out = out.replace(/<meta\s+name="description"[\s\S]*?\/>/i, '');
  out = out.replace('</head>', `    ${head}\n  </head>`);
  out = out.replace('<div id="edu-app"></div>', `<div id="edu-app">${bodyHtml}</div>`);
  return out;
}

const baseHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
const plugins = [];
for (const d of fs.readdirSync(PLUGINS_DIR, { withFileTypes: true }).filter((x) => x.isDirectory())) {
  const m = (await import(`file://${path.join(PLUGINS_DIR, d.name, 'manifest.js')}`)).default;
  const seo = (await import(`file://${path.join(PLUGINS_DIR, d.name, 'seo.js')}`)).default;
  plugins.push({ ...m, seo });
}
plugins.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

const sitemapEntries = [];
for (const v of [
  { file: 'index.html', lang: 'vi', url: fullUrl('') },
  { file: 'vi/index.html', lang: 'vi', url: fullUrl('vi/') },
  { file: 'en/index.html', lang: 'en', url: fullUrl('en/') },
]) {
  const isVi = v.lang === 'vi';
  const title = isVi
    ? 'Sổ Chủ Nhiệm 1-Chạm — Điểm Danh, Gọi Tên, Thiệp Khen & Nhận Xét Thông Tư 27 | MinhTiLab Edu'
    : 'MinhTiLab Edu — Local-First Homeroom Hub, Praise Cards & TT27 Reports';
  const desc = isVi
    ? 'Sổ chủ nhiệm số bảo mật tại máy cho giáo viên Mầm non & Tiểu học: điểm danh, tích sao, gọi tên ngẫu nhiên, chia tổ, phiếu dặn dò Zalo, thiệp khen & nhận xét Thông tư 27, cân đo WHO (kèm mục Lớp Học Thêm tách biệt).'
    : 'Zero-upload local-first homeroom PWA for preschool and primary teachers: attendance, praise stars, random student caller, parent notices, private TT27 report cards, WHO growth tracking, and an isolated extra-class tab.';
  const rows = plugins
    .map((p) => `<tr><td><a href="${esc(fullUrl(`${v.lang}/${p.seo.slugs[v.lang]}/`))}"><strong>${esc(p.title[v.lang])}</strong></a></td><td>${esc(p.badge)}</td><td>${esc(p.subtitle[v.lang])}</td></tr>`)
    .join('');
  const h2Mod = isVi ? 'Các phân hệ chủ nhiệm tại máy' : 'Local-First Classroom Modules';
  const bodyHtml = `<main class="edu-main"><article class="zaui-card"><h1>${esc(title)}</h1><p>${esc(desc)}</p><h2>${h2Mod}</h2><div class="edu-table-scroll"><table class="edu-data-table"><thead><tr><th>Module</th><th>Guarantee</th><th>Workflow</th></tr></thead><tbody>${rows}</tbody></table></div></article></main>`;
  writeOut(
    v.file,
    injectPage({
      baseHtml, lang: v.lang, title, desc, canonical: v.url,
      enUrl: fullUrl('en/'), viUrl: fullUrl('vi/'), xDef: fullUrl(''),
      jsonLd: buildJsonLd({ url: v.url, lang: v.lang, title, desc, features: plugins.map((p) => p.title[v.lang]) }),
      bodyHtml,
    })
  );
  sitemapEntries.push({ loc: v.url, en: fullUrl('en/'), vi: fullUrl('vi/'), xDef: fullUrl('') });
}

for (const p of plugins) {
  const enUrl = fullUrl(`en/${p.seo.slugs.en}/`);
  const viUrl = fullUrl(`vi/${p.seo.slugs.vi}/`);
  for (const lang of ['vi', 'en']) {
    const S = p.seo[lang], isVi = lang === 'vi', url = isVi ? viUrl : enUrl;
    const specRows = S.specs.map(([k, val]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(val)}</td></tr>`).join('');
    const faqHtml = S.faqs.map(([q, a]) => `<section><h3>${esc(q)}</h3><p>${esc(a)}</p></section>`).join('');
    const h2Spec = isVi ? 'Thông số & Cam kết bảo mật' : 'Specifications & Privacy Guarantees';
    const h2Faq = isVi ? 'Câu hỏi thường gặp' : 'Frequently Asked Questions';
    const bodyHtml = `<main class="edu-main"><article class="zaui-card" data-plugin-id="${esc(p.id)}" data-webmcp-tool="${esc(p.seo.mcpTool.name)}"><h1>${esc(S.h1)}</h1><p>${esc(S.answerFirst)}</p><h2>${h2Spec}</h2><div class="edu-table-scroll"><table class="edu-data-table"><thead><tr><th>Spec</th><th>Detail</th></tr></thead><tbody>${specRows}</tbody></table></div><h2>${h2Faq}</h2>${faqHtml}</article></main>`;
    writeOut(
      `${lang}/${p.seo.slugs[lang]}/index.html`,
      injectPage({
        baseHtml, lang, title: S.metaTitle, desc: S.metaDesc, canonical: url, enUrl, viUrl, xDef: viUrl,
        jsonLd: buildJsonLd({ url, lang, title: S.h1, desc: S.metaDesc, faqs: S.faqs, features: S.specs.map(([k, val]) => `${k}: ${val}`) }),
        bodyHtml,
      })
    );
    sitemapEntries.push({ loc: url, en: enUrl, vi: viUrl, xDef: viUrl });
  }
}

writeOut('404.html', fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8'));
if (/^[A-Za-z0-9-]{16,128}$/.test(INDEXNOW_KEY)) writeOut(`${INDEXNOW_KEY}.txt`, `${INDEXNOW_KEY}\n`);

const bots = ['Googlebot', 'Bingbot', 'Applebot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot', 'GPTBot', 'ClaudeBot', 'Google-Extended'];
writeOut('robots.txt', ['# MinhTiLab Edu GEO v7.1.2', ...bots.map((b) => `User-agent: ${b}\nAllow: /\nDisallow: /*?\n`), 'User-agent: *\nAllow: /\nDisallow: /*?\n', `Sitemap: ${fullUrl('sitemap.xml')}`, ''].join('\n'));

const xml = sitemapEntries
  .map((e) => `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <xhtml:link rel="alternate" hreflang="en" href="${e.en}" />\n    <xhtml:link rel="alternate" hreflang="vi" href="${e.vi}" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${e.xDef}" />\n  </url>`)
  .join('\n');
writeOut('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${xml}\n</urlset>\n`);

const llmsTxt = [
  '# MinhTiLab Edu — Sổ Chủ Nhiệm 1-Chạm (edu.minhtilab.com)',
  '',
  '> Zero-upload local-first homeroom PWA for Vietnamese preschool and primary teachers (with an isolated standalone extra-class tab; 0 bytes of student PII uploaded by default).',
  '',
  '## Classroom Modules',
  ...plugins.map((p) => `- [${p.title.vi}](${fullUrl(`vi/${p.seo.slugs.vi}/`)}): ${p.subtitle.vi}`),
  ...plugins.map((p) => `- [${p.title.en}](${fullUrl(`en/${p.seo.slugs.en}/`)}): ${p.seo.mcpTool.description}`),
  '',
].join('\n');
writeOut('llms.txt', llmsTxt);
writeOut(
  '.well-known/ai-catalog.json',
  JSON.stringify(
    {
      schemaVersion: '2026-07-28',
      standard: 'SEP-2127 / Chrome WebMCP Progressive Catalog',
      organization: { name: 'MinhTiLab', url: 'https://minhtilab.com/', email: 'minhtilab@gmail.com' },
      tools: plugins.map((p) => ({
        name: p.seo.mcpTool.name, pluginId: p.id, description: p.seo.mcpTool.description, zeroUpload: true,
        urls: { vi: fullUrl(`vi/${p.seo.slugs.vi}/`), en: fullUrl(`en/${p.seo.slugs.en}/`) },
      })),
    },
    null,
    2
  ) + '\n'
);
const swPath = path.join(DIST_DIR, 'sw.js'), assetsDir = path.join(DIST_DIR, 'assets');
if (fs.existsSync(swPath) && fs.existsSync(assetsDir)) {
  const assets = fs.readdirSync(assetsDir).filter((f) => /\.(js|css)$/.test(f)).map((f) => `'${BASE_PATH}assets/${f}',`).join('\n  ');
  fs.writeFileSync(swPath, fs.readFileSync(swPath, 'utf8').replace('const PRECACHE_URLS = [\n', `const PRECACHE_URLS = [\n  ${assets}\n`), 'utf8');
}
console.log(`GENERATED ${sitemapEntries.length} STATIC GEO ROUTES FOR EDU.MINHTILAB.COM`);
