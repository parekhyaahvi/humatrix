/**
 * Plain-language definitions for the ⓘ tooltips. Grounded in the UNDP Human
 * Development Report 2025 technical notes and in how this app computes values.
 */
export type GlossaryKey =
  | "life_expectancy"
  | "expected_schooling"
  | "mean_schooling"
  | "gni_per_capita"
  | "goalposts"
  | "geometric_mean"
  | "log_income"
  | "hdi_cutoffs"
  | "iso3"
  | "hdi_rank"
  | "model_features"
  | "age_cohorts"
  | "model_vs_formula"
  | "training_range"
  | "local_sensitivity"
  | "shap_values"
  | "causal_forecast"
  | "confidence_interval";

export type GlossaryEntry = { term: string; summary: string };

export const glossary: Record<GlossaryKey, GlossaryEntry> = {
  life_expectancy: {
    term: "Life expectancy at birth",
    summary:
      "How many years a newborn would live if today's death rates stayed the same for their whole life. For the health index it is scaled between 20 years (0) and 85 years (1).",
  },
  expected_schooling: {
    term: "Expected years of schooling",
    summary:
      "How many years of school a child starting school now can expect to receive if current enrolment rates continue. It is capped at 18 years, roughly a master's degree.",
  },
  mean_schooling: {
    term: "Mean years of schooling",
    summary:
      "The average number of years of education that adults aged 25 and older have actually completed. For the education index it is scaled from 0 to 15 years.",
  },
  gni_per_capita: {
    term: "GNI per capita (constant 2021 PPP $)",
    summary:
      "Gross national income divided by population, in constant 2021 purchasing power parity dollars. That adjusts for inflation and for what money buys locally, so countries can be compared fairly.",
  },
  goalposts: {
    term: "Goalposts",
    summary:
      "Fixed minimum and maximum values set by UNDP for each indicator. The minimum is a \"natural zero\" and the maximum an aspirational target; they turn each indicator into an index from 0 to 1, capped at 1.",
  },
  geometric_mean: {
    term: "Geometric mean",
    summary:
      "The cube root of the three dimension indices multiplied together. Unlike a simple average, a high score in one dimension cannot fully make up for a low score in another.",
  },
  log_income: {
    term: "Natural logarithm of income (ln)",
    summary:
      "Income is log-transformed because each extra dollar matters less as income rises: going from $1,000 to $2,000 counts as much as going from $20,000 to $40,000.",
  },
  hdi_cutoffs: {
    term: "HDI development categories",
    summary:
      "Fixed UNDP thresholds: low below 0.550, medium 0.550–0.699, high 0.700–0.799 and very high 0.800 or above.",
  },
  iso3: {
    term: "ISO code",
    summary:
      "The three-letter country code from the ISO 3166-1 alpha-3 standard, such as IND for India or BRA for Brazil.",
  },
  hdi_rank: {
    term: "Rank",
    summary:
      "Position by HDI among the countries with a complete record in the selected year; tied values share a rank. It can differ from UNDP's published rank, which covers a different set of countries.",
  },
  model_features: {
    term: "Model features",
    summary:
      "The four indicators the trained machine-learning model takes as input: life expectancy, expected schooling, mean schooling and GNI per capita.",
  },
  age_cohorts: {
    term: "Age cohorts",
    summary:
      "Different population age groups. Expected schooling describes children entering school today; mean schooling describes adults aged 25 and older, so the two can move independently.",
  },
  model_vs_formula: {
    term: "Model estimate vs. formula",
    summary:
      "The model estimate comes from a trained machine-learning model that learned to reconstruct HDI. The formula reference is the exact UNDP geometric-mean calculation from the same inputs; any gap is model error.",
  },
  training_range: {
    term: "Training range",
    summary:
      "The lowest and highest value of each indicator seen while the model was trained. Inputs outside that range force the model to extrapolate, and its estimate may be unreliable.",
  },
  local_sensitivity: {
    term: "Local sensitivity",
    summary:
      "How much the estimate changes when one input is replaced by its training median while the other three stay fixed. It describes this model at these inputs only.",
  },
  shap_values: {
    term: "SHAP values",
    summary:
      "A game-theory method that shares a prediction fairly among all inputs, accounting for how they interact. The simpler one-at-a-time replacement used here is not SHAP and can mislead when inputs are correlated.",
  },
  causal_forecast: {
    term: "Causal forecast",
    summary:
      "A prediction of what would really happen if a policy changed. This page only shows a statistical association inside the model for a hypothetical set of inputs, not real-world cause and effect.",
  },
  confidence_interval: {
    term: "Confidence interval",
    summary:
      "A range that quantifies statistical uncertainty around an estimate. AI-written explanations cannot compute or guarantee one, so any range they mention should not be trusted.",
  },
};
