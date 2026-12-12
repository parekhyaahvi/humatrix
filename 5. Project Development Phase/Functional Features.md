# Implemented functional features

- Home: published country profile, dataset coverage, the three dimensions, historical trend and a step-by-step walkthrough of the official HDI formula for the chosen country.
- Explore Data: country/year/region selectors, source-backed summaries, historical comparison, category/search filters, a sortable country table with rank, exact indicator/trend tables and filtered JSON and CSV export.
- Predictor: country presets, editable numeric inputs and sliders (logarithmic for GNI per capita), validation, real estimate/category, formula reference with the difference stated, dimensions, input summary, feature sensitivity, range warning and JSON/CSV result export.
- Scenarios: current baseline, independent edited indicators, baseline/scenario predictions, HDI point difference, dimension chart/table, CSV export and reset.
- AI explanations: contextual questions, optional comparison context, a personal Groq key configured in AI Settings, server-recomputed evidence and explicit loading/error states. Core results remain available when AI fails.
- Methodology: validation candidates, selected-model country holdout metrics, scatter evidence, permutation importance, preprocessing, temporal diagnostic and synthetic audit.
- Shared interface: HUMATRIX design system, triad SVG mark/favicon, top navbar, mobile dropdown, hash refresh with page titles and focus management, light/dark preference that follows the system until chosen, keyboard focus, chart alternatives and a recoverable error panel if a page fails.

Accounts, database history, admin dashboards, PDF/Excel report exports, policy prescriptions and deployed status are not current features. Their original implementations or claims remain historical. Current export formats are JSON and CSV.

## Current Phase 3 interface

Home introduces HDI with an editorial hero, three dimensions, source-backed statistics and historical data. Guided predictor fieldsets, comparison panels, contextual AI, metric definitions and reduced-motion transitions share the same design system. The permanent sidebar and profile-style presentation are removed. The footer shows the brand, data source and vintage, and a methodology link; it no longer carries a creator attribution line (December 2026).

AI Settings supports masked entry, show/hide, use/change/remove and connection feedback. The key stays in active-tab memory and is sent to this site's endpoint only for an explicit AI operation. Refresh clears it. The hosting server receives the key; visitors should use only websites they trust. Public visitors do not need an owner access code. Completed functional checks and historical browser evidence are summarized in [verification](<../6. Project Testing/Performance Testing.md>). See the [current demonstration](<../8-Project-Demonstration/DEMO.md>).


## Phase 4 functional repair - 28 October 2026

Year selection now changes both the historical plot and observed indicator summaries. Missing values never become fabricated zero points or interpolated lines. The exact-value table and source link accompany the plot. Current verification covers numerical exports, invalid inputs, baseline/scenario reset, visible chart surfaces, keyboard/mobile controls, theme switching and personal-key states.

See the current verification record in `6. Project Testing` and the updated academic report in folder 7.


## HUMATRIX redesign - 4 December 2026

The feature list above reflects the redesigned website. All earlier features remain; the additions are the formula walkthrough, the sortable table with rank, CSV exports, the logarithmic GNI slider, page titles and focus on navigation, and the error panel. Verification is in [Redesign Verification](<../6. Project Testing/Redesign Verification.md>).
