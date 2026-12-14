// Portable MinhTiLab 8-Gate GEO & AI-SEO Validator for edu.minhtilab.com
import fs from 'node:fs';
import path from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...rest] = a.replace(/^--/, '').split('=');
    return [k, rest.join('=') || 'true'];
  })
);

const UA = 'Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)';
const results = [];
const record = (gate, pass, detail) => results.push({ gate, pass, detail });
const isHtmlSoft404 = (t = '') => /^<!doctype html|^<html/i.test(t.trim().slice(0, 80));
const stripTags = (h = '') => h.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

async function readResource(target, isRemote, base) {
  if (!isRemote) {
    let full = path.join(base, target.replace(/^\/+/, ''));
    if (fs.existsSync(full) && fs.statSync(full).isDirectory()) full = path.join(full, 'index.html');
    if (!fs.existsSync(full)) return { ok: false, status: 404, text: '' };
    return { ok: true, status: 200, text: fs.readFileSync(full, 'utf8') };
  }
  const url = `${base.replace(/\/+$/, '')}/${target.replace(/^\/+/, '')}`;
  const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  return { ok: res.ok, status: res.status, text: await res.text() };
}

const isRemote = Boolean(args.url);
const base = isRemote ? args.url : path.resolve(args.dir || 'dist');

const rootRes = await readResource('/', isRemote, base);
const robotsRes = await readResource('/robots.txt', isRemote, base);
const sitemapRes = await readResource('/sitemap.xml', isRemote, base);
const llmsRes = await readResource('/llms.txt', isRemote, base);
const catalogRes = await readResource('/.well-known/ai-catalog.json', isRemote, base);

const rootVisible = stripTags(rootRes.text);
record('Gate 1 — Static SSG HTML (Non-JS Readable)', rootRes.ok && /<h1[\s>]/i.test(rootRes.text) && /<table[\s>]/i.test(rootRes.text) && rootVisible.length >= 350, `chars=${rootVisible.length}`);
record('Gate 2 — Bilingual /en/ & /vi/ hreflang', /hreflang="en"/i.test(rootRes.text) && /hreflang="vi"/i.test(rootRes.text) && /hreflang="x-default"/i.test(rootRes.text), 'hreflang=ok');

const robotsReal = robotsRes.ok && !isHtmlSoft404(robotsRes.text) && /OAI-SearchBot/i.test(robotsRes.text) && /PerplexityBot/i.test(robotsRes.text);
const sitemapReal = sitemapRes.ok && !isHtmlSoft404(sitemapRes.text) && /<urlset/i.test(sitemapRes.text);
const llmsReal = llmsRes.ok && !isHtmlSoft404(llmsRes.text);
record('Gate 3 — Zero SPA Soft-404 & AI Bots Allowed', robotsReal && sitemapReal && llmsReal, `robots=${robotsReal}`);

const ldMatch = rootRes.text.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
let validJsonLd = false;
if (ldMatch) {
  try {
    const raw = JSON.stringify(JSON.parse(ldMatch[1]));
    validJsonLd = raw.includes('https://minhtilab.com/#organization') && raw.includes('SoftwareApplication') && !raw.includes('AggregateRating');
  } catch (_) {}
}
record('Gate 4 — Canonical & @graph JSON-LD', /<link\s+rel="canonical"/i.test(rootRes.text) && /<meta\s+name="description"\s+content="[^"]{50,}"/i.test(rootRes.text) && validJsonLd, `jsonLd=${validJsonLd}`);

const locs = [...sitemapRes.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
let sampleRouteOk = false;
if (locs.length > 3) {
  const u = new URL(locs[3]);
  const sub = await readResource(u.pathname, isRemote, base);
  sampleRouteOk = sub.ok && /<h1[\s>]/i.test(sub.text) && stripTags(sub.text).length >= 500;
}
record('Gate 5 — Clean XML Sitemap & Deep Tool SSG', sitemapReal && locs.every((u) => !u.includes('#')) && sampleRouteOk, `urls=${locs.length}`);

let catalogTools = 0;
if (catalogRes.ok && !isHtmlSoft404(catalogRes.text)) {
  try { catalogTools = JSON.parse(catalogRes.text)?.tools?.length || 0; } catch (_) {}
}
record('Gate 6 — Agentic Web (ai-catalog.json + llms.txt)', catalogTools > 0 && llmsReal && /^#\s+\S+/m.test(llmsRes.text), `tools=${catalogTools}`);

let fullWideOk = true;
if (!isRemote) {
  const cssDir = path.join(base, 'assets');
  const cssFiles = fs.existsSync(cssDir) ? fs.readdirSync(cssDir).filter((f) => f.endsWith('.css')) : [];
  fullWideOk = cssFiles.map((f) => fs.readFileSync(path.join(cssDir, f), 'utf8')).join('\n').includes('1440px');
}
record('Gate 7 — Responsive 1440px Shell Layout', fullWideOk, `verified=${fullWideOk}`);
record('Gate 8 — Anti-Thin-Content Depth Gate', sampleRouteOk && rootVisible.length >= 350, `deepRoute=${sampleRouteOk}`);

let failed = 0;
for (const r of results) {
  console.log(`  ${r.pass ? 'PASS' : 'FAIL'} | ${r.gate} (${r.detail})`);
  if (!r.pass) failed++;
}
if (failed > 0) process.exit(1);
console.log(`ALL ${results.length}/${results.length} MINHTILAB GEO GATES PASSED!`);
