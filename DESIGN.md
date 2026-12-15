# Design System: Sổ Cô Giáo (edu.minhtilab.com v7.0)

## 1. Mode & Aesthetic Direction
- **Surface Mode**: Operate (Daily Homeroom Classroom Studio for Vietnamese Preschool & Primary Teachers)
- **Visual World**: Cobalt-Tinted Pedagogic Paper Studio - pairs crisp cobalt-tinted paper surfaces (`hsl(216, 28%, 97%)`), deep matte slate navigation (`#1B2432`), single-elevation hairline sheets, and authored 2px rounded SVG icons with the app's hand-painted watercolor Kawaii Chibi parent cards.
- **Anti-References**: Generic AI purple/violet gradients (`#7c3aed`), beige reflex backgrounds, glowing royal-blue sidebars (`#03164d` dark-glow), 4-layer nested bordered boxes, inline `style="..."` sprawl, and emoji confetti in navigation/buttons.

## 2. Color Palette & Semantic Tokens
- **Canvas & Surfaces**: `--bg-app: #F4F6F9` (cobalt-tinted daylight paper), `--bg-surface: #FFFFFF`, `--bg-subtle: #EAEEF5` (tinted capsule track), `--bg-hover: #F8FAFC`
- **Navigation Rail**: `--rail-bg: #1B2432` (matte deep slate), `--rail-ink: #F8FAFC`, `--rail-muted: #94A3B8`, `--rail-active-bg: rgba(255, 255, 255, 0.12)`
- **Ink Hierarchy**: `--ink-main: #0F172A` (17.8:1 on white), `--ink-secondary: #334155` (10.3:1), `--ink-muted: #475569` (7.5:1 - exceeds WCAG AA)
- **Brand & Semantic Accents**:
  - Primary Cobalt: `--zalo-blue: #1D4ED8`, `--zalo-blue-hover: #1E40AF`, `--zalo-blue-soft: #EEF4FF`
  - Kawaii Rose: `--rose-accent: #BE185D`, `--rose-soft: #FFF1F5`
  - Terracotta Classroom Tool: `#C2410C` on `#FFEDD5`
  - Jade Attendance/Save: `--teal-save: #0F766E`, `--teal-soft: #ECFDF5`
  - Honey Star/Warn: `--amber-warn: #B45309`, `--amber-soft: #FEF3C7`
  - Danger: `--danger-red: #B91C1C`, `--danger-soft: #FEF2F2`
- **Borders & Focus**: `--border-line: #DCE3EE`, `--border-divider: #E8EDF5`, `--border-strong: #BCC7D8`, `--border-focus: #1D4ED8`

## 3. Typography & Numeric Scale
- **Font Family**: `'Be Vietnam Pro', system-ui, -apple-system, sans-serif`
- **5-Step Scale**: Page Title (`18.5px` / 800), Section Heading (`16px` / 700), Student/Entity Name (`15px` / 700), Control/Body (`14px` / 500), Meta/Badge (`12.5px` / 600)
- **Numeric Discipline**: `font-variant-numeric: tabular-nums` enforced on all counters, STT badges, star pills, TT27 scores, timers, dates, and phone numbers; `text-wrap: balance` on headings.

## 4. Spatial Rhythm & Elevation
- **Single Elevation Rule**: Top-level `.zaui-card` sheets use `1px solid var(--border-line)` with subtle neutral lift `0 1px 3px rgba(15, 23, 42, 0.04)`. Inner lists (`.edu-roster-list`) divide items with `1px solid var(--border-divider)` hairlines rather than nesting bordered cards inside cards.
- **Spacing Scale**: `4px` micro, `8px` control cluster, `12px` row padding, `20px` sheet padding, `18px` section gap.

## 5. Layout & Responsive Breakpoints
- **Desktop (`>= 920px`)**: `248px` sticky left rail + fluid workspace (`max-width: 1440px`). Student roster uses full-width structured rows so Vietnamese full names + nicknames (`Nguyễn Minh Khôi (Sóc)`) never truncate prematurely.
- **Mobile (`< 920px`)**: Compact header + 5-item fixed bottom bar padded with `env(safe-area-inset-bottom)` and `>= 44px` tap targets.

## 6. Component Stylings
- **Buttons**: `.zaui-btn` (`min-height: 40px`, `44px` on coarse touch, `touch-action: manipulation`), `.zaui-btn-primary`, `.zaui-btn-soft`, `.zaui-btn-amber`, `.zaui-btn-emerald`, `.zaui-btn-danger`, `.zaui-btn-icon` (`aria-label` required).
- **Segmented Controls**: `.zaui-seg-row` sits inside a unified `--bg-subtle` capsule track; `.zaui-seg-pill.is-active` lifts as crisp `#FFFFFF` with subtle shadow.
- **Search & Inputs**: IME-safe incremental DOM updates (`#roster-list-body` updates independently so active Vietnamese Telex/VNI composition on `#roster-search-inp` is never interrupted).

## 7. Iconography & Imagery
- **UI Chrome**: Cohesive `2px` rounded stroke SVGs via `svgIcon()` across all navigation, buttons, and callouts (zero decorative emoji clutter in controls).
- **Student & Card Art**: Cubby symbols remain strictly as student avatar data; hand-painted Kawaii `<canvas>` previews sit on `.edu-canvas-mat`.

## 8. Motion & Accessibility
- **Transitions**: `140ms ease` on explicit `background-color`, `border-color`, `color`, `transform`, `box-shadow` (never `transition: all`).
- **Keyboard & Motion**: High-contrast `:focus-visible` ring on every interactive element; full `@media (prefers-reduced-motion: reduce)` support; unbroken `h1 -> h2 -> h3` outline across all 17 SSG routes.
