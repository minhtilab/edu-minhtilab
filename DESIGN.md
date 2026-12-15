# Design System: Sổ Cô Giáo (edu.minhtilab.com v7.1.2 — Brightwheel Edition)

## 1. Mode & Aesthetic Direction
- **Surface Mode**: Operate (Daily Homeroom Classroom Studio for Vietnamese Preschool & Primary Teachers)
- **Visual World & Benchmark**: **Brightwheel (`mybrightwheel.com`) Pedagogic Daylight Studio** — pairs Brightwheel's cheerful Periwinkle-Royal Blue left navigation rail (`#4C5BD4`) and solid pure-white active navigation pill (`#FFFFFF` with `#2E3B9E` ink) with an airy pure-white (`#FFFFFF`) daylight workspace, jewel-pastel classroom badges, and hand-painted watercolor Kawaii Chibi parent cards.
- **Anti-References**: Gloomy DevOps charcoal-gray sidebars (`#1b2432`), washed-out gray page backgrounds (`#eef3f9`), invisible `< 1.5:1` borders or hover-only `border: transparent` cells that fail WCAG 1.4.11 and touchscreens, glowing `#03164d` neon shadows, and emoji confetti in navigation/buttons.

## 2. Color Palette & WCAG 2.2 Contrast Tokens
- **Canvas & Surfaces**: `--bg-app: #FFFFFF` (pure Brightwheel daylight canvas), `--bg-surface: #FFFFFF`, `--bg-subtle: #F1F4FB` (periwinkle-ice header/track tint), `--bg-hover: #F4F6FF`
- **Brightwheel Navigation Rail**: `--rail-bg: #4C5BD4` (5.59:1 with `#FFFFFF` text), `--rail-ink: #FFFFFF`, `--rail-muted: #E3E8FF` (4.65:1 WCAG AA), Active Pill: `#FFFFFF` fill with `#2E3B9E` bold text (9.39:1), Inactive Nav Pill Resting Border: `rgba(255, 255, 255, 0.62)` (**3.19:1** on `#4C5BD4` — passes WCAG 2.2 SC 1.4.11 `>= 3.0:1`).
- **Ink Hierarchy**: `--ink-main: #0F172A` (17.8:1), `--ink-secondary: #1E293B` (14.6:1), `--ink-muted: #475569` (7.5:1)
- **Brand & Classroom Accents**:
  - Brightwheel Royal Indigo: `--zalo-blue: #4C5BD4`, `--zalo-blue-hover: #3B49BE`, `--zalo-blue-soft: #EEF1FF`
  - Brightwheel Teal/Jade: `--teal-save: #0F766E`, `--teal-soft: #DCFCE7`, border `#0D9488` (3.3:1)
  - Brightwheel Sunshine Amber: `--amber-warn: #92400E`, `--amber-soft: #FEF3C7`, border `#D97706` (3.1:1)
  - Brightwheel Coral-Rose: `--rose-accent: #BE123C`, `--rose-soft: #FFE4EE`, border `#F43F5E`
  - Danger Red: `--danger-red: #991B1B`, `--danger-soft: #FEE2E2`, border `#DC2626`
- **WCAG 1.4.11 Tactile Borders (Visible at Rest — Zero Hover-Only Cells)**:
  - `--border-strong: #7B88A1` (**3.57:1** on `#FFFFFF` — passes WCAG 2.2 SC 1.4.11 `>= 3.0:1` for all buttons, mobile bottom-nav tabs, inputs, selects, quick tiles, segmented pills, desk slots, and chips at rest)
  - `--border-line: #ADB9CF` (**1.98:1** on `#FFFFFF` — crisp outer card & table frame)
  - `--border-divider: #BFCBE0` (**1.64:1** on `#FFFFFF` — unmistakable horizontal student/table grid dividers)
  - `--border-focus: #4C5BD4`

## 3. Typography & Numeric Scale
- **Font Family**: `'Be Vietnam Pro', system-ui, -apple-system, sans-serif`
- **5-Step Scale**: Page Title (`19px` / 800), Section Heading (`16px` / 700), Student/Entity Name (`15px` / 700), Control/Body (`13.5–15px` / 650), Meta/Badge (`12.5px` / 600)
- **Numeric Discipline**: `font-variant-numeric: tabular-nums` on all counters, STT badges, star pills, TT27 scores, WHO measurements (with permanent `kg`/`cm` unit suffixes), timers, dates, and phone numbers; `text-wrap: balance` on headings.

## 4. Spatial Rhythm, Non-Clipping Controls & Bilingual Fidelity
- **Strong Resting Signifiers & Non-Clipping CTAs**: Every clickable quick tile, button, mobile tab, sidebar nav button, input, segmented tab pill, and chip has an explicit `>= 3.0:1` resting border and `>= 44x44px` coarse-pointer touch floor. Primary `.zaui-btn.u-grow` actions enforce `min-width: min(100%, max-content)` so button labels never clip horizontally inside flex toolbars.
- **Framed Student Grid & 2-Line Desk Slots**: `.edu-roster-list` frames the roster cleanly with `1.5px solid var(--border-line)`, crisp `1px solid var(--border-divider)` horizontal lines, locked `114px` `Copy [Tên]` columns, and wrap-safe 2-line seating slots so Vietnamese given names never truncate mid-syllable.
- **WCAG 3.1.1 Bilingual `/en/` SSG Fidelity**: Navigating to `/en/` or `/en/<slug>/` preserves `<html lang="en">` and the English SSG specification article with a 1-click launcher to enter the interactive Vietnamese classroom studio (`<html lang="vi">`).
