import { ArrowRight, Download, Sparkles } from "lucide-react";
import { downloadCSV, toCSV } from "../csv";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  predict,
  dimensions,
  validateInputs,
  fields,
} from "../../shared/inference.mjs";
import {
  Notice,
  Panel,
  Reset,
  IndicatorForm,
  Badge,
  DomainNotice,
  number,
  signed,
  signedNumber,
} from "../components";
import type { Assets, Inputs } from "../types";
import useReducedMotion from "../useReducedMotion";
import InfoTooltip from "../InfoTooltip";
import { axisProps, chartColors, formatHDI, gridProps, chartAnimationMs } from "../chartTheme";
export default function Scenarios({
  assets,
  baseline,
  scenario,
  setScenario,
  onBaseline,
  onInsights,
}: {
  assets: Assets;
  baseline: Inputs;
  scenario: Inputs;
  setScenario: (v: Inputs) => void;
  onBaseline: () => void;
  onInsights: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const valid = !Object.keys(validateInputs(scenario)).length;
  const base = predict(assets.model, baseline);
  const updated = valid ? predict(assets.model, scenario) : null;
  const bars = dimensions(baseline).map((d, i) => ({
    name: d.name,
    Baseline: d.value,
    Scenario: valid ? dimensions(scenario)[i].value : 0,
  }));
  return (
    <>
      <Notice>
        Hypothetical model comparison, not a causal forecast
        <InfoTooltip id="causal_forecast" />. The baseline is
        the last calculated predictor inputs (or the initial country preset).
        Changing it resets this scenario.
      </Notice>
      <div className="two-columns scenario-grid">
        <Panel
          title="Change the indicators"
          eyebrow="Scenario inputs"
          action={<Reset onClick={() => setScenario({ ...baseline })} />}
        >
          <IndicatorForm
            input={scenario}
            onChange={setScenario}
            prefix="scenario"
          />
          <button className="text-button" onClick={onBaseline}>
            Edit the baseline in HDI predictor <ArrowRight size={16} aria-hidden="true" />
          </button>
        </Panel>
        <div className="scenario-results">
          <div className="scenario-score-grid">
            <div className="stat-card">
              <span>Baseline estimate</span>
              <strong>{base.toFixed(3)}</strong>
              <Badge value={base} />
            </div>
            <div className="stat-card highlighted">
              <span>Scenario estimate</span>
              <strong className="result-change" key={updated}>{updated?.toFixed(3) ?? "—"}</strong>
              {updated !== null && <Badge value={updated} />}
            </div>
          </div>
          <div className="delta-card" aria-live="polite">
            <span>Change in predicted HDI</span>
            <strong className="result-change" key={updated}>
              {updated === null ? "Enter valid inputs" : signed(updated - base)}
            </strong>
            <p>
              {updated === null
                ? "Resolve the highlighted inputs to compare."
                : updated === base
                  ? "The model returns the same estimate for these inputs."
                  : `The model estimate is ${updated > base ? "higher" : "lower"} by ${Math.abs(updated - base).toFixed(4)} HDI points. This does not establish that a policy would cause this change.`}
            </p>
            <p className="caption">
              Change is computed from unrounded estimates, so it can differ
              slightly from subtracting the rounded values above.
            </p>
          </div>
          <Panel title="Compare the three dimensions">
            {valid ? (
              <div
                className="chart"
                role="figure"
                aria-label="Baseline and scenario dimension indices. Exact values in the table below."
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bars} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid vertical={false} {...gridProps} />
                    <XAxis dataKey="name" {...axisProps} />
                    <YAxis domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} axisLine={false} {...axisProps} />
                    <Tooltip formatter={formatHDI} />
                    <Legend iconType="square" />
                    <Bar
                      isAnimationActive={!reducedMotion}
                      animationDuration={chartAnimationMs}
                      dataKey="Baseline"
                      fill={chartColors.baseline}
                      radius={[2, 2, 0, 0]}
                    />
                    <Bar
                      isAnimationActive={!reducedMotion}
                      animationDuration={chartAnimationMs}
                      dataKey="Scenario"
                      fill={chartColors.primary}
                      radius={[2, 2, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <Notice>
                Correct the invalid scenario inputs to view the dimension
                comparison.
              </Notice>
            )}
          </Panel>
          {valid && <DomainNotice model={assets.model} input={scenario} />}
        </div>
      </div>
      <Panel
        title="Your scenario, side by side"
        action={
          <div className="panel-actions">
            <button
              className="button secondary"
              disabled={!valid}
              onClick={onInsights}
            >
              <Sparkles size={16} aria-hidden="true" />
              Explain comparison
            </button>
            <button
              className="button secondary"
              disabled={!valid}
              onClick={() =>
                downloadCSV(
                  toCSV(
                    ["indicator", "unit", "baseline", "scenario", "change"],
                    [
                      ...fields.map((f) => {
                        const k = f.key as keyof Inputs;
                        return [f.label, f.unit, baseline[k], scenario[k], scenario[k] - baseline[k]];
                      }),
                      ...bars.map((d) => [
                        `${d.name} index`,
                        "index (0-1)",
                        d.Baseline,
                        d.Scenario,
                        d.Scenario - d.Baseline,
                      ]),
                      ["Predicted HDI", "index (0-1)", base, updated, updated === null ? null : updated - base],
                    ],
                  ),
                  "hdi-scenario-comparison.csv",
                )
              }
            >
              <Download size={16} aria-hidden="true" />
              Download CSV
            </button>
          </div>
        }
      >
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Baseline and scenario comparison"
        >
          <table>
            <thead>
              <tr>
                <th>Indicator</th>
                <th>Baseline</th>
                <th>Scenario</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              {fields.map((f) => (
                <tr key={f.key}>
                  <td>
                    {f.label} <small>{f.unit}</small>
                  </td>
                  <td>{number(baseline[f.key as keyof Inputs], 2)}</td>
                  <td>
                    {valid ? number(scenario[f.key as keyof Inputs], 2) : "—"}
                  </td>
                  <td>
                    {valid
                      ? signedNumber(
                          scenario[f.key as keyof Inputs] -
                            baseline[f.key as keyof Inputs],
                        )
                      : "—"}
                  </td>
                </tr>
              ))}
              {bars.map((d) => (
                <tr key={d.name}>
                  <td>{d.name} index</td>
                  <td>{d.Baseline.toFixed(3)}</td>
                  <td>{valid ? d.Scenario.toFixed(3) : "—"}</td>
                  <td>{valid ? signed(d.Scenario - d.Baseline) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
