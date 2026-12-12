export type Inputs = {
  life_expectancy: number;
  expected_schooling: number;
  mean_schooling: number;
  gni_per_capita: number;
};
export type Country = Inputs & {
  iso3: string;
  country: string;
  region: string;
  year: number;
  hdi: number;
  history: { year: number; hdi: number }[];
};
export type Model = {
  schemaVersion: number;
  name: string;
  kind: string;
  features: (keyof Inputs)[];
  medians: Inputs;
  ranges: Record<keyof Inputs, [number, number]>;
  trees?: unknown[];
};
/** Every routable page. The hash (#overview, #explore, …) must be one of these. */
export type PageId = "overview" | "explore" | "predict" | "scenarios" | "insights";
/** Dataset facts the pages display, read from public/data/evaluation.json. */
export type DatasetSummary = {
  dataset: string;
  source: string;
  rows: number;
  years: number[];
};
export type Assets = {
  countries: Country[];
  model: Model;
  dataset: DatasetSummary;
};
