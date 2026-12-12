import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceDot,
  ResponsiveContainer,
} from "recharts";
import { Notice, SourceLink } from "./components";
import type { Country } from "./types";
import useReducedMotion from "./useReducedMotion";
import {
  axisProps,
  chartAnimationMs,
  chartColors,
  formatHDI,
  gridProps,
  shortLabel,
  useMediaQuery,
} from "./chartTheme";
export default function Trend({
  selected,
  other,
  throughYear,
  years,
}: {
  selected: Country;
  other?: Country;
  throughYear?: number;
  /** The dataset's observation range, [first, last]. */
  years: number[];
}) {
  const reducedMotion = useReducedMotion();
  const narrow = useMediaQuery("(max-width: 560px)");
  const comparisonCountry = other?.iso3 === selected.iso3 ? undefined : other;
  const records = [...selected.history, ...(comparisonCountry?.history || [])];
  const validYears = records.map((h) => h.year).filter(Number.isInteger);
  const first = Math.min(years[0], ...validYears);
  const last = throughYear ?? years[1];
  const valueAt = (country: Country | undefined, year: number) => {
    const value = country?.history.find((h) => h.year === year)?.hdi;
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1 ? value : null;
  };
  // Include every calendar year so absent observations remain visible gaps.
  const data = Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => ({
    year: first + i,
    selected: valueAt(selected, first + i),
    comparison: valueAt(comparisonCountry, first + i),
  }));
  const selectedCount = data.filter((d) => d.selected !== null).length;
  const comparisonCount = data.filter((d) => d.comparison !== null).length;

  // Direct labels at each series' latest observation (desktop only; the legend stays).
  const latest = (key: "selected" | "comparison") =>
    [...data].reverse().find((d) => d[key] !== null);
  const endSelected = latest("selected");
  const endComparison = comparisonCountry ? latest("comparison") : undefined;
  const showLabels = !narrow;
  // Nudge the two labels apart when the lines end close together.
  const close =
    endSelected?.selected != null &&
    endComparison?.comparison != null &&
    Math.abs(endSelected.selected - endComparison.comparison) < 0.06;
  const selectedAbove =
    endSelected?.selected != null &&
    endComparison?.comparison != null &&
    endSelected.selected >= endComparison.comparison;
  // Colour and size come from charts.css (.direct-label-*), so both themes apply.
  const labelProps = (series: "primary" | "comparison", dy: number) => ({
    position: "right" as const,
    offset: 10,
    className: `direct-label direct-label-${series}`,
    dy,
  });
  return (
    <>
      <p className="caption">Published HDI, {first}–{last}. {throughYear !== undefined && "The year selector shows history through that year. "}Gaps mean no published observation; values are never interpolated.</p>
      {(selectedCount < data.length || (comparisonCountry && comparisonCount < data.length)) && (
        <Notice>{selected.country}: {selectedCount} of {data.length} observations{comparisonCountry ? `; ${comparisonCountry.country}: ${comparisonCount} of ${data.length}` : ""}. Missing years are listed as unavailable below.</Notice>
      )}
      {!selectedCount && !comparisonCount ? <Notice>No historical observations are available for this selection.</Notice> :
      <div
        className="chart large-chart"
        role="figure"
        aria-label={`Published HDI through ${last} for ${selected.country}${comparisonCountry ? ` and ${comparisonCountry.country}` : ""}. Exact values below.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 20, right: showLabels ? 112 : 12, left: -20, bottom: 5 }}
          >
            <CartesianGrid vertical={false} {...gridProps} />
            <XAxis
              dataKey="year"
              minTickGap={35}
              interval="preserveStartEnd"
              axisLine={false}
              {...axisProps}
            />
            <YAxis
              domain={[0, 1]}
              ticks={[0, 0.25, 0.5, 0.75, 1]}
              axisLine={false}
              {...axisProps}
            />
            <Tooltip formatter={formatHDI} />
            <Area
              dataKey="selected"
              name={selected.country}
              stroke={chartColors.primary}
              strokeWidth={2.5}
              fill="none"
              connectNulls={false}
              dot={{ r: 2, strokeWidth: 0, fill: chartColors.primary }}
              activeDot={{ r: 4, strokeWidth: 0, fill: chartColors.primary }}
              isAnimationActive={!reducedMotion}
              animationDuration={chartAnimationMs}
            />
            {comparisonCountry && (
              <Area
                dataKey="comparison"
                name={comparisonCountry.country}
                stroke={chartColors.comparison}
                strokeWidth={2.5}
                strokeDasharray="6 4"
                fill="none"
                connectNulls={false}
                dot={{ r: 2, strokeWidth: 0, fill: chartColors.comparison }}
                activeDot={{ r: 4, strokeWidth: 0, fill: chartColors.comparison }}
                isAnimationActive={!reducedMotion}
                animationDuration={chartAnimationMs}
              />
            )}
            {showLabels && endSelected?.selected != null && (
              <ReferenceDot
                x={endSelected.year}
                y={endSelected.selected}
                r={0}
                ifOverflow="visible"
                label={{
                  value: `${shortLabel(selected.country)} ${endSelected.selected.toFixed(3)}`,
                  ...labelProps("primary", close ? (selectedAbove ? -8 : 8) : 0),
                }}
              />
            )}
            {showLabels && comparisonCountry && endComparison?.comparison != null && (
              <ReferenceDot
                x={endComparison.year}
                y={endComparison.comparison}
                r={0}
                ifOverflow="visible"
                label={{
                  value: `${shortLabel(comparisonCountry.country)} ${endComparison.comparison.toFixed(3)}`,
                  ...labelProps("comparison", close ? (selectedAbove ? 8 : -8) : 0),
                }}
              />
            )}
            <Legend iconType="line" />
          </AreaChart>
        </ResponsiveContainer>
      </div>}
      <SourceLink />
      <details className="chart-data">
        <summary>View trend data</summary>
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Historical HDI values"
        >
          <table>
            <thead>
              <tr>
                <th>Year</th>
                <th>{selected.country}</th>
                {comparisonCountry && <th>{comparisonCountry.country}</th>}
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.year}>
                  <td>{d.year}</td>
                  <td>{d.selected?.toFixed(3) ?? "Not available"}</td>
                  {comparisonCountry && (
                    <td>{d.comparison?.toFixed(3) ?? "Not available"}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
