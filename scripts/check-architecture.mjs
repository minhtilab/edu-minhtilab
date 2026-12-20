import fs from 'node:fs';
import path from 'node:path';

const MAX_LINES = 220;
const SRC_DIR = path.resolve('src');
const SCRIPTS_DIR = path.resolve('scripts');
const PLUGINS_DIR = path.join(SRC_DIR, 'plugins');
const CORE_DIR = path.join(SRC_DIR, 'core');

const errors = [];
let checkedFiles = 0;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (/\.(js|mjs|css)$/.test(entry.name)) files.push(full);
  }
  return files;
}

for (const file of [...walk(SRC_DIR), ...walk(SCRIPTS_DIR)]) {
  checkedFiles++;
  const lineCount = fs.readFileSync(file, 'utf8').split('\n').length;
  const rel = path.relative(process.cwd(), file);
  if (lineCount > MAX_LINES) {
    errors.push(`[LINE_CAP_EXCEEDED] ${rel} has ${lineCount} lines (limit: ${MAX_LINES}).`);
  }
}

for (const file of walk(CORE_DIR)) {
  const rel = path.relative(process.cwd(), file);
  if (rel.endsWith('registry.js')) continue;
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('../plugins/') || content.includes('src/plugins/')) {
    errors.push(`[CORE_COUPLING_VIOLATION] ${rel} directly imports plugins/.`);
  }
}

for (const file of walk(PLUGINS_DIR)) {
  const rel = path.relative(process.cwd(), file);
  const content = fs.readFileSync(file, 'utf8');
  for (const m of content.matchAll(/(?:import|from)\s*\(?['"]([^'"]+)['"]\)?/g)) {
    if ((m[1].startsWith('../') && !m[1].startsWith('../../core/')) || m[1].includes('plugins/')) {
      errors.push(`[CROSS_PLUGIN_IMPORT] ${rel} directly imports ${m[1]}.`);
    }
  }
}

const pluginFolders = fs.readdirSync(PLUGINS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory());
const seenIds = new Set();
const seenSlugs = new Set();

for (const folder of pluginFolders) {
  const manifestPath = path.join(PLUGINS_DIR, folder.name, 'manifest.js');
  const viewPath = path.join(PLUGINS_DIR, folder.name, 'view.js');
  const seoPath = path.join(PLUGINS_DIR, folder.name, 'seo.js');
  if (!fs.existsSync(manifestPath) || !fs.existsSync(viewPath) || !fs.existsSync(seoPath)) {
    errors.push(`[PLUGIN_CONTRACT] src/plugins/${folder.name} requires manifest.js, view.js, and seo.js`);
    continue;
  }
  const m = (await import(`file://${manifestPath}`)).default;
  for (const k of ['id', 'order', 'category', 'title', 'subtitle', 'badge', 'loadView']) {
    if (!(k in m)) errors.push(`[PLUGIN_MANIFEST] ${folder.name} missing "${k}"`);
  }
  if (seenIds.has(m.id)) errors.push(`[DUPLICATE_ID] "${m.id}"`);
  seenIds.add(m.id);

  const s = (await import(`file://${seoPath}`)).default;
  if (s.pluginId !== m.id) errors.push(`[PLUGIN_GEO] ${folder.name} pluginId mismatch`);
  if (!s?.mcpTool?.name || !s?.mcpTool?.description) errors.push(`[WEBMCP] ${folder.name} missing mcpTool`);
  for (const lang of ['vi', 'en']) {
    const slug = s?.slugs?.[lang];
    if (!slug) errors.push(`[GEO_SLUG] ${folder.name} missing slugs.${lang}`);
    if (seenSlugs.has(`${lang}:${slug}`)) errors.push(`[DUPLICATE_SLUG] ${lang}:${slug}`);
    seenSlugs.add(`${lang}:${slug}`);
    const words = String(s?.[lang]?.answerFirst || '').trim().split(/\s+/).filter(Boolean).length;
    if (words < 35) errors.push(`[THIN_CONTENT] ${folder.name} ${lang}.answerFirst has ${words} words (<35)`);
    if ((s?.[lang]?.specs?.length || 0) < 4 || (s?.[lang]?.faqs?.length || 0) < 3) {
      errors.push(`[ZAPIER_6_BLOCK] ${folder.name} ${lang} needs >=4 specs and >=3 FAQs`);
    }
  }
}

if (errors.length) {
  console.error('ARCHITECTURE GATE FAILED:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`ARCHITECTURE GATE PASSED: ${checkedFiles} files verified (all <= ${MAX_LINES} lines, 100% decoupled plugins).`);
