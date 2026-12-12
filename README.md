<div align="center">

<img src="8-Project-Demonstration/public/hdi-logo.svg" width="72" height="72" alt="HUMATRIX mark: three dimension nodes joining one index" />

<h1>HUMATRIX</h1>
<h3>Human Development Index analytics, estimation and explanation</h3>

<img src="https://readme-typing-svg.demolab.com?font=Outfit&amp;weight=600&amp;size=23&amp;duration=2700&amp;pause=1100&amp;color=1C1B18&amp;center=true&amp;vCenter=true&amp;width=790&amp;height=55&amp;lines=Explore+Analyze+Predict+Human+Development;Predict+HDI+with+Machine+Learning;Compare+Socioeconomic+Scenarios;Understand+Results+with+Groq+AI" alt="Animated typing: Explore global development, predict HDI, compare scenarios, and understand AI insights" />

<p><strong>⚛️ React 19</strong> · <strong>🔷 TypeScript</strong> · <strong>⚡ Vite 7</strong> · <strong>🐍 Python</strong> · <strong>🧠 Machine Learning</strong> · <strong>✨ Groq AI</strong> · <strong>☁️ Vercel-ready</strong></p>

<p><em>An accessible, evidence-first platform that makes human development data easier to explore and understand.</em></p>

</div>

---

