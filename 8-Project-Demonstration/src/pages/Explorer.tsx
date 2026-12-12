import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Download, Search } from "lucide-react";
import { fields, category } from "../../shared/inference.mjs";
import {
  Badge,
  CountrySelect,
  DimensionBars,
  Notice,
  Panel,
  Score,
  SourceLink,
  downloadJSON,
  number,
} from "../components";
import { downloadCSV, toCSV } from "../csv";
import Trend from "../Trend";
import InfoTooltip from "../InfoTooltip";
import type { Assets, Country, Inputs } from "../types";
type RecordRow = Inputs & { iso3: string; year: number; hdi: number };
type SortKey = "country" | "hdi" | keyof Inputs;
type SortState = { key: SortKey; dir: "asc" | "desc" };

// Historical records are loaded once per page session and shared across visits.
// A failed request is not kept, so "Retry historical data" fetches again.
let explorerRequest: Promise<RecordRow[]> | null = null;
function loadExplorer() {
  explorerRequest ??= fetch("/data/explorer.json")
    .then((r) => {
      if (!r.ok) throw Error("Historical indicators could not be loaded.");
      return r.json() as Promise<RecordRow[]>;
    })
    .catch((e) => {
      explorerRequest = null;
      throw e;
    });
  return explorerRequest;
}

