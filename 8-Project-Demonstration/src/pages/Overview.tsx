import {
  ArrowRight,
  ArrowUpRight,
  MoveUpRight,
} from "lucide-react";
import { dimensions as dimensionIndices, formulaHDI } from "../../shared/inference.mjs";
import { Badge, CountrySelect, DimensionBars, Panel, number } from "../components";
import Trend from "../Trend";
import BrandMark from "../BrandMark";
import DimensionGlyph from "../DimensionGlyph";
import type { Dimension } from "../DimensionGlyph";
import InfoTooltip from "../InfoTooltip";
import { CubeRoot, Frac, MathExpr, Op, V } from "../MathNotation";
import type { Assets, Country } from "../types";

const cardDimensions: Dimension[] = ["health", "education", "income"];
const TECHNICAL_NOTE =
  "https://hdr.undp.org/sites/default/files/2025_HDR/hdr2025_technical_notes.pdf";

/** Step-by-step official formula for one country, using only dimensions() and formulaHDI(). */
function FormulaWalkthrough({ country }: { country: Country }) {
  const [health, education, income] = (
    dimensionIndices(country) as { name: string; value: number }[]
  ).map((d) => d.value);
  const hdi = formulaHDI(country) as number;
  const f2 = (v: number) => number(v, 2);
  const f3 = (v: number) => v.toFixed(3);
  const roundingGap = Math.abs(Number(f3(hdi)) - country.hdi) > 0;
  return (
    <section className="panel walkthrough" aria-labelledby="walkthrough-title">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">The official formula</span>
          <h2 id="walkthrough-title">How HDI is calculated for {country.country}</h2>
        </div>
        <a
          className="text-button"
          href={TECHNICAL_NOTE}
          target="_blank"
          rel="noreferrer"
        >
          UNDP technical note <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
      <p className="panel-description">
        Each dimension becomes an index from 0 to 1 using fixed minimum and
        maximum values, called goalposts
        <InfoTooltip id="goalposts" />. The three indices are then combined
        with a geometric mean
        <InfoTooltip id="geometric_mean" />, so a weak dimension cannot be fully offset by a
        strong one. These are {country.country}’s published {country.year}{" "}
        indicators.
      </p>
      <ol className="steps">
        <li data-dim="health">
          <h3>
            <DimensionGlyph dimension="health" size={20} />
            Health index
          </h3>
          <p className="step-formula">
            <MathExpr label="life expectancy minus 20, divided by 85 minus 20">
              <Frac
                num={<><V>Life Expectancy</V><Op>−</Op>20</>}
                den={<>85<Op>−</Op>20</>}
              />
            </MathExpr>
          </p>
          <p className="step-numbers">
            <MathExpr label={`${f2(country.life_expectancy)} minus 20, divided by 65`}>
              <Frac num={<>{f2(country.life_expectancy)}<Op>−</Op>20</>} den="65" />
            </MathExpr>
            <span className="step-result">
              <span className="math-eq">=</span> <strong>{f3(health)}</strong>
            </span>
          </p>
        </li>
        <li data-dim="education">
          <h3>
            <DimensionGlyph dimension="education" size={20} />
            Education index
          </h3>
          <p className="step-formula">
            <MathExpr label="expected schooling divided by 18, plus mean schooling divided by 15, all divided by 2">
              <Frac
                num={
                  <>
                    <Frac num={<V>Expected Schooling</V>} den="18" />
                    <Op>+</Op>
                    <Frac num={<V>Mean Schooling</V>} den="15" />
                  </>
                }
                den="2"
              />
            </MathExpr>
          </p>
          <p className="step-numbers">
            <MathExpr
              label={`${f2(country.expected_schooling)} divided by 18, plus ${f2(country.mean_schooling)} divided by 15, all divided by 2`}
            >
              <Frac
                num={
                  <>
                    <Frac num={f2(country.expected_schooling)} den="18" />
                    <Op>+</Op>
                    <Frac num={f2(country.mean_schooling)} den="15" />
                  </>
                }
                den="2"
              />
            </MathExpr>
            <span className="step-result">
              <span className="math-eq">=</span> <strong>{f3(education)}</strong>
            </span>
          </p>
        </li>
        <li data-dim="income">
          <h3>
            <DimensionGlyph dimension="income" size={20} />
            Income index
          </h3>
          <p className="step-formula">
            <MathExpr label="natural log of GNI per capita minus natural log of 100, divided by natural log of 75,000 minus natural log of 100">
              <Frac
                num={<>ln(<V>GNI per capita</V>)<Op>−</Op>ln(100)</>}
                den={<>ln(75,000)<Op>−</Op>ln(100)</>}
              />
            </MathExpr>
            <InfoTooltip id="log_income" />
          </p>
          <p className="step-numbers">
            <MathExpr
              label={`natural log of ${f2(country.gni_per_capita)} minus natural log of 100, divided by natural log of 75,000 minus natural log of 100`}
            >
              <Frac
                num={<>ln({f2(country.gni_per_capita)})<Op>−</Op>ln(100)</>}
                den={<>ln(75,000)<Op>−</Op>ln(100)</>}
              />
            </MathExpr>
            <span className="step-result">
              <span className="math-eq">=</span> <strong>{f3(income)}</strong>
            </span>
          </p>
        </li>
        <li className="step-final">
          <h3>HDI: the geometric mean</h3>
          <p className="step-formula">
            <MathExpr label="cube root of health times education times income">
              <CubeRoot>
                <V>Health</V><Op>×</Op><V>Education</V><Op>×</Op><V>Income</V>
              </CubeRoot>
            </MathExpr>
          </p>
          <p className="step-numbers">
            <MathExpr
              label={`cube root of ${f3(health)} times ${f3(education)} times ${f3(income)}`}
            >
              <CubeRoot>
                {f3(health)}<Op>×</Op>{f3(education)}<Op>×</Op>{f3(income)}
              </CubeRoot>
            </MathExpr>
            <span className="step-result">
              <span className="math-eq">=</span> <strong>{f3(hdi)}</strong>
            </span>
          </p>
        </li>
      </ol>
      <p className="caption">
        Published HDI for {country.country} in {country.year}:{" "}
        <strong>{country.hdi.toFixed(3)}</strong>.{" "}
        {roundingGap
          ? "UNDP publishes HDI rounded to three decimals, so the last digit can differ from this calculation."
          : "This calculation matches the published value."}{" "}
        Each index is capped at 1, so values above the upper goalpost add
        nothing. GNI is in constant 2021 PPP dollars
        <InfoTooltip id="gni_per_capita" />.
      </p>
    </section>
  );
}