**Contents:** [At a glance](#at-a-glance) · [Screenshots](#screenshots) · [About](#about-the-project) · [Features](#key-features) · [How HDI is calculated](#how-hdi-is-calculated-official-formula) · [Dataset](#dataset) · [Model and evaluation](#machine-learning-model-and-evaluation) · [Architecture](#architecture) · [Tech stack](#technology-stack) · [Run locally](#run-locally) · [AI key](#ai-explanations-use-your-own-groq-key) · [Testing](#testing-and-verification) · [Deployment](#vercel-deployment) · [Limitations](#limitations-and-responsible-interpretation) · [Structure](#project-structure)

## At a glance

| | |
| --- | --- |
| **Data** | UNDP Human Development Report 2025 · 193 countries · 5,940 complete country-years · 1990–2023 |
| **Model** | Linear regression on four indicators, chosen by country-separated validation · held-out MAE 0.0044, R² 0.9982 |
| **Runs** | Entirely in the browser; the only server code is an optional function for AI explanations |
| **Quality** | 22 Node tests and 35 browser tests, including automated WCAG 2.2 AA checks (axe-core) on every page in light and dark themes |
| **Demo** | No public demo link is recorded in this repository yet. The site runs locally in a few commands; see [Run locally](#run-locally). |

## Screenshots

Captured from the production build on 4 December 2026. More views are in [`6. Project Testing`](<6. Project Testing>).

| Home | Explore data |
| --- | --- |
| ![Home page with the published HDI profile for India](<6. Project Testing/humatrix-home.png>) | ![Explore data: HDI trend for Cyprus and China with the country profile](<6. Project Testing/humatrix-explore.png>) |
| **HDI predictor (dark)** | **Scenarios** |
| ![HDI predictor in the dark theme with grouped inputs and the model result](<6. Project Testing/humatrix-predictor-dark.png>) | ![Scenario comparison with changed life expectancy and schooling](<6. Project Testing/humatrix-scenarios.png>) |
| **Methodology (dark)** | **AI explanations** |
| ![Methodology page in the dark theme with held-out metrics](<6. Project Testing/humatrix-methodology-dark.png>) | ![AI explanations page before a personal key is added](<6. Project Testing/humatrix-ai-explanations.png>) |
| **Official formula walkthrough** | **Sortable country table with rank** |
| ![Step-by-step HDI formula for India](<6. Project Testing/humatrix-home-walkthrough.png>) | ![Country table sorted by HDI with rank, classification and export buttons](<6. Project Testing/humatrix-explore-table.png>) |

| Home (phone) | Explore (phone, dark) | Predictor (phone, dark) | AI Settings (phone) |
| --- | --- | --- | --- |
| ![Home at 390 px](<6. Project Testing/humatrix-home-mobile.png>) | ![Explore trend at 390 px, dark](<6. Project Testing/humatrix-explore-mobile-dark.png>) | ![Predictor result at 390 px, dark](<6. Project Testing/humatrix-predictor-mobile-dark.png>) | ![AI Settings dialog at 390 px](<6. Project Testing/humatrix-ai-settings-mobile.png>) |

## About the project

**HUMATRIX** is an interactive web application for exploring the **Human Development Index (HDI)**, comparing published country-level indicators, and estimating HDI using a trained machine learning model.

HDI summarizes three dimensions of human development:

- ❤️ **Health**: measured using life expectancy.
- 🎓 **Education**: measured using expected and mean years of schooling.
- 💠 **Standard of living**: measured using gross national income (GNI) per capita.

The platform brings together historical data, interactive visualizations, ML-based estimation, hypothetical scenario comparisons, and optional explanations generated through Groq.

> **Important:** The model estimates HDI using same-year indicators. It does **not** forecast future HDI or establish the causal effects of public policy. HDI can also be computed directly using its official formula, which is displayed separately in the application.

## Key features

| Feature | Description |
| --- | --- |
| 🏠 **Home** | Introduction to HDI and its three dimensions, a published country profile, the historical trend, and a step-by-step walkthrough of the official formula for any country. |
| 🌐 **Explore Data** | Filter by region, country and year, compare two countries over time, sort a ranked table of all countries, and export the visible rows as JSON or CSV. Missing years stay missing. |
| 🧠 **HDI Predictor** | Estimate HDI from four validated inputs (with a logarithmic income slider), see the model estimate beside the official formula, review sensitivity, and export as JSON or CSV. |
| 🔄 **Scenario Analysis** | Change indicators against the calculated baseline and compare the estimates and dimension indices; export the comparison as CSV. |
| 📊 **Methodology** | Model selection, held-out metrics, predicted-against-published scatter, permutation importance, the temporal check, a synthetic-data audit and stated limitations. |
| ✨ **AI explanations** | Optional plain-language explanations from Groq using your own API key; the server recalculates the numbers before asking. |
| 📱 **Design and accessibility** | One identity colour per HDI dimension, self-hosted fonts, light and dark themes, keyboard focus on every control, page titles and focus on navigation, and layouts for phones, tablets and desktops. |

## How HDI is calculated (official formula)

The **Human Development Index (HDI)** combines **health, education, and standard of living** into a single score between **0 and 1**. A higher value indicates higher average achievement across these three dimensions.

The official UNDP method has **two steps**: first convert indicators into comparable dimension indices, then take their **geometric mean**.

### Step 1: Normalize the indicators

The UNDP Human Development Report 2025 uses these reference minimums and maximums (*goalposts*):

| Dimension | Indicator | Minimum | Maximum |
| --- | --- | ---: | ---: |
| ❤️ Health | Life expectancy at birth (years) | 20 | 85 |
| 🎓 Education | Expected years of schooling | 0 | 18 |
| 🎓 Education | Mean years of schooling | 0 | 15 |
| 💠 Standard of living | GNI per capita (2021 PPP $) | 100 | 75,000 |

**❤️ Health index**: normalize life expectancy (LE):

$$
I_{\text{Health}} = \frac{LE - 20}{85 - 20}
$$

**🎓 Education index**: normalize expected years of schooling (EYS) and mean years of schooling (MYS), then average them:

$$
I_{\text{Education}} = \frac{1}{2}\left(\frac{EYS}{18} + \frac{MYS}{15}\right)
$$

**💠 Income index**: normalize GNI per capita using a natural logarithm:

$$
I_{\text{Income}} = \frac{\ln(GNI_{pc}) - \ln(100)}{\ln(75000) - \ln(100)}
$$

The logarithm reflects **diminishing returns**: an extra dollar of income has a smaller effect on the index at higher income levels. UNDP applies the defined goalposts when constructing indices.

### Step 2: Combine the three dimensions

The final HDI is the **geometric mean**, not the arithmetic average:

$$
\boxed{HDI = \left(I_{\text{Health}} \times I_{\text{Education}} \times I_{\text{Income}}\right)^{1/3}}
$$

### 🔍 Worked example: Benin (2023)

The UNDP 2025 technical note gives this **published example**, using rounded input values:

| Indicator | Value |
| --- | ---: |
| Life expectancy | 60.8 years |
| Expected years of schooling | 10.4 years |
| Mean years of schooling | 3.2 years |
| GNI per capita | 3,806 (2021 PPP $) |

1. **Health index:** `(60.8 − 20) / 65` ≈ **0.628**
2. **Education index:** `[(10.4 / 18) + (3.2 / 15)] / 2` ≈ **0.396**
3. **Income index:** `[ln(3806) − ln(100)] / [ln(75000) − ln(100)]` ≈ **0.550**
4. **Final HDI:** `(0.628 × 0.396 × 0.550)^(1/3)` ≈ **0.515**

**What does 0.515 mean?** Under the standard HDI classification thresholds, it falls in the *low human development* range.

| HDI range | Classification |
| --- | --- |
| 0.800–1.000 | Very high human development |
| 0.700–0.799 | High human development |
| 0.550–0.699 | Medium human development |
| Below 0.550 | Low human development |

The website's Home page shows the same four steps with the published indicators of any country you choose. The project's Node tests check the formula against this Benin example.

> **Official formula vs. machine learning:** The formula above **calculates HDI directly** from its defined components. This project's **Linear Regression model estimates HDI** from data. The website shows the two approaches separately so visitors can understand and compare them. Neither method, by itself, predicts future economic or policy outcomes.

**Methodology:** [UNDP Human Development Report 2025, Technical Note 1](https://hdr.undp.org/sites/default/files/2025_HDR/hdr2025_technical_notes.pdf).

## Dataset

| | |
| --- | --- |
| **Source** | [UNDP HDR 2025 composite indices, complete time series (CSV)](https://hdr.undp.org/sites/default/files/2025_HDR/HDR25_Composite_indices_complete_time_series.csv) |
| **Pinned copy** | `8-Project-Demonstration/data/raw/undp_hdr2025.csv`, SHA-256 `61ed82e5b66c88dfca8ff9fac775c63981ecab6a254862af97acacc41c143117` (checked by the Node tests; `.gitattributes` keeps its bytes exact) |
| **Coverage** | 193 countries, 1990–2023, 5,940 complete country-years |
| **Exclusions** | 622 incomplete country-years; regional and development-group aggregates |
| **Indicators** | Life expectancy, expected schooling, mean schooling, GNI per capita (constant 2021 PPP $) and published HDI |

The snapshot is fixed: it does not update automatically, and it contains UNDP's revised historical estimates rather than values as first published. Missing country-years are shown as missing; they are never filled in. Provenance and preprocessing are documented in the [model card](<7. Project Documentation/MODEL_CARD.md>).

## Machine learning model and evaluation

Four regressors were trained on the same four indicators, with GNI per capita log-transformed. Countries, not rows, were split into groups so that no country appears in more than one set (outer split seed 42, inner seed 43).

| Set | Countries | Country-years |
| --- | ---: | ---: |
| Training | 115 | 3,611 |
| Validation | 39 | 1,178 |
| Test (held out) | 39 | 1,151 |

**Model selection** used validation MAE only:

| Algorithm | Validation MAE |
| --- | ---: |
| **Linear regression (selected)** | **0.0041** |
| Extra Trees | 0.0042 |
| Random forest | 0.0080 |
| Decision tree | 0.0154 |

The selected model was refitted on training plus validation data and evaluated once on the held-out countries:

| Evaluation | MAE | RMSE | R² |
| --- | ---: | ---: | ---: |
| Held-out countries | 0.0044 | 0.0067 | 0.9982 |
| Official formula on the same rows (reference) | 0.00025 | 0.00029 | 0.99999 |
| Temporal check: train to 2018, test 2019–2023 | 0.0043 | 0.0067 | 0.9980 |

**How to read these numbers:** HDI is defined by these same four indicators, so a high score measures how well the model reconstructs a known index, not forecasting skill. The direct formula is more accurate, and the app always shows it next to the model estimate. R² is not a percentage accuracy.

The model is exported as coefficients and evaluated in JavaScript in the browser; 1,407 Python reference predictions match the JavaScript results to within 1e-12. Full details are in the [model card](<7. Project Documentation/MODEL_CARD.md>).

## Architecture

```mermaid
flowchart LR
    TRAIN["ml/train.py<br/>offline training"] --> DATA[("public/data/*.json<br/>observations, model, evaluation")]
    DATA --> UI["React website<br/>src/"]
    UI --> INF["shared/inference.mjs<br/>validation, formula, model"]
    KEY["Personal Groq key<br/>tab memory only"] -.->|"sent only when you ask"| API
    UI -->|"indicators and question"| API["api/insights.mjs<br/>Vercel Node function"]
    API --> INF
    API --> GROQ["Groq API"]
```

- **Everything numerical runs in the browser.** Data, model coefficients and evaluation results are static JSON files; predictions, the formula, scenarios and sensitivity use `shared/inference.mjs`.
- **The AI function is optional.** It checks the request origin, size and inputs, recalculates the numbers with the same inference module (it never trusts values from the browser), and passes only that grounded context to Groq.
- **The personal key never leaves memory except for an explicit request.** It is not written to browser storage, URLs or logs, and refreshing the tab clears it.
- More detail: [Solution Architecture](<3. Project Design Phase/Solution Architecture.md>) and [Code Layout](<5. Project Development Phase/Code Layout.md>).

## Technology stack

| Area | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 7 |
| **UI and visualization** | Token-based CSS (Tailwind preflight), Recharts, Lucide icons, self-hosted Newsreader and Source Sans 3 fonts |
| **Data and model development** | Python, Pandas, NumPy, scikit-learn |
| **Inference** | JavaScript model inference shared by the website and the API |
| **Optional AI explanations** | Groq API via a Vercel serverless function |
| **Testing** | TypeScript checks, ESLint, Node test runner, Playwright with axe-core accessibility checks |
| **Hosting target** | Vercel |

The active application **does not require Flask, MySQL, Render, or a permanently running backend** for HDI predictions.

## Run locally

**Requirements:** Node.js 24.x and npm. Python is only needed to retrain the model.

```powershell
git clone https://github.com/meenamahanth/HDI-Prediction-Analytics-System.git
cd HDI-Prediction-Analytics-System
cd "8-Project-Demonstration"
npm ci
npm run dev
```

Open **http://127.0.0.1:5173** in your browser. Exploration, prediction and scenarios need no configuration or API key.

### Environment variables

These are read only by the optional AI function (`api/insights.mjs`). Locally, `npm run dev` loads them from `8-Project-Demonstration/.env` if that file exists; copy `.env.example` to start one. Never prefix them with `VITE_`, which would expose them to the browser.

| Variable | Purpose | Guidance |
| --- | --- | --- |
| `APP_ORIGIN` | The only origin allowed to call the AI function | Required in production: the exact HTTPS address of the site, with no trailing slash. Defaults to `http://127.0.0.1:5173` locally. |
| `GROQ_MODEL` | Groq model used for explanations | Optional; defaults to `openai/gpt-oss-20b`. |
| `ALLOW_OWNER_AI` | Enables an owner-funded fallback key | Keep `false` for a public site, so visitors use their own keys. |
| `GROQ_API_KEY` | Owner fallback key | Only with `ALLOW_OWNER_AI=true`; not needed for bring-your-own-key. |
| `AI_ACCESS_TOKEN` | Token that each owner-fallback request must present | Only with `ALLOW_OWNER_AI=true`; at least 16 characters. |

### Useful commands

Run from the `8-Project-Demonstration` folder:

```powershell
npm run dev              # Start the website and the local AI adapter
npm run typecheck        # Validate TypeScript
npm run lint             # Lint source and test files
npm test                 # Node tests: inference parity, formula, data provenance, API security
npm run build            # Production build in dist/
npm run test:browser     # Playwright browser tests, including accessibility checks
npm run test:production  # Check the built site (run after npm run build)
```

## AI explanations: use your own Groq key

Groq is **optional**. The data explorer, predictions, and scenario analysis work without a key.

1. Obtain a Groq API key from your Groq account.
2. Click the **🔑 key icon** in the website's top navigation.
3. Enter the key in **AI Settings** and choose **Use key for this tab**.
4. Request an explanation from a prediction or scenario result.
5. Change or remove the key whenever needed.

**Privacy:** The key is held in the current browser tab's memory and is sent to the site's serverless endpoint only for an AI request. The serverless endpoint receives it to contact Groq. Enter keys only on websites you trust; do not put keys in GitHub commits, screenshots, or public environment variables.

AI responses may be unavailable if a key is invalid, rate-limited, or the provider is unavailable. Core ML inference continues to work independently.

## Testing and verification

Latest full run (4 December 2026, Node.js 24.15.0, Chrome 158):

| Check | Result |
| --- | --- |
| Type check and lint | Passed |
| Node tests | 22 of 22 passed (including 1,407 Python/JavaScript parity cases) |
| Production build | Passed |
| Browser tests | 35 of 35 passed |
| Production-build test | 1 of 1 passed |

The browser tests cover the main workflows, exports, error and retry states, personal-key handling, chart rendering at phone and desktop sizes, keyboard focus, and axe-core accessibility checks on every page in both themes. Results, screenshots and limits are recorded in [Redesign Verification](<6. Project Testing/Redesign Verification.md>). Automated checks run in Chrome and do not replace testing with assistive technology.

## Vercel deployment

Connect the GitHub repository to a new Vercel project with these settings:

| Setting | Value |
| --- | --- |
| **Framework** | Vite |
| **Root Directory** | `8-Project-Demonstration` |
| **Install Command** | `npm ci` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

Set `APP_ORIGIN` to the deployed HTTPS address and keep `ALLOW_OWNER_AI=false` if visitors must supply their own keys. A shared `GROQ_API_KEY` is **not required** for bring-your-own-key access. Step-by-step instructions are in [DEPLOYMENT.md](<8-Project-Demonstration/DEPLOYMENT.md>).

> **Deployment status:** The repository is configured for Vercel. No public deployment URL is recorded here; a deployment should be tested separately after it goes live.

## Limitations and responsible interpretation

- The dataset is a fixed historical snapshot, not a continuously updated live feed.
- Same-year HDI reconstruction is not the same as forecasting future national development.
- Scenario results show how the model responds to changed inputs; they do not demonstrate causation or predict the effect of any policy.
- Missing observations are never replaced with invented values.
- HDI is a national average; it does not capture inequality within a country or every aspect of people's lives.
- AI explanations may be incorrect and must not replace the verified numerical results.
- Automated accessibility and browser checks ran in Chrome only.

## Project structure

The repository preserves eight numbered folders for the internship project lifecycle:

```text
HDI-Prediction-Analytics-System/
├── 1. Brainstorming & Ideation/
├── 2. Requirement Analysis/
├── 3. Project Design Phase/
├── 4. Project Planning Phase/
├── 5. Project Development Phase/
├── 6. Project Testing/          # Verification records and screenshots
├── 7. Project Documentation/    # Report, presentation and model card
├── 8-Project-Demonstration/     # The application
│   ├── api/           # Optional Groq API function
│   ├── ml/            # Python ML training workflow
│   ├── public/        # Static assets, data and model files
│   ├── shared/        # Shared inference logic
│   ├── src/           # React application
│   ├── tests/         # Node and browser tests
│   └── package.json
└── README.md
```

---

<div align="center">

<h3>💠 Making human development data easier to understand</h3>

</div>
