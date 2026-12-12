import { useEffect, useState } from "react";

/**
 * Shared chart treatment. Colours are CSS tokens, so every chart follows the
 * light/dark theme. Ink is the primary series; muted (dashed) is a comparison;
 * the control grey is a baseline; the error colour marks negative effects.
 * Dimension colours are reserved for health, education and income.
 */
export const chartColors = {
  primary: "var(--ink)",
  comparison: "var(--muted)",
  baseline: "var(--control)",
  negative: "var(--error)",
};

/** Chart drawing time; matches --duration-slow in tokens.css. */
export const chartAnimationMs = 400;

export const gridProps = { strokeDasharray: "3 5" } as const;
export const axisProps = { tickLine: false } as const;

/** HDI values: three decimals, matching every other HDI figure on the site. */
export const formatHDI = (value: unknown) =>
  value === null || value === undefined || value === "" || !Number.isFinite(Number(value))
    ? "Not available"
    : Number(value).toFixed(3);

/** Signed effect on HDI, four decimals (same as the sensitivity table). */
export const formatEffect = (value: unknown) => {
  const n = Number(value);
  return `${n >= 0 ? "+" : ""}${n.toFixed(4)}`;
};

/** Short axis ticks such as 0.05 or -0.012. */
export const formatTick = (value: unknown) =>
  Number(value).toLocaleString("en-US", { maximumSignificantDigits: 3 });

/** Shortens a country name for a direct label; the full name stays in the legend and table. */
export const shortLabel = (name: string, max = 16) =>
  name.length > max ? `${name.slice(0, max - 1).trimEnd()}…` : name;

/** True while the media query matches; used to drop direct labels on narrow screens. */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);
  return matches;
}
