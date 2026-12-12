# Application setup

Use Node.js 24.x. From this folder:

```powershell
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Vite runs on port 5173; the optional local API adapter runs on 3001. Restart after API or environment changes. Use `npm.cmd` if PowerShell blocks `npm.ps1`.

The five main pages are Home, Explore data, HDI predictor, Scenarios and Methodology; AI explanations open from the predictor and scenarios (or `#insights`). The HUMATRIX design system (December 2026) uses ledger-style neutrals, one identity colour per HDI dimension, self-hosted Newsreader and Source Sans 3 fonts, and light/dark themes that follow the system until you choose one. Predictions use the committed model entirely in the browser. Published data, model results and scenario comparisons can be exported as JSON or CSV.

AI settings accepts a visitor's Groq key, held only in tab memory. Saving does not verify it. Only an explicit explanation request sends it through this site's backend to Groq. Refresh clears it. Core tools need no key. Keep optional owner fallback disabled for public use.

`.env` is private local configuration; `.env.example` is safe to copy. Never prefix credentials with `VITE_`. A credential previously shared in chat or in a populated ZIP must be revoked and replaced at Groq; ignoring a file does not revoke its key.

## Scripts

| Command | What it does | Writes files |
| --- | --- | --- |
| `npm run dev` | Starts Vite on 127.0.0.1:5173 and the local AI adapter on 3001 (`scripts/dev.mjs`) | Vite cache only |
| `npm run typecheck` | `tsc -b` over `src/` | `tsconfig.tsbuildinfo` |
| `npm run lint` | ESLint over the project | No |
| `npm test` | Node tests: inference parity, formula, data provenance and checksum, API security, function isolation | No |
| `npm run build` | Type check, then production build | `dist/` |
| `npm run preview` | Serves `dist/` locally | No |
| `npm run test:browser` | Playwright tests against the dev server (workflows, exports, accessibility, layouts) | `test-results/` |
| `npm run test:production` | Playwright check of the built site; run `npm run build` first | `test-results/` |
| `npm run format` | Prettier | Rewrites source files |
| `npm run train` | Retrains the model with `ml/train.py` | Regenerates model and evaluation files |

Browser tests use the installed Google Chrome (`channel: "chrome"`).

## Environment variables

Only the optional AI function (`api/insights.mjs`) reads these. None is needed for exploration, prediction or scenarios.

| Variable | Purpose |
| --- | --- |
| `APP_ORIGIN` | Exact origin allowed to call the AI function. Required in production (HTTPS, no trailing slash); defaults to `http://127.0.0.1:5173` locally. |
| `GROQ_MODEL` | Groq model; defaults to `openai/gpt-oss-20b`. |
| `ALLOW_OWNER_AI` | `true` enables an owner-funded fallback key; keep `false` for public sites. |
| `GROQ_API_KEY` | Owner fallback key, used only with `ALLOW_OWNER_AI=true`. |
| `AI_ACCESS_TOKEN` | Token every owner-fallback request must send (at least 16 characters). |

## Source layout

`src/App.tsx` (routes, shared state, page titles), `src/pages/` (one module per page), `src/components.tsx` (shared controls), `src/Trend.tsx` and `src/chartTheme.ts` (charts), `src/csv.ts` (CSV export), `src/AIContext.tsx` and `src/AISettings.tsx` (personal key), `src/styles/` (design tokens and styles), `shared/inference.mjs` (validation, formula and model, shared with the API) and `public/theme-init.js` (theme before first paint). See [Code Layout](<../5. Project Development Phase/Code Layout.md>).

See [deployment and GitHub instructions](<DEPLOYMENT.md>), [demonstration](<DEMO.md>), [redesign verification](<../6. Project Testing/Redesign Verification.md>), [earlier verification](<../6. Project Testing/Performance Testing.md>) and [model card](<../7. Project Documentation/MODEL_CARD.md>).