export default function Overview({
  assets,
  selected,
  onSelect,
  onPredict,
}: {
  assets: Assets;
  selected: Country;
  onSelect: (id: string) => void;
  onPredict: () => void;
}) {
  const [firstYear, lastYear] = assets.dataset.years;
  const dimensions = [
    {
      name: "A long, healthy life",
      category: "Health",
      text: "Life expectancy at birth captures the health dimension.",
    },
    {
      name: "The opportunity to learn",
      category: "Education",
      text: "Expected and mean years of schooling describe access to knowledge.",
    },
    {
      name: "A decent standard of living",
      category: "Income",
      text: "GNI per person reflects the resources available to support everyday life.",
    },
  ];
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="hero-provenance">
            {assets.dataset.dataset} · observations {firstYear}–{lastYear}
          </p>
          <h1 tabIndex={-1}>
            Human Development,
            <br />
            <em>in three dimensions.</em>
          </h1>
          <p>
            The Human Development Index brings health, education and income into
            one measure, from 0 to 1. A higher score reflects stronger
            achievement across these dimensions.
          </p>
          <p className="hero-secondary">
            Explore real country data, estimate HDI and ask what changes when
            the indicators change.
          </p>
          <div className="hero-actions">
            <button className="button" onClick={onPredict}>
              Predict HDI <MoveUpRight size={18} aria-hidden="true" />
            </button>
            <a className="button hero-outline" href="#explore">
              Explore global data <ArrowRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="hero-data-card">
          <div className="hero-visual-top">
            <span className="eyebrow">Country profile</span>
            <BrandMark size={42} />
          </div>
          <h2 className="hero-hdi-country">{selected.country}</h2>
          <div className="hero-hdi-value">{selected.hdi.toFixed(3)}<span>/ 1.000</span></div>
          <p className="hero-hdi-caption">Published HDI · {selected.year}</p>
          <Badge value={selected.hdi} />
          <div className="hero-dimension-bars"><DimensionBars input={selected} /></div>
          <span className="hero-footnote">
            Dimension indices calculated from the published indicators. Source: UNDP HDR 2025.
          </span>
        </div>
      </section>
      <div className="dataset-strip" aria-label="Dataset coverage">
        <div>
          <strong>{number(assets.countries.length)}</strong>
          <span>countries & territories</span>
        </div>
        <div>
          <strong>{number(assets.dataset.rows)}</strong>
          <span>complete country-year records</span>
        </div>
        <div>
          <strong>{firstYear}–{lastYear}</strong>
          <span>historical observations</span>
        </div>
        <div>
          <strong>4 indicators</strong>
          <span>three human dimensions</span>
        </div>
      </div>
      <section className="dimension-intro">
        <div className="section-intro">
          <span className="eyebrow">Beyond economic growth</span>
          <h2>What makes a life better?</h2>
          <p>
            HDI offers a broader view of development. It is an average, so it
            does not capture every inequality or lived experience.
          </p>
        </div>
        <div className="dimension-cards">
          {dimensions.map((d, index) => (
            <article key={d.name} data-dim={cardDimensions[index]}>
              <DimensionGlyph dimension={cardDimensions[index]} size={30} />
              <span className="eyebrow">{d.category}</span>
              <h3>{d.name}</h3>
              <p>{d.text}</p>
            </article>
          ))}
        </div>
      </section>
      <Panel
        title="Every country has a story."
        eyebrow="Explore the published record"
        className="home-trend"
        action={
          <a className="text-button" href="#explore">
            Open data explorer <ArrowRight size={16} aria-hidden="true" />
          </a>
        }
      >
        <div className="trend-intro">
          <div>
            <p className="panel-description">
              Follow human development over time. These are published
              observations, not model predictions. The country you choose also
              drives the profile above and the formula below.
            </p>
            <CountrySelect
              id="home-country"
              label="Choose a country"
              countries={assets.countries}
              value={selected.iso3}
              onChange={onSelect}
            />
          </div>
        </div>
        <Trend selected={selected} years={assets.dataset.years} />
      </Panel>
      <FormulaWalkthrough country={selected} />
      <section className="next-step">
        <div>
          <span className="eyebrow">From observation to exploration</span>
          <h2>What could different indicators mean?</h2>
          <p>
            Start with real indicators. Make an estimate. Explore a hypothetical
            scenario.
          </p>
        </div>
        <button className="button" onClick={onPredict}>
          Try the HDI predictor <ArrowRight size={18} aria-hidden="true" />
        </button>
      </section>
    </>
  );
}
