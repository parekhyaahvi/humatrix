# HUMATRIX design system

The single reference for how HUMATRIX looks and behaves. Values live in
`src/styles/tokens.css`; this file explains them and sets the rules. When the two
disagree, fix whichever is wrong and keep them in step.

**Direction:** an editorial ledger for public data. Warm paper neutrals, one ink
colour for every action, Newsreader for headings and figures, Source Sans 3 for
the interface. Colour carries meaning (the three HDI dimensions) and is never
decoration.

## Colour

All colours are CSS custom properties with light and dark values. Components use
the role names below, never hex values.

### Neutrals

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#FAF7F0` | `#171613` | Page background |
| `--panel` | `#FFFFFF` | `#201F1B` | Panels, inputs, cards |
| `--sunken` | `#F1EDE3` | `#2A2924` | Notices, hover fills, pills |
| `--sunken-strong` | `#E6E1D4` | `#34322C` | Bar tracks, selection |
| `--ink` | `#1C1B18` | `#F3F0E8` | Headings, primary buttons, focus ring |
| `--text` | `#2E2C27` | `#E4E0D5` | Running text |
| `--muted` | `#5C584F` | `#ADA798` | Captions, hints, units, secondary labels |
| `--control` | `#857F72` | `#8C8677` | Input and control borders |
| `--rule` | `#DCD6C9` | `#3A3832` | Dividers and panel borders (decorative only) |
| `--rule-strong` | `#C9C2B2` | `#4A4740` | Emphasised dividers |
| `--on-ink` | `#FFFFFF` | `#171613` | Text on an ink fill |

### Dimension identity

| Token | Light | Dark | Meaning |
|---|---|---|---|
| `--health` | `#00756B` | `#5ED6C2` | Health dimension only |
| `--education` | `#5B3FA0` | `#A08AE8` | Education dimension only |
| `--income` | `#A65400` | `#EDA45A` | Income (standard of living) only |

Set `data-dim="health|education|income"` on a container and use `var(--dim)`
inside it. A dimension colour always appears with its `DimensionGlyph` and its
name in text. Checked for protan, deutan and tritan separation.

### HDI classification

`--cat-low`, `--cat-medium`, `--cat-high`, `--cat-very-high`: an ordered neutral
ramp, because the categories are ordered. The category name is always shown in
text. The lightest step is about 1.5:1 against a panel, so a classification
swatch always keeps its `--control` border.

### Feedback

`--error` / `--error-bg`, `--success` / `--success-bg`, `--warning` /
`--warning-bg`. Feedback colour is always paired with text and, where space
allows, an icon.

### Measured contrast (WCAG 2.2)

| Pair | Light | Dark | Needed |
|---|---|---|---|
| `--text` on `--paper` | 13.0 | 13.7 | 4.5 |
| `--muted` on `--paper` / `--panel` | 6.6 | 6.9 | 4.5 |
| `--control` on `--panel` (borders) | 4.0 | 4.6 | 3.0 |
| `--health` on `--panel` | 5.6 | 9.3 | 4.5 |
| `--education` on `--panel` | 7.9 | 5.7 | 4.5 |
| `--income` on `--panel` | 5.4 | 7.9 | 4.5 |
| `--error` on `--error-bg` | 5.6 | — | 4.5 |
| `--warning` on `--warning-bg` | 6.1 | — | 4.5 |

`--rule` (1.45:1) is for decorative dividers only, never for the edge of a control.

## Typography

| Role | Family | Token |
|---|---|---|
| Display, headings, large figures | Newsreader Variable | `--font-display` |
| Interface, body, tables | Source Sans 3 Variable | `--font-ui` |

Both fonts are self-hosted (`@fontsource-variable`), Latin subset only.

| Token | Size | Use |
|---|---|---|
| `--text-small` | 14 px | Captions, hints, units, labels, badges, table headers |
| `--text-ui` | 16 px | Controls, buttons, table cells |
| `--text-body` | 17 px | Running text, descriptions, notices |
| `--text-lead` | 19 px | Page leads |
| `--text-h3` | 22 px | Panel titles |
| `--text-h2` | 28 px | Section titles, large figures in rows |
| `--text-h1` | 40 px | Page titles (fluid between h2 and display) |
| `--text-display` | 52 px | Hero title and score figures (fluid) |

Rules:
- Every fixed font size uses a token. The exceptions are fluid headings
  (`clamp()` between two steps of the scale) and the large display figures:
  the hero title, the Home HDI value and the score number. Those are sized per
  breakpoint (52–74 px) so the figure fits its card.
- Nothing smaller than 14 px, at any breakpoint.
- Body line-height 1.6–1.7; headings 1.05–1.3.
- Figures use `font-variant-numeric: tabular-nums` so columns align.
- HDI always shows three decimals; effects and differences show a sign and four
  decimals (`+0.0120`).
