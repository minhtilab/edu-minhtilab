# Engineering & Design Constitution — `edu.minhtilab.com` (`minhtilab/edu-minhtilab`)

All human and AI contributions to this repository MUST obey these four non-negotiable laws.

## 1. Law #1 — Anti-AI-Slop Visual Standard (`Brightwheel` + `Zalo Mini App ZaUI`)

- **Reference Shell:** Strictly model workspace spacing and circular pastel quick-action launchers (`52px` round tinted circles with `2px`-stroke SVG icons) on **Brightwheel**, and model 1-column forms (`>= 16px` inputs) plus the mobile 4-tab bottom navigation bar on **Zalo Mini App (`ZaUI`)**.
- **Surface & Palette Rules:**
  - App canvas `#F4F5F7`, pure white cards `#FFFFFF` (`1px solid #E5E7EB`, `border-radius: 14px`).
  - Typography: `'Be Vietnam Pro', system-ui, sans-serif`, primary ink `#141415`, muted ink `#64748B`, minimum control font size `16px` (prevents iOS Safari auto-zoom jitter).
  - Primary action accent: ZaUI Blue `#0068FF` and Classroom Teal `#0D9488`.
  - **Strictly Forbidden:** Purple/indigo/neon gradients, dark glassmorphism, heavy glowing shadows, raw emoji soup in navigation bars, or hover-only mobile actions.

## 2. Law #2 — Shared `ClassRosterDB` & Zero-Loss Auto-Save

- Teachers enter their class profile and student list **once** into `ClassRosterDB` (`IndexedDB` + safe local snapshot). Every feature plugin reads from `ClassRosterDB` without re-asking for names, birthdays, or bank info.
- **No Manual Save Button Trap:** Every keystroke and toggle persists immediately (`0ms` auto-save) with a visible `"Đã tự lưu trên máy cô"` indicator plus 1-tap **`Hoàn tác` (Undo)** on destructive edits.
- **Zero Student PII Upload:** 100% of roster records, scores, and tuition slips stay inside the teacher's browser. Cross-device transfer uses an explicit user-saved `.json` class file.

## 3. Law #3 — Everything-is-a-Plugin & Hard `<= 220` Line Ceiling

- Every `.js`, `.mjs`, and `.css` file in `src/` MUST stay at or below **220 lines** (`npm run check:arch`).
- Core files (`src/core/`) must never hardcode imports to individual plugin folders (`src/plugins/*`).

## 4. Law #4 — Always-On 8-Gate 2026 GEO, Bilingual SSG & WebMCP

- Every plugin folder in `src/plugins/<id>/` MUST provide `manifest.js`, `view.js`, and `seo.js` (bilingual `/vi/` & `/en/` slugs, `>= 35`-word Answer-First summary, `>= 4` specs, `>= 3` FAQs, and `mcpTool` schema).
- `npm run build` MUST pass all 8/8 GEO Gates (`scripts/check-geo.mjs --dir=dist`) with exit code `0`.
