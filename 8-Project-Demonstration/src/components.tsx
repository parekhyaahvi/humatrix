import { ArrowUpRight, Info, RotateCcw } from "lucide-react";
import {
  fields,
  validateInputs,
  category,
  dimensions,
  outOfDomain,
} from "../shared/inference.mjs";
import type { Country, Inputs, Model } from "./types";
import type { ReactNode } from "react";
import DimensionGlyph, { dimensionKey } from "./DimensionGlyph";
import type { Dimension } from "./DimensionGlyph";
import InfoTooltip from "./InfoTooltip";

// Fixed decimals so right-aligned figures line up in tables (18.70 above 18.85).
export const number = (v: number, digits = 0) =>
  v.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
export const signed = (v: number) => `${v >= 0 ? "+" : ""}${v.toFixed(4)}`;
/** Signed change at fixed decimals, e.g. +1.20 or -0.35; rounding never shows "-0.00". */
export const signedNumber = (v: number, digits = 2) => {
  const value = Math.abs(v) < 0.5 / 10 ** digits ? 0 : v;
  return `${value >= 0 ? "+" : ""}${number(value, digits)}`;
};
export function Panel({
  title,
  eyebrow,
  action,
  children,
  className = "",
}: {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading">
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
export function CountrySelect({
  countries,
  value,
  onChange,
  label = "Country",
  id,
}: {
  countries: Country[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  id: string;
}) {
  return (
    <label className="select-label" htmlFor={id}>
      {label}
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {[...countries]
          .sort((a, b) => a.country.localeCompare(b.country))
          .map((c) => (
            <option key={c.iso3} value={c.iso3}>
              {c.country}
            </option>
          ))}
      </select>
    </label>
  );
}
export function Badge({ value }: { value: number }) {
  return (
    <span
      className={`badge category-${category(value).toLowerCase().replace(" ", "-")}`}
    >
      <i aria-hidden="true" />
      {category(value)} development
    </span>
  );
}
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="notice">
      <Info size={16} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
export function IndicatorForm({
  input,
  onChange,
  prefix,
}: {
  input: Inputs;
  onChange: (input: Inputs) => void;
  prefix: string;
}) {
  const errors = validateInputs(input) as Record<string, string>;
  return (
    <div className="indicator-fields">
      {indicatorGroups.map((group) => (
        <fieldset
          className="indicator-group"
          data-dim={group.dimension}
          key={group.name}
        >
          <legend>
            <DimensionGlyph dimension={group.dimension} size={22} />
            {group.name}
          </legend>
          <div className="group-fields">
            {fields
              .filter((f) => group.keys.includes(f.key))
              .map((f) => {
                const key = f.key as keyof Inputs;
                const error = errors[key];
                const value = input[key];
                const isIncome = key === "gni_per_capita";
                return (
                  <div className="indicator-field" key={key}>
                    <div className="field-heading">
                      <div className="field-label">
                        <label htmlFor={`${prefix}-${key}`}>{f.label}</label>
                        <InfoTooltip id={key} />
                      </div>
                      <span>{f.unit}</span>
                    </div>
                    <input
                      id={`${prefix}-${key}`}
                      type="number"
                      min={f.min}
                      max={f.max}
                      step="any"
                      value={Number.isFinite(input[key]) ? input[key] : ""}
                      aria-invalid={!!error}
                      aria-describedby={`${prefix}-${key}-hint`}
                      onChange={(e) =>
                        onChange({
                          ...input,
                          [key]:
                            e.target.value === ""
                              ? NaN
                              : Number(e.target.value),
                        })
                      }
                    />
                    {isIncome ? (
                      // HDI uses log income, so the slider moves on a log scale.
                      // The number field and the stored value stay in dollars.
                      <input
                        aria-label={`${f.label} slider`}
                        aria-valuetext={sliderText(key, value)}
                        type="range"
                        min={0}
                        max={LOG_STEPS}
                        step={1}
                        value={logPosition(value, f.min, f.max)}
                        onChange={(e) =>
                          onChange({
                            ...input,
                            [key]: logValue(Number(e.target.value), f.min, f.max),
                          })
                        }
                      />
                    ) : (
                      <input
                        aria-label={`${f.label} slider`}
                        aria-valuetext={sliderText(key, value)}
                        type="range"
                        min={f.min}
                        max={f.max}
                        step={f.step}
                        value={Number.isFinite(value) ? value : f.min}
                        onChange={(e) =>
                          onChange({ ...input, [key]: Number(e.target.value) })
                        }
                      />
                    )}
                    {isIncome && (
                      <div className="slider-ticks" aria-hidden="true">
                        <span>$100</span>
                        <span>$1,000</span>
                        <span>$10,000</span>
                        <span>$200,000</span>
                      </div>
                    )}
                    {/* Polite live region: the switch from hint to error (and back) is announced. */}
                    <p
                      id={`${prefix}-${key}-hint`}
                      className={error ? "field-error" : "field-hint"}
                      aria-live="polite"
                    >
                      {error || f.description}
                    </p>
                  </div>
                );
              })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
const indicatorGroups: { name: string; dimension: Dimension; keys: string[] }[] = [
  { name: "Health", dimension: "health", keys: ["life_expectancy"] },
  { name: "Education", dimension: "education", keys: ["expected_schooling", "mean_schooling"] },
  { name: "Standard of living", dimension: "income", keys: ["gni_per_capita"] },
];

// Log-scale slider for GNI per capita. Positions 0..LOG_STEPS map to ln(min)..ln(max).
const LOG_STEPS = 1000;
export function logPosition(value: number, min: number, max: number) {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const share = (Math.log(value) - Math.log(min)) / (Math.log(max) - Math.log(min));
  return Math.round(Math.max(0, Math.min(1, share)) * LOG_STEPS);
}
export function logValue(position: number, min: number, max: number) {
  const raw = Math.exp(
    Math.log(min) + ((Math.log(max) - Math.log(min)) * position) / LOG_STEPS,
  );
  // Whole dollars below $1,000 so every keyboard step still moves; $10 above.
  const rounded = raw < 1000 ? Math.round(raw) : Math.round(raw / 10) * 10;
  return Math.max(min, Math.min(max, rounded));
}
function sliderText(key: keyof Inputs, value: number) {
  if (!Number.isFinite(value)) return "Not set";
  return key === "gni_per_capita"
    ? `$${Math.round(value).toLocaleString("en-US")}`
    : `${value.toLocaleString("en-US", { maximumFractionDigits: 2 })} years`;
}

export function DimensionBars({ input }: { input: Inputs }) {
  return (
    <div className="dimension-bars">
      {dimensions(input).map((d) => (
        <div key={d.name} data-dim={dimensionKey(d.name)}>
          <div>
            <span>
              <DimensionGlyph dimension={dimensionKey(d.name)} size={18} />
              {d.name}
            </span>
            <strong>{d.value.toFixed(3)}</strong>
          </div>
          <div className="bar-track">
            <span style={{ width: `${d.value * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
export function Score({
  value,
  label = "Model estimate",
}: {
  value: number;
  label?: string;
}) {
  return (
    <div className="score result-change" key={value}>
      <span className="eyebrow">{label}</span>
      <div className="score-number">
        {value.toFixed(3)}
        <span>/ 1.000</span>
      </div>
      <div className="badge-row">
        <Badge value={value} />
        <InfoTooltip id="hdi_cutoffs" />
      </div>
      <div className="score-scale">
        <i style={{ left: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
      </div>
      <div className="scale-labels">
        {[0, 0.55, 0.7, 0.8, 1].map((v) => (
          <span key={v} style={{ left: `${v * 100}%` }}>
            {v === 0 || v === 1 ? v.toFixed(1) : v.toFixed(2)}
          </span>
        ))}
      </div>
    </div>
  );
}
export function DomainNotice({
  model,
  input,
}: {
  model: Model;
  input: Inputs;
}) {
  const outside = outOfDomain(model, input);
  return outside.length ? (
    <Notice>
      Outside training range
      <InfoTooltip id="training_range" />: {outside.join(", ")}. Extrapolation is unreliable;
      this estimate may be misleading. Predictions are bounded to the HDI
      interval [0, 1].
    </Notice>
  ) : null;
}
export function Reset({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="button secondary" onClick={onClick}>
      <RotateCcw size={16} aria-hidden="true" />
      Reset
    </button>
  );
}
export function SourceLink() {
  return (
    <a
      className="source-link"
      href="https://hdr.undp.org/data-center/documentation-and-downloads"
      target="_blank"
      rel="noreferrer"
    >
      UNDP · Human Development Report 2025
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}
export function downloadJSON(value: unknown, name: string) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function presetInputs(c: Inputs): Inputs {
  return {
    life_expectancy: Number(c.life_expectancy.toFixed(2)),
    expected_schooling: Number(c.expected_schooling.toFixed(2)),
    mean_schooling: Number(c.mean_schooling.toFixed(2)),
    gni_per_capita: Number(c.gni_per_capita.toFixed(2)),
  };
}
