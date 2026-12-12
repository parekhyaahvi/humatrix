import { Activity, Check, ArrowRight, Sparkles, Download } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Cell,
  ResponsiveContainer,
} from "recharts";
import {
  predict,
  sensitivity,
  validateInputs,
  formulaHDI,
  fields,
} from "../../shared/inference.mjs";
import {
  Panel,
  CountrySelect,
  IndicatorForm,
  Reset,
  Score,
  Notice,
  DimensionBars,
  DomainNotice,
  downloadJSON,
  number,
  signed,
} from "../components";
import type { Assets, Inputs } from "../types";
import useReducedMotion from "../useReducedMotion";
import InfoTooltip from "../InfoTooltip";
import { downloadCSV, toCSV } from "../csv";
import { axisProps, chartColors, formatEffect, formatTick, gridProps, chartAnimationMs } from "../chartTheme";
export default function Predictor({
  assets,
  country,
  presetYear,
  preset,
  onCountry,
  draft,
  setDraft,
  baseline,
  ran,
  onRun,
  onScenario,
  onInsights,
}: {
  assets: Assets;
  country: string;
  presetYear: number;
  preset: Inputs;
  onCountry: (id: string) => void;
  draft: Inputs;
  setDraft: (v: Inputs) => void;
  baseline: Inputs;
  ran: boolean;
  onRun: () => void;
  onScenario: () => void;
  onInsights: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const valid = !Object.keys(validateInputs(draft)).length;
  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const result = predict(assets.model, baseline);
  const formula = formulaHDI(baseline) as number;
  const gap = result - formula;
  const effects = sensitivity(assets.model, baseline);
  return (
    <>
      <div className="two-columns predictor-grid">
        <Panel
          title="Start with four indicators"
          eyebrow="01 / Inputs"
          action={
            <span className="panel-action-info">
              <span className="pill subtle">4 model features</span>
              <InfoTooltip id="model_features" />
            </span>
          }
        >
          <CountrySelect
            id="predict-country"
            countries={assets.countries}
            value={country}
            onChange={onCountry}
            label={`Load a published ${assets.dataset.years[1]} country preset`}
          />
          <p className="caption">
            Starting country:{" "}
            {assets.countries.find((c) => c.iso3 === country)?.country} /{" "}
            {presetYear}. Change any indicator below to experiment.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (valid) onRun();
            }}
            noValidate
          >
            <IndicatorForm input={draft} onChange={setDraft} prefix="predict" />
            <div className="form-actions">
              <button type="submit" className="button" disabled={!valid}>
                <Activity size={18} aria-hidden="true" />
                Calculate HDI estimate
              </button>
              <Reset onClick={() => setDraft({ ...preset })} />
            </div>
          </form>
          <p className="caption">
            Preset inputs are rounded to two decimals. Editing values creates a
            hypothetical set of indicators. Mean and expected schooling describe
            different age cohorts
            <InfoTooltip id="age_cohorts" /> and are validated independently.
          </p>
        </Panel>
        <Panel
          title="Your model result"
          eyebrow="02 / Estimate"
          className="result-panel"
        >
          <div aria-live="polite">
            <Score
              value={result}
              label={
                ran ? "Calculated ML estimate" : "Initial preset ML estimate"
              }
            />
            {dirty && (
              <Notice>
                Inputs have changed. Calculate again to update this result.
              </Notice>
            )}
            {ran && !dirty && (
              <p className="success-note">
                <Check size={16} aria-hidden="true" />
                Calculated from your current inputs
              </p>
            )}
          </div>
          <DimensionBars input={baseline} />
          <details className="chart-data">
            <summary>Review the four inputs used</summary>
            <dl className="indicator-summary">
              {fields.map((f) => (
                <div key={f.key}>
                  <dt>{f.label}</dt>
                  <dd>
                    {number(baseline[f.key as keyof Inputs], 2)} {f.unit}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
          <div className="estimate-compare">
            <div>
              <span className="term-label">
                Model estimate
                <InfoTooltip id="model_vs_formula" />
              </span>
              <strong>{result.toFixed(3)}</strong>
              <small>{assets.model.name}</small>
            </div>
            <div>
              <span>Formula reference</span>
              <strong>{formula.toFixed(3)}</strong>
              <small>Calculated directly from the same inputs</small>
            </div>
            <p>
              {Math.abs(gap) < 0.0005
                ? "The model and the formula agree to three decimals."
                : `The model is ${Math.abs(gap).toFixed(3)} ${gap > 0 ? "above" : "below"} the formula for these inputs.`}
            </p>
          </div>
          <DomainNotice model={assets.model} input={baseline} />
          <Notice>
            This model reconstructs HDI from its component indicators. It does
            not predict future country outcomes. The direct formula is the
            appropriate reference when all four inputs are known.
          </Notice>
          <div className="stack-actions">
            <button className="button secondary" onClick={onScenario}>
              Explore a scenario <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button className="button secondary" onClick={onInsights}>
              <Sparkles size={16} aria-hidden="true" />
              Explain this result
            </button>
          </div>
          <button
            className="text-button"
            onClick={() =>
              document.getElementById("predict-life_expectancy")?.focus()
            }
          >
            Adjust inputs & run again <ArrowRight size={16} aria-hidden="true" />
          </button>
          <div className="export-row" role="group" aria-labelledby="export-label">
            <span id="export-label">Export this result</span>
            <button
              className="text-button"
              onClick={() =>
                downloadJSON(
                  {
                    kind: "Model estimate",
                    model: assets.model.name,
                    input: baseline,
                    predictedHDI: result,
                    formulaReference: formula,
                  },
                  "hdi-model-result.json",
                )
              }
            >
              <Download size={16} aria-hidden="true" />
              Export result
            </button>
            <button
              className="text-button"
              onClick={() =>
                downloadCSV(
                  toCSV(
                    [...fields.map((f) => f.key), "model", "predicted_hdi", "formula_reference_hdi"],
                    [[
                      ...fields.map((f) => baseline[f.key as keyof Inputs]),
                      assets.model.name,
                      result,
                      formula,
                    ]],
                  ),
                  "hdi-model-result.csv",
                )
              }
            >
              <Download size={16} aria-hidden="true" />
              Download CSV
            </button>
          </div>
        </Panel>
      </div>
      <details className="technical-details">
        <summary>Explore model sensitivity & input effects</summary>
        <Panel
          title="How the model responds to your inputs"
          eyebrow="Local sensitivity"
        >
          <p className="panel-description">
            Each bar shows how the prediction changes when one current input is
            replaced with its training median
            <InfoTooltip id="local_sensitivity" />, keeping the other three fixed.
            Positive means the current value raises the estimate relative to
            that replacement.
          </p>
          <div className="two-columns">
            <div
              className="chart"
              role="figure"
              aria-label="One-feature replacement sensitivity, with exact values in the adjacent table"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={effects}
                  layout="vertical"
                  margin={{ left: 35, right: 25 }}
                >
                  <CartesianGrid horizontal={false} {...gridProps} />
                  <XAxis
                    type="number"
                    tickFormatter={formatTick}
                    {...axisProps}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={150}
                    axisLine={false}
                    {...axisProps}
                  />
                  <Tooltip formatter={formatEffect} />
                  <ReferenceLine x={0} stroke={chartColors.baseline} />
                  <Bar
                    isAnimationActive={!reducedMotion}
                    animationDuration={chartAnimationMs}
                    dataKey="value"
                    name="HDI difference"
                    radius={4}
                  >
                    {effects.map((e) => (
                      <Cell
                        key={e.key}
                        fill={e.value >= 0 ? chartColors.primary : chartColors.negative}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
          </div>
          <div>
            <div
              className="table-scroll"
              tabIndex={0}
              role="region"
              aria-label="Model sensitivity values"
            >
              <table>
                <thead>
                  <tr>
                    <th>Input used</th>
                    <th>Value</th>
                    <th>HDI effect</th>
                  </tr>
                </thead>
                <tbody>
                  {effects.map((e) => (
                    <tr key={e.key}>
                      <td>{e.name}</td>
                      <td>{number(baseline[e.key as keyof Inputs], 2)}</td>
                      <td>{signed(e.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="caption" style={{ textAlign: "left", marginTop: "8px", paddingLeft: "13px" }}>
              <div>These effects are neither SHAP values
              <InfoTooltip id="shap_values" /> nor additive contributions.
              Correlated indicators and unrealistic combinations can make them misleading. No causal interpretation.</div>
            </div>
          </div>
        </div>
        </Panel>
      </details>
    </>
  );
}