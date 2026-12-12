# Implemented public website design

HUMATRIX uses an editorial design system: warm paper and ink neutrals with flat, ruled surfaces, and one identity colour for each HDI dimension (teal for health, violet for education, orange for income) used consistently in bars, form groups and charts. HDI categories use a single neutral ramp. Headings use Newsreader and the interface uses Source Sans 3, both self-hosted. A triad SVG mark (three dimension nodes joining one index) is used in the interface and as the favicon. The permanent sidebar, workspace breadcrumbs, profile-style block and persistent internship badge remain removed. The earlier cyan identity described in older records was replaced in December 2026.

A compact sticky top navbar provides Home, Explore Data, HDI Predictor, Scenarios and Methodology, with AI Settings and theme controls. The mobile menu opens below the navbar and supports dismissal. Fluid page layouts, focus states, native dialog behavior and reduced-motion support are implemented; their responsive and automated accessibility checks are recorded in folder 6; automated results do not replace human review.

Home introduces the three dimensions and links directly to prediction and published data. Explore Data preserves exact country/year observations and explicit missing values. The predictor groups four inputs by dimension and distinguishes model estimates from the direct formula. Scenarios show baseline and edited values as hypothetical comparisons. Methodology explains existing measured results without inventing new evaluation.

AI Settings uses a masked personal-key field with show/hide, use/change/remove controls and connection feedback. Saving a key changes local memory only. Explicitly generating an explanation sends it to this site's serverless endpoint; the privacy notice states that the hosting server receives it. Refresh clears the key. Provider failures do not affect local HDI calculations.

CSS transitions and chart reveals are lightweight and respect reduced motion. The footer shows the brand, the data source and vintage, and a link to the methodology; the creator attribution line is not shown in the current interface (a December 2026 design decision). Existing hash routes, exports, input validation, stale-result warnings and scenario resets remain part of the implementation. Phase 2 screenshots are historical and do not represent this redesign.


## Phase 4 functional repair - 28 October 2026

Phase 4 repairs actual chart viewport sizing without redesigning the cyan interface. The selected year updates historical coverage; missing observations are explained rather than interpolated. Navigation, exports, numerical comparisons and personal-key controls are covered by the targeted current checks recorded in folder 6.

See the current verification record in `6. Project Testing` and the updated academic report in folder 7.


## HUMATRIX redesign - 4 December 2026

Page titles now match the navigation (Explore data, HDI predictor, Scenarios, Methodology, AI explanations); Home keeps its hero heading. Home adds a step-by-step walkthrough of the official HDI formula for the chosen country, built from the shared inference functions. Explore Data groups its filters, adds a sortable table with a rank column and a CSV export. The predictor shows the model estimate beside the formula reference with their difference, and uses a logarithmic slider for GNI per capita. Button, field and navigation wording is unchanged, and no feature was removed. Screenshots of the redesigned build are in folder 6 with the prefix `humatrix-`.
