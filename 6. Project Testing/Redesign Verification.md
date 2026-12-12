# Verification record: HUMATRIX redesign

Checked on 4 December 2026 against the redesigned website (milestones M1–M6). This record is separate from the 28 October 2026 cleanup record in [Performance Testing.md](<Performance Testing.md>), which described the earlier cyan build and is kept unchanged. Machine-readable results are in [redesign-verification.json](<redesign-verification.json>).

Environment: Node.js 24.15.0, npm 11.12.1, installed Google Chrome 158.0.8127.89, Playwright 1.64.1. All commands ran from `8-Project-Demonstration`.

## Results

The "After redesign" column is the final complete run on 4 December 2026 at 23:48 local time, made after the documentation updates with no code changes since the M6 hardening run (which gave the same counts).

| Check | Baseline (current build before redesign) | After redesign |
| --- | --- | --- |
| `npm ci` | Passed | Passed (two font packages added) |
| `npm run typecheck` | Passed | Passed |
| `npm run lint` | Passed | Passed |
| `npm test` (Node) | 21 of 22; source checksum failed | 22 of 22 |
| `npm run build` | Passed | Passed |
| `npm run test:browser` | 10 of 11; light-theme colour contrast failed | 35 of 35 (11 existing + 24 new) |
| `npm run test:production` | 1 of 1 | 1 of 1 |

The baseline checksum failure came from line endings: the pinned SHA-256 is of the official UNDP CSV with CRLF line endings, while the checkout had LF. The CSV now has its official CRLF bytes and the root `.gitattributes` marks it `-text`, so Git will not convert it. The data content did not change.

## Changes to tests

- `tests/browser/app.spec.ts` and `tests/browser/production.spec.ts`: three heading assertions updated because page titles now match the navigation ("Evidence behind the estimate." → "Methodology"; "From indicators to insight." → "HDI predictor"). No other assertion changed.
- `tests/browser/redesign.spec.ts` (new, 24 tests): accessibility per page and theme, theme applied before the app runs, route title and focus, visible keyboard focus, validation announcements, reduced motion, the log-scale GNI slider, explorer sorting/ranking/caching/exports, CSV formula-injection guard, predictor and scenario CSV values, the home formula walkthrough, the error boundary, and the mobile menu and dialog.
- The Node tests (`tests/*.test.mjs`) and all other assertions are unchanged.

## Accessibility

- axe-core (WCAG 2.0/2.1/2.2 A and AA rules): no violations on all six routes, light and dark, with details expanded and with the AI dialog open.
- Keyboard: every tab stop on every route shows a visible 3 px focus outline; focus is not hidden under the sticky header; the skip link is the first stop; route changes move focus to the page heading and update the tab title.
- Structure: one H1 per page, no skipped heading levels, header/navigation/main/footer landmarks, no unnamed buttons.
- Forms: invalid values set `aria-invalid`, are described by the field's hint, are announced through a polite live region and disable Calculate.
- Reduced motion: no animations run when the system asks for reduced motion.
- Measured light-theme text contrast is at least 4.6:1; dimension colours stay distinguishable under simulated protanopia, deuteranopia and tritanopia.

Automated checks in one browser do not replace testing with assistive technology or human review.

## Responsive behaviour

All six routes were checked at 390, 768 and 1440 px in both themes: no page overflow, clipped text or off-screen content. The mobile menu and AI Settings dialog fit a 390 px screen. Wide tables scroll inside their own container by design.

## Performance (production build, local)

| Asset (gzip) | Baseline | After redesign |
| --- | ---: | ---: |
| Application JavaScript | 86.02 kB | 89.51 kB |
| Chart JavaScript | 123.69 kB | 124.11 kB |
| CSS | 10.04 kB | 11.46 kB |
| Fonts loaded on a typical page | none | 85 kB (Newsreader and Source Sans 3, Latin subset) |

- With the `vercel.json` Content Security Policy applied, there were no policy violations and no console errors.
- Cumulative layout shift is at most 0.013 on every route. The Explore loading state was changed during hardening; it previously measured up to 0.245 on mobile.
- Longest blocking task during page load: 126 ms (parsing the historical dataset).

## Screenshots of the redesigned build

Captured from the production build on 4 December 2026. Earlier screenshots in this folder show the previous cyan build and are kept as historical evidence.

- [humatrix-home.png](<humatrix-home.png>): Home, light, 1440 px
- [humatrix-home-walkthrough.png](<humatrix-home-walkthrough.png>): official formula walkthrough
- [humatrix-explore.png](<humatrix-explore.png>): Explore data, trend and country profile
- [humatrix-explore-table.png](<humatrix-explore-table.png>): sortable country table with rank, JSON and CSV export
- [humatrix-predictor-dark.png](<humatrix-predictor-dark.png>): HDI predictor, dark
- [humatrix-scenarios.png](<humatrix-scenarios.png>): Scenarios with a changed life expectancy and mean schooling
- humatrix-methodology-dark.png: Methodology, dark (file removed on 12 December 2026, after the Methodology page was taken out of the app)
- [humatrix-explore-mobile-dark.png](<humatrix-explore-mobile-dark.png>): Explore data at 390 px, dark
- [humatrix-ai-settings-mobile.png](<humatrix-ai-settings-mobile.png>): AI Settings dialog at 390 px
- [humatrix-ai-explanations.png](<humatrix-ai-explanations.png>): AI explanations page, light, before a key is added
- [humatrix-ai-explanations-dark.png](<humatrix-ai-explanations-dark.png>): contextual AI panel below the predictor result, dark, before a key is added
- [humatrix-home-mobile.png](<humatrix-home-mobile.png>): Home at 390 px, light
- [humatrix-predictor-mobile-dark.png](<humatrix-predictor-mobile-dark.png>): predictor result at 390 px, dark

No screenshot shows AI-generated text: without a live key the AI views are shown in their empty state rather than with an invented answer.

## Preserved files

The model, datasets, evaluation artifacts, shared inference module, Groq API function, personal-key handling (`src/AIContext.tsx`), `vercel.json` and `scripts/dev.mjs` are unchanged; their SHA-256 hashes match the pre-redesign baseline. No model was retrained.

## Limits

- No Vercel deployment or live Groq request was made; AI responses were exercised with intercepted test fixtures only.
- Browser checks used Chrome only.
- `npm audit` reports 8 advisories (7 moderate, 1 critical) in the dependency tree; they have not been reviewed.
- The academic report and presentation in folder 7 describe the earlier build and were not regenerated.
- Nothing was committed or pushed.
