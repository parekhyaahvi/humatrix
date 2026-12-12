import { useEffect, useRef, useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import Navbar from "./Navbar";
import BrandMark from "./BrandMark";
import ErrorBoundary from "./ErrorBoundary";
import { AIProvider, useAI } from "./AIContext";
import AISettings from "./AISettings";
import { SourceLink, presetInputs } from "./components";
import type { Assets, Inputs, PageId } from "./types";
import Overview from "./pages/Overview";
import Explorer from "./pages/Explorer";
import Predictor from "./pages/Predictor";
import Scenarios from "./pages/Scenarios";
import Insights from "./pages/Insights";
const pageIds: PageId[] = ["overview", "explore", "predict", "scenarios", "insights"];
// Page H1s match the navigation; Home's H1 lives in its hero (Overview.tsx).
const pageCopy: Record<PageId, { title?: string; lead?: string; documentTitle: string }> = {
  overview: { documentTitle: "HUMATRIX · Human development analytics" },
  explore: {
    title: "Explore data",
    lead: "Compare published HDI and its four indicators across countries, regions and years.",
    documentTitle: "Explore data · HUMATRIX",
  },
  predict: {
    title: "HDI predictor",
    lead: "Estimate HDI from four indicators with the trained model, and compare it with the official formula.",
    documentTitle: "HDI predictor · HUMATRIX",
  },
  scenarios: {
    title: "Scenarios",
    lead: "Change the indicators and see how the model's estimate responds. A hypothetical comparison, not a forecast.",
    documentTitle: "Scenarios · HUMATRIX",
  },
  insights: {
    title: "AI explanations",
    lead: "Ask Groq to explain your results in plain language, using your own API key.",
    documentTitle: "AI explanations · HUMATRIX",
  },
};
const isPageId = (id: string): id is PageId => (pageIds as string[]).includes(id);
// Any unknown hash, including removed routes, opens Home.
const initialPage = (): PageId => {
  const id = location.hash.slice(1);
  return isPageId(id) ? id : "overview";
};

export default function App() {
  const [assets, setAssets] = useState<Assets | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    Promise.all(
      ["countries", "model", "evaluation"].map(async (name) => {
        const res = await fetch(`/data/${name}.json`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Could not load ${name}.`);
        return res.json();
      }),
    )
      // evaluation.json also carries the dataset summary every page shows.
      .then(([countries, model, dataset]) =>
        setAssets({ countries, model, dataset }),
      )
      .catch((e) => {
        if (e.name !== "AbortError")
          setError(
            "The verified dataset or model could not be loaded. Check your connection and retry.",
          );
      });
    return () => controller.abort();
  }, []);
  if (!assets)
    return (
      <div className="loading-shell">
        <BrandMark size={64} />
        <h1 className="brand-name">Humatrix</h1>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button className="button" onClick={() => location.reload()}>
              Retry loading
            </button>
          </>
        ) : (
          <p role="status">
            <LoaderCircle className="spin" size={16} aria-hidden="true" />
            Loading country data and verified model…
          </p>
        )}
      </div>
    );
  return <AIProvider><Website assets={assets} /></AIProvider>;
}
function Website({ assets }: { assets: Assets }) {
  const { countries } = assets;
  const defaultCountry =
    countries.find((c) => c.iso3 === "IND") || countries[0];
  const [page, setPage] = useState(initialPage);
  const { configured, settingsOpen, openSettings } = useAI();
  // public/theme-init.js has already applied the stored or system theme before first paint.
  const [dark, setDark] = useState(
    () => document.documentElement.dataset.theme === "dark",
  );
  const [aiOpen, setAiOpen] = useState(false);
  const [preset, setPreset] = useState<Inputs>(presetInputs(defaultCountry));
  const [presetYear, setPresetYear] = useState(defaultCountry.year);
  const [explorerCountry, setExplorerCountry] = useState(defaultCountry.iso3);
  const [country, setCountry] = useState(defaultCountry.iso3);
  const selected = countries.find((c) => c.iso3 === explorerCountry)!;
  const [draft, setDraft] = useState<Inputs>(presetInputs(defaultCountry));
  const [baseline, setBaseline] = useState<Inputs>(
    presetInputs(defaultCountry),
  );
  const [scenario, setScenario] = useState<Inputs>(
    presetInputs(defaultCountry),
  );
  const [ran, setRan] = useState(false);
  // Set by user navigation (links, buttons, back/forward), never by the first load,
  // so keyboard and screen-reader users land on the new page's H1.
  const routeChanged = useRef(false);
  useEffect(() => {
    const listener = () => {
      routeChanged.current = true;
      setPage(initialPage());
      setAiOpen(false);
      window.scrollTo(0, 0);
    };
    addEventListener("hashchange", listener);
    return () => removeEventListener("hashchange", listener);
  }, []);
  useEffect(() => {
    document.title = pageCopy[page].documentTitle;
    if (!routeChanged.current) return;
    routeChanged.current = false;
    document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true });
  }, [page]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  // Follow the operating system until the visitor makes an explicit choice.
  useEffect(() => {
    const query = matchMedia("(prefers-color-scheme: dark)");
    const follow = (event: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem("hdi-theme")) return;
      } catch {
        /* Storage unavailable: keep following the system. */
      }
      setDark(event.matches);
    };
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);
  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    try {
      localStorage.setItem("hdi-theme", next ? "dark" : "light");
    } catch {
      /* Preferences are optional. */
    }
  };
  const navigate = (id: PageId) => {
    routeChanged.current = true;
    location.hash = id;
    setPage(id);
    setAiOpen(false);
    window.scrollTo(0, 0);
  };
  const useCountry = (id: string) => {
    const c = countries.find((c) => c.iso3 === id)!;
    setCountry(id);
    setPresetYear(c.year);
    setPreset(presetInputs(c));
    setDraft(presetInputs(c));
    setBaseline(presetInputs(c));
    setScenario(presetInputs(c));
    setRan(false);
  };
  const [firstYear, lastYear] = assets.dataset.years;
  const provenance = `${assets.dataset.dataset} · observations ${firstYear}–${lastYear}`;
  const heading = pageCopy[page];
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to main content
      </a>
      <Navbar page={page} dark={dark} onTheme={toggleTheme} onNavigate={navigate} onSettings={openSettings} configured={configured} />
      <div className="site-content">
        <main id="main-content" tabIndex={-1} key={page}>
          {heading.title && (
            <div className="page-heading">
              <h1 tabIndex={-1}>{heading.title}</h1>
              <p>{heading.lead}</p>
              <p className="page-provenance">{provenance}</p>
            </div>
          )}
          <ErrorBoundary>
          {page === "overview" && (
            <Overview
              assets={assets}
              selected={selected}
              onSelect={setExplorerCountry}
              onPredict={() => {
                useCountry(explorerCountry);
                navigate("predict");
              }}
            />
          )}
          {page === "explore" && (
            <Explorer
              assets={assets}
              selected={selected}
              onSelect={setExplorerCountry}
              onPreset={(input, id, year) => {
                setCountry(id);
                setPresetYear(year);
                setPreset(presetInputs(input));
                setDraft(presetInputs(input));
                setBaseline(presetInputs(input));
                setScenario(presetInputs(input));
                setRan(false);
                navigate("predict");
              }}
            />
          )}
          {page === "predict" && (
            <Predictor
              assets={assets}
              country={country}
              presetYear={presetYear}
              preset={preset}
              onCountry={useCountry}
              draft={draft}
              setDraft={setDraft}
              baseline={baseline}
              ran={ran}
              onRun={() => {
                setBaseline({ ...draft });
                setScenario({ ...draft });
                setRan(true);
              }}
              onScenario={() => navigate("scenarios")}
              onInsights={() => {
                setAiOpen(true);
                setTimeout(
                  () =>
                    document
                      .getElementById("ai-context")
                      ?.scrollIntoView({ behavior: "instant", block: "start" }),
                  0,
                );
              }}
            />
          )}
          {page === "scenarios" && (
            <Scenarios
              assets={assets}
              baseline={baseline}
              scenario={scenario}
              setScenario={setScenario}
              onBaseline={() => navigate("predict")}
              onInsights={() => {
                setAiOpen(true);
                setTimeout(
                  () =>
                    document
                      .getElementById("ai-context")
                      ?.scrollIntoView({ behavior: "instant", block: "start" }),
                  0,
                );
              }}
            />
          )}
          {aiOpen && (page === "predict" || page === "scenarios") && (
            <section id="ai-context" aria-label="Contextual AI explanation">
              <button className="text-button" onClick={() => setAiOpen(false)}>
                Close explanation panel <X size={16} aria-hidden="true" />
              </button>
              <Insights
                key={JSON.stringify([baseline, scenario])}
                assets={assets}
                baseline={baseline}
                scenario={page === "scenarios" ? scenario : baseline}
              />
            </section>
          )}
          {page === "insights" && (
            <Insights assets={assets} baseline={baseline} scenario={scenario} />
          )}
          </ErrorBoundary>
        </main>
      </div>
      <footer className="site-footer">
        <a className="footer-brand" href="#overview">
          <BrandMark size={26} />
          <span className="brand-name">Humatrix</span>
        </a>
        <p className="footer-vintage">{provenance}</p>
        <nav className="footer-links" aria-label="Footer">
          <SourceLink />
        </nav>
      </footer>
      {settingsOpen && <AISettings />}
    </>
  );
}
