// Bundles modular edu-minhtilab v7.5.1 source + 4 inline base64 Kawaii Chibi WebP atlases into a single Canvas HTML
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const OUT_PATH = path.resolve('../artifacts/file_generation/ttl=63d/output/edu_minhtilab_studio.html');

const cssAll = [
  fs.readFileSync('src/styles/zaui-tokens.css', 'utf8'),
  fs.readFileSync('src/styles/brightwheel-components.css', 'utf8'),
  fs.readFileSync('src/styles/studio-utilities.css', 'utf8'),
  fs.readFileSync('src/styles/print-and-modals.css', 'utf8'),
].join('\n');

const inlineChibiAssets = {
  themes: `data:image/webp;base64,${fs.readFileSync('public/chibi/themes-hd.webp').toString('base64')}`,
  stickers: `data:image/webp;base64,${fs.readFileSync('public/chibi/stickers-hd.webp').toString('base64')}`,
  weekend: `data:image/webp;base64,${fs.readFileSync('public/chibi/weekend-hd.webp').toString('base64')}`,
  pioneers: `data:image/webp;base64,${fs.readFileSync('public/chibi/pioneers-hd.webp').toString('base64')}`,
};

function stripModuleSyntax(code) {
  return code
    .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export\s*\{[^}]*\}\s*(?:from\s*['"][^'"]+['"])?;?\s*$/gm, '')
    .replace(/^export\s+default\s+/gm, 'const __default = ')
    .replace(/^export\s+(async\s+function|function|const|let)\s+/gm, '$1 ');
}

function wrapPlugin(varName, dirName, extraFiles = []) {
  const extras = extraFiles
    .map((f) => stripModuleSyntax(fs.readFileSync(`src/plugins/${dirName}/${f}`, 'utf8')))
    .join('\n');
  const viewCode = stripModuleSyntax(fs.readFileSync(`src/plugins/${dirName}/view.js`, 'utf8'));
  const manifestRaw = fs
    .readFileSync(`src/plugins/${dirName}/manifest.js`, 'utf8')
    .replace(/loadView:\s*\(\)\s*=>\s*import\(['"]\.\/view\.js['"]\)/, 'loadView: async () => ({ mount })')
    .replace(/^export\s+default\s+/, 'return ');
  return `const ${varName} = (() => {\n${extras}\n${viewCode}\n${manifestRaw}\n})();`;
}

const coreJs = [
  `window.__CHIBI_INLINE_ASSETS = ${JSON.stringify(inlineChibiAssets)};`,
  stripModuleSyntax(fs.readFileSync('src/core/icons.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/safe-dom.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/geo-bridge.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/chrome-local-ai.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/viet-banks.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/vietqr-emv.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/qr-matrix.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/who-lms-data.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/who-growth.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/comment-composer.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/grade2-tt27.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/seed-data-grade2.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/seed-data.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/roster-sanitize.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/roster-photo-idb.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/attendance-store.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/roster-db.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/local-wipe.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/ooxml-zip.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/ooxml-patch.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/sheet-parser.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/doc-media-ingest.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/column-mapper.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/smart-staging.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/staging-modal-ui.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/chibi-assets.js', 'utf8').replace(/import\.meta/g, '({})')),
  stripModuleSyntax(fs.readFileSync('src/core/card-primitives.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/card-photo-frame.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/chibi-character.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/chibi-stickers.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/chibi-pioneers.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/chibi-weekend-checklist.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/chibi-renderer.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/chibi-weekend.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/chibi-special.js', 'utf8')),
  stripModuleSyntax(fs.readFileSync('src/core/card-renderer.js', 'utf8')),
  wrapPlugin('__p1', '01-roster-hub', ['roster-grid.js', 'star-rewards.js', 'pair-rules.js', 'classroom-tools.js', 'seating-map.js', 'modals.js', 'onboarding-bar.js']),
  wrapPlugin('__p2', '02-daily-card', ['special-panes.js', 'weekend-pane.js', 'ingest-enetviet.js']),
  wrapPlugin('__p3', '03-classroom-tv', ['tv-audio.js', 'tv-quiz-bank.js', 'tv-star-board.js', 'tv-games.js']),
  wrapPlugin('__p4', '04-student-cards', ['photo-store.js', 'zalo-dispatch.js', 'card-specs.js', 'batch-zip.js', 'editor-pane.js']),
  wrapPlugin('__p5', '05-export-print', ['worksheet-maker.js', 'csdl-roundtrip.js']),
  wrapPlugin('__p6', '06-extra-class', ['extra-cards.js']),
  wrapPlugin('__p7', '07-settings', ['actions.js', 'feedback-box.js', 'tech-faq.js']),
  `function getRegisteredPlugins() { return [__p1, __p2, __p3, __p4, __p5, __p6, __p7].sort((a, b) => a.order - b.order); }`,
  stripModuleSyntax(fs.readFileSync('src/main.js', 'utf8')),
].join('\n\n');

const html = `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Sổ Cô Giáo v7.5.1 — Brightwheel Studio & Kawaii Chibi Khăn Quàng Đỏ (edu.minhtilab.com)</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Mali:wght@700&display=swap" />
    <style>
${cssAll}
    </style>
  </head>
  <body>
    <div id="edu-app"></div>
    <div id="edu-print-sheet" class="edu-print-only" aria-hidden="true"></div>
    <script>
(() => {
${coreJs}
})();
    </script>
  </body>
</html>
`;

new vm.Script(`(() => {\n${coreJs}\n})();`);
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, html, 'utf8');
console.log(`BUNDLED CANVAS PREVIEW v7.5.1: ${OUT_PATH} (${html.length} bytes)`);
