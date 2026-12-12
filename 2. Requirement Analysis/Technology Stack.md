# Current technology stack

| Layer | Technology | Role |
| --- | --- | --- |
| Interface | React 19, TypeScript, Vite 7 | Public website, hash routes and shared prediction state |
| Design | Tailwind 4 preflight and token-based custom CSS (`src/styles/`) | HUMATRIX light/dark themes, type scale, responsive layouts and focus styles |
| Typography | Newsreader and Source Sans 3 (OFL-1.1, `@fontsource-variable`), self-hosted | Display and interface type served from the site, compatible with the `font-src 'self'` policy |
| Branding / motion | Triad SVG mark, CSS transitions, reduced-motion hook, pre-paint theme script | Shared favicon/brand, lightweight interaction effects and no light flash in dark mode |
| Charts / icons | Recharts and Lucide | Interactive analytical charts, controls and tabular alternatives |
| Training | Python, NumPy, Pandas, scikit-learn | Existing reproducible regression experiment; unchanged in Phase 3 |
| Inference | Exported estimator JSON and shared JavaScript | Genuine browser/API calculations without a persistent ML server |
| AI | Groq via Vercel Node function | Explicit request-scoped personal key; default openai/gpt-oss-20b |
| Credential state | Browser-tab memory | Key replacement/removal and refresh clearing; no storage persistence |
| Existing validation tools | TypeScript, ESLint, Node test, Playwright, axe | Preserved tooling and prior evidence; not run for Phase 3 |
| Hosting | Vercel static output and Node API | Root 8-Project-Demonstration, output dist |

Exact package versions remain in package-lock.json and ml/requirements.txt. No additional animation library or package installation is needed for this redesign. Linear regression remains the selected model; Flask, SQLAlchemy, MySQL, Docker and Render belong to the preserved archive.

## HUMATRIX redesign - 4 December 2026

The only packages added were `@fontsource-variable/newsreader` 5.3.0 and `@fontsource-variable/source-sans-3` 5.3.1, pinned exactly. No framework, chart library or UI kit was added. The validation tools above were run for the redesign; see [Redesign Verification](<../6. Project Testing/Redesign Verification.md>).