export default function Explorer({
  assets,
  selected,
  onSelect,
  onPreset,
}: {
  assets: Assets;
  selected: Country;
  onSelect: (id: string) => void;
  onPreset: (input: Inputs, iso3: string, year: number) => void;
}) {
  const [firstYear, lastYear] = assets.dataset.years;
  const [rows, setRows] = useState<RecordRow[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [year, setYear] = useState(lastYear);
  const [region, setRegion] = useState("All regions");
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState("All categories");
  const [compare, setCompare] = useState("CHN");
  const [sort, setSort] = useState<SortState>({ key: "hdi", dir: "desc" });
  useEffect(() => {
    let active = true;
    loadExplorer()
      .then((data) => {
        if (active) setRows(data);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const countries = assets.countries;
  const options = countries.filter(
    (c) => region === "All regions" || c.region === region,
  );
  const other = countries.find((c) => c.iso3 === compare)!;
  const current = rows?.find(
    (r) => r.iso3 === selected.iso3 && r.year === year,
  );
  const comparison = rows?.find((r) => r.iso3 === compare && r.year === year);
  const yearRows = useMemo(
    () => (rows || []).filter((r) => r.year === year),
    [rows, year],
  );
  // Rank among every country with a complete record that year (ties share a rank: 1, 2, 2, 4).
  const ranks = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of yearRows)
      map.set(r.iso3, 1 + yearRows.filter((o) => o.hdi > r.hdi).length);
    return map;
  }, [yearRows]);
  const filtered = yearRows
    .map((r) => ({ ...countries.find((c) => c.iso3 === r.iso3)!, ...r }))
    .filter(
      (c) =>
        (region === "All regions" || c.region === region) &&
        (c.country.toLowerCase().includes(search.toLowerCase()) ||
          c.iso3.toLowerCase().includes(search.toLowerCase())) &&
        (tier === "All categories" || category(c.hdi) === tier),
    )
    .sort((a, b) => {
      const order =
        sort.key === "country"
          ? a.country.localeCompare(b.country)
          : a[sort.key] - b[sort.key];
      return (sort.dir === "asc" ? order : -order) || a.country.localeCompare(b.country);
    });
  const exportRows = filtered.map(({ history: _history, ...c }) => {
    void _history;
    return c;
  });
  const toggleSort = (key: SortKey) =>
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "country" ? "asc" : "desc" },
    );
  const sortHeader = (key: SortKey, label: string, unit?: string) => {
    const active = sort.key === key;
    return (
      <th
        key={key}
        className={key === "country" ? undefined : "num"}
        aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
      >
        <button type="button" className="sort-button" onClick={() => toggleSort(key)}>
          <span>
            {label}
            {unit && <small>{unit}</small>}
          </span>
          <span className="sort-indicator" aria-hidden="true">
            {active ? (sort.dir === "asc" ? "↑" : "↓") : "↕"}
          </span>
        </button>
      </th>
    );
  };
  if (!rows)
    return (
      // While loading, the panel fills the viewport so the footer does not jump when data arrives.
      <Panel
        title="Historical country indicators"
        className={error ? "" : "explorer-loading"}
      >
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button
              className="button"
              onClick={() => {
                setError("");
                setAttempt((a) => a + 1);
              }}
            >
              Retry historical data
            </button>
          </>
        ) : (
          <p role="status">Loading historical indicators…</p>
        )}
      </Panel>
    );
  return (
    <>
      <Panel
        title="Choose your perspective"
        eyebrow="Published observations · UNDP HDR 2025"
      >
        <div className="explorer-filters">
          <fieldset className="filter-group">
            <legend>Country and year</legend>
            <div className="filter-fields">
              <label className="select-label">
                Region
                <select
                  aria-label="Region"
                  value={region}
                  onChange={(e) => {
                    const next = e.target.value;
                    setRegion(next);
                    const available = countries.filter(
                      (c) => next === "All regions" || c.region === next,
                    );
                    if (!available.some((c) => c.iso3 === selected.iso3))
                      onSelect(available[0].iso3);
                  }}
                >
                  {["All regions", ...new Set(countries.map((c) => c.region))].map(
                    (r) => (
                      <option key={r}>{r}</option>
                    ),
                  )}
                </select>
              </label>
              <CountrySelect
                id="explorer-country"
                countries={options}
                value={selected.iso3}
                onChange={onSelect}
                label="Explore country"
              />
              <label className="select-label">
                Observation year
                <select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                >
                  {Array.from(
                    { length: lastYear - firstYear + 1 },
                    (_, i) => lastYear - i,
                  ).map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </label>
            </div>
          </fieldset>
          <fieldset className="filter-group compare-group">
            <legend>Comparison</legend>
            <CountrySelect
              id="compare-country"
              countries={countries}
              value={compare}
              onChange={setCompare}
              label="Compare with"
            />
          </fieldset>
        </div>
        <p className="caption">
          Regions follow the source grouping; “Other / not assigned” includes
          countries outside those regional groups. The comparison can be any
          country, whatever the region filter. Missing complete records are
          never replaced with another year.
        </p>
      </Panel>
      <div className="overview-grid">
        <Panel
          title={`${selected.country} & ${other.country}`}
          eyebrow="HDI through time"
        >
          <Trend selected={selected} other={other} throughYear={year} years={assets.dataset.years} />
          <div className="comparison-pair">
            <div>
              <span>
                {selected.country} · {year}
              </span>
              <strong>{current?.hdi.toFixed(3) ?? "Not available"}</strong>
            </div>
            <div>
              <span>
                {other.country} · {year}
              </span>
              <strong>{comparison?.hdi.toFixed(3) ?? "Not available"}</strong>
            </div>
          </div>
        </Panel>
        <Panel
          title={`${selected.country} · ${year}`}
          eyebrow="Published country indicators"
          className="spotlight"
        >
          {current ? (
            <>
              <Score value={current.hdi} label="Published HDI" />
              <DimensionBars input={current} />
              <dl className="indicator-summary">
                {fields.map((f) => (
                  <div key={f.key}>
                    <dt>{f.label}</dt>
                    <dd>
                      {number(current[f.key as keyof Inputs], 2)}{" "}
                      <small>{f.unit}</small>
                    </dd>
                  </div>
                ))}
              </dl>
              <button
                className="text-button"
                onClick={() => onPreset(current, selected.iso3, year)}
              >
                Use these indicators <ArrowRight size={16} aria-hidden="true" />
              </button>
            </>
          ) : (
            <Notice>
              No complete indicator record is available for {selected.country}{" "}
              in {year}. Select another year to explore these indicators.
            </Notice>
          )}
        </Panel>
      </div>
      <Panel
        title="The data behind the view"
        eyebrow={`Complete country records · ${year}`}
        action={
          <div className="panel-actions">
            <button
              className="button secondary compact"
              onClick={() =>
                downloadJSON(
                  {
                    source: assets.dataset.source,
                    year,
                    region,
                    category: tier,
                    search,
                    data: exportRows,
                  },
                  `hdi-published-data-${year}.json`,
                )
              }
            >
              <Download size={16} aria-hidden="true" />
              Export filtered data
            </button>
            <button
              className="button secondary compact"
              onClick={() =>
                downloadCSV(
                  toCSV(
                    ["iso3", "country", "region", "year", "hdi", ...fields.map((f) => f.key)],
                    exportRows.map((c) => [
                      c.iso3,
                      c.country,
                      c.region,
                      c.year,
                      c.hdi,
                      ...fields.map((f) => c[f.key as keyof Inputs]),
                    ]),
                  ),
                  `hdi-published-data-${year}.csv`,
                )
              }
            >
              <Download size={16} aria-hidden="true" />
              Download CSV
            </button>
          </div>
        }
      >
        <div className="table-controls">
          <div className="select-label search-field">
            <div className="label-row">
              <label htmlFor="country-search">Search countries</label>
              <InfoTooltip id="iso3" />
            </div>
            <span className="search-input">
              <Search size={16} aria-hidden="true" />
              <input
                id="country-search"
                type="search"
                placeholder="Country name or ISO code"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </span>
          </div>
          <label className="select-label category-filter" htmlFor="category-filter">
            Development category
            <select
              id="category-filter"
              value={tier}
              onChange={(e) => setTier(e.target.value)}
            >
              {["All categories", "Very high", "High", "Medium", "Low"].map(
                (t) => (
                  <option key={t}>{t}</option>
                ),
              )}
            </select>
          </label>
          <span className="caption" role="status">
            {filtered.length} results
          </span>
        </div>
        <div
          className="table-scroll country-table"
          tabIndex={0}
          role="region"
          aria-label="Country indicators"
        >
          <table>
            <thead>
              <tr>
                <th className="num rank-col">
                  Rank
                  <InfoTooltip id="hdi_rank" />
                </th>
                {sortHeader("country", "Country / territory")}
                {sortHeader("hdi", "HDI")}
                <th>
                  Classification
                  <InfoTooltip id="hdi_cutoffs" />
                </th>
                {fields.map((f) => sortHeader(f.key as keyof Inputs, f.label, f.unit))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.iso3}>
                  <td className="num rank-col">{ranks.get(c.iso3)}</td>
                  <td>
                    <button
                      className="text-button"
                      onClick={() => {
                        onSelect(c.iso3);
                        document.getElementById("explorer-country")?.focus();
                      }}
                    >
                      {c.country}
                    </button>
                    <small>{c.iso3}</small>
                  </td>
                  <td className="num table-score">{c.hdi.toFixed(3)}</td>
                  <td>
                    <Badge value={c.hdi} />
                  </td>
                  {fields.map((f) => (
                    <td key={f.key} className="num">
                      {number(c[f.key as keyof Inputs], 2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <p className="empty-state">
              No countries match these filters. Try another name, year, region
              or category.
            </p>
          )}
        </div>
        <p className="caption">
          Rank is among the {yearRows.length} countries with a complete record
          in {year}; tied HDI values share a rank. Select a column heading to
          sort. Only complete indicator records are listed. GNI is in constant
          2021 PPP dollars. HDI categories: low below 0.550; medium
          0.550–0.699; high 0.700–0.799; very high from 0.800.
        </p>
        <SourceLink />
      </Panel>
    </>
  );
}