- Eyebrows are written in normal case in the source and capitalised by CSS.
- Navigation, buttons and headings use sentence case ("Explore data",
  "HDI predictor", "AI settings"); proper nouns and acronyms keep their capitals.

## Spacing

A 4 px grid. Use the tokens for padding, margin and gap. Literal values are
kept only for 1–3 px hairline offsets, negative offsets that position thumbs or
hit areas, and fluid `clamp()` padding.

| Token | Value |
|---|---|
| `--space-1` | 4 px |
| `--space-2` | 8 px |
| `--space-3` | 12 px |
| `--space-4` | 16 px |
| `--space-5` | 20 px |
| `--space-6` | 24 px |
| `--space-7` | 32 px |
| `--space-8` | 40 px |
| `--space-9` | 48 px |
| `--space-10` | 64 px |

Typical uses: inline icon-to-label gap `--space-2`; field gap `--space-4`; panel
padding `--space-7` (desktop) and `--space-5` (phones); gap between panels
`--space-6`; page top padding `--space-8`.

## Shape

| Token | Value | Use |
|---|---|---|
| `--radius-control` | 4 px | Buttons, inputs, chips |
| `--radius-panel` | 8 px | Panels, cards, notices, dialogs |
| (literal) 2 px | | Bars, tracks, swatches |
| (literal) 999 px / 50% | | Badges, dots |

No shadows. Depth comes from borders and the paper/panel/sunken steps.

## Motion

| Token | Value | Use |
|---|---|---|
| `--duration-fast` | 150 ms | Hover, colour and border changes |
| `--duration-base` | 250 ms | State changes: underline, accordion, value bars |
| `--duration-slow` | 400 ms | Page and result entrances, chart drawing |
| `--duration-exit` | 160 ms | Closing dialogs (exits are faster than entrances) |
| `--ease-out` | `cubic-bezier(.2, .7, .2, 1)` | Entrances |

Motion only explains a change: a result arriving, a bar moving to its new value.
Nothing loops except the loading spinner. Under `prefers-reduced-motion: reduce`
every animation and transition is cut to near zero, and charts skip their
drawing animation (`useReducedMotion`).

## Icons

Lucide icons only, no emoji.

| Size | Use |
|---|---|
| 16 px | Next to text, in secondary and text buttons |
| 18 px | In primary buttons |
| 20 px | Icon-only buttons |

Decorative icons carry `aria-hidden="true"`. Icon-only buttons have an
`aria-label` and a matching `title`.

## Components

- **Buttons:** ink primary (`.button`), outlined secondary (`.button.secondary`),
  underlined text action (`.text-button`). One primary action per panel.
- **Panels:** `--panel` fill, `--rule` border, `--radius-panel`, eyebrow + title
  heading row, optional action on the right.
- **Badges:** category text with a ramp swatch; never colour alone.
- **Notices:** `--sunken` fill, info icon, body text size.
- **Tables:** sit inside `.table-scroll` (keyboard-focusable region with a label),
  numbers right-aligned and tabular, header row uses `--text-small`. In the
  country table, the header row and the country column stay pinned while the
  table scrolls.
- **Charts:** recharts with `chartTheme.ts`. Ink is the primary series, muted
  dashed is the comparison, `--control` is a baseline, `--error` marks negative
  effects. Each chart container has `role="figure"`, an accessible name that
  points to its data table, and draws in `chartAnimationMs` (400 ms, matching
  `--duration-slow`).
- **Numbers:** HDI and indices at three decimals; model effects and index
  changes signed at four (`+0.0120`); indicator changes signed at two (`+1.20`).
  Years come from the data (`evaluation.years`, each country's `year`), never
  from literals.

## Interaction and accessibility rules

- Every interactive target is at least **44 × 44 px** (`--target-min`), with at
  least 8 px between targets.
- Focus is always visible: 3 px `--ink` outline, 4 px offset. Never remove it.
- Every field has a visible label. Placeholder text is never the only label.
- Errors appear next to the field, are linked with `aria-describedby`, and are
  announced politely.
- On route change, focus moves to the page's `h1`; a skip link leads to `main`.
- Dialogs use `<dialog>` with `showModal()`, trap focus, close on Escape, and
  return focus to the opener.
- Wide tables scroll inside their own box; the page never scrolls sideways.
  Every scrolling table box is a labelled, keyboard-focusable region
  (`tabIndex={0}`, `role="region"`, `aria-label`).
- Light and dark themes follow the system until the visitor chooses one.

## Breakpoints

| Width | Change |
|---|---|
| ≥ 1400 px | Wider content measure |
| ≤ 1080 px | Navigation collapses into a menu |
| ≤ 820 px | Two-column layouts stack |
| ≤ 560 px | Phone layout: tighter panels, charts drop direct labels |
| ≤ 370 px | Smallest phones: compact header |

Check every change at 390, 768 and 1440 px, in light and dark.
