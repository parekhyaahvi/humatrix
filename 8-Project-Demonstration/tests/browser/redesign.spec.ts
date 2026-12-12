import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { dimensions, formulaHDI } from "../../shared/inference.mjs";

// Regression coverage for the HUMATRIX redesign (M1–M6). Existing specs are unchanged;
// these tests cover behaviour that did not exist before or was only partly checked.

const routes = ["overview", "explore", "predict", "scenarios", "insights"];
const wcag = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

async function open(page: Page, route: string) {
  await page.goto(`/#${route}`);
  await expect(page.locator("main h1")).toBeVisible();
  if (route === "explore") await expect(page.getByLabel("Observation year")).toBeVisible();
}

async function download(page: Page, click: () => Promise<void>) {
  const pending = page.waitForEvent("download");
  await click();
  const file = await pending;
  return { name: file.suggestedFilename(), bytes: await readFile((await file.path())!) };
}

/** Minimal RFC 4180 reader, independent of the app's writer. */
function parseCSV(text: string) {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\r" && text[i + 1] === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; i++; }
    else cell += c;
  }
  return rows;
}

// One test per route and theme, so a failure on one page cannot hide the others.
for (const scheme of ["light", "dark"] as const) {
  for (const route of routes) {
    test(`accessibility: ${route} in ${scheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await open(page, route);
      await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
      for (const detail of await page.locator("details").all())
        await detail.evaluate((el) => el.setAttribute("open", ""));
      const result = await new AxeBuilder({ page }).withTags(wcag).analyze();
      expect(
        result.violations,
        JSON.stringify(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))),
      ).toEqual([]);
    });
  }
}

test("theme is applied before the app runs: system preference, then stored choice", async ({ page }) => {
  // Block the React bundle: only public/theme-init.js can set the attribute.
  await page.route("**/src/main.tsx", (route) => route.abort());
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.addInitScript(() => localStorage.setItem("hdi-theme", "light"));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("route changes update the tab title and move focus to the page heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page).toHaveTitle("HUMATRIX · Human development analytics");
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("BODY");
  await page.getByRole("link", { name: "Explore data", exact: true }).click();
  await expect(page).toHaveTitle("Explore data · HUMATRIX");
  await expect(page.locator("main h1")).toHaveText("Explore data");
  await expect(page.locator("main h1")).toBeFocused();
  await page.goBack();
  await expect(page).toHaveTitle("HUMATRIX · Human development analytics");
  await expect(page.locator("main h1")).toBeFocused();
});

test("every keyboard stop on the predictor shows a visible focus indicator", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("main h1")).toBeVisible();
  await page.goto("/#predict");
  await expect(page.locator("main h1")).toHaveText("HDI predictor");
  // Walk forward from the heading until focus leaves the page.
  let stops = 0;
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    const focus = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return {
        name: `${el.tagName} ${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)}`,
        visible: (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2) || s.boxShadow !== "none",
      };
    });
    if (!focus) break;
    stops++;
    expect(focus.visible, focus.name).toBe(true);
  }
  // Inputs, sliders, buttons, disclosures and footer links all sit after the heading.
  expect(stops).toBeGreaterThanOrEqual(15);
});

test("validation errors are marked, described, announced and block Calculate", async ({ page }) => {
  await page.goto("/#predict");
  const input = page.getByLabel("Life expectancy", { exact: true });
  await input.fill("5");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  const hint = page.locator("#predict-life_expectancy-hint");
  await expect(hint).toHaveText("Enter a number between 20 and 95.");
  await expect(hint).toHaveAttribute("aria-live", "polite");
  await expect(page.getByRole("button", { name: "Calculate HDI estimate" })).toBeDisabled();
  await input.fill("72");
  await expect(input).toHaveAttribute("aria-invalid", "false");
});

test("reduced motion leaves no running animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["overview", "explore", "scenarios"]) {
    await open(page, route);
    expect(await page.evaluate(() => document.getAnimations().length), route).toBe(0);
  }
});

test("log-scale GNI slider maps to dollars, announces its value and stays in bounds", async ({ page }) => {
  await page.goto("/#predict");
  const gni = page.getByLabel("GNI per capita", { exact: true });
  const slider = page.getByLabel("GNI per capita slider");
  await expect(gni).toHaveValue("9046.76");
  const expected = Math.round(((Math.log(9046.76) - Math.log(100)) / (Math.log(200000) - Math.log(100))) * 1000);
  await expect(slider).toHaveValue(String(expected));
  await expect(slider).toHaveAttribute("aria-valuetext", "$9,047");
  await expect(page.getByLabel("Life expectancy slider")).toHaveAttribute("aria-valuetext", "72 years");
  await slider.focus();
  await page.keyboard.press("Home");
  await expect(gni).toHaveValue("100");
  await page.keyboard.press("ArrowRight");
  expect(Number(await gni.inputValue())).toBeGreaterThan(100);
  await page.keyboard.press("End");
  await expect(gni).toHaveValue("200000");
  await expect(page.getByRole("button", { name: "Calculate HDI estimate" })).toBeEnabled();
});

test("explorer sorts, ranks with ties, caches its data and exports matching CSV and JSON", async ({ page }) => {
  let fetches = 0;
  page.on("request", (r) => { if (r.url().endsWith("/data/explorer.json")) fetches++; });
  await open(page, "explore");
  const rows = page.locator(".country-table tbody tr");
  const firstCells = async (n: number) =>
    rows.evaluateAll((trs, n) => trs.slice(0, n).map((tr) =>
      [...tr.children].slice(0, 3).map((td) => (td as HTMLElement).innerText.replace(/\s+/g, " ").trim()).join(" ")), n);
  expect(await firstCells(4)).toEqual([
    "1 Iceland ISL 0.972", "2 Norway NOR 0.970", "2 Switzerland CHE 0.970", "4 Denmark DNK 0.962",
  ]);
  await expect(page.locator("th[aria-sort='descending']")).toContainText("HDI");
  await page.getByRole("button", { name: /^HDI/ }).click();
  await expect(page.locator("th[aria-sort='ascending']")).toContainText("HDI");
  expect((await firstCells(1))[0]).toContain("South Sudan");
  await page.getByRole("button", { name: /^Country \/ territory/ }).click();
  expect((await firstCells(1))[0]).toContain("Afghanistan");
  await page.getByLabel("Search countries").fill("India");
  expect((await firstCells(1))[0]).toBe("130 India IND 0.685");
  await page.getByLabel("Search countries").fill("");

  const csv = await download(page, () => page.getByRole("button", { name: "Download CSV" }).click());
  expect(csv.name).toBe("hdi-published-data-2023.csv");
  expect([...csv.bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
  const table = parseCSV(csv.bytes.toString("utf8").replace(/^\uFEFF/, ""));
  expect(table[0]).toEqual(["iso3", "country", "region", "year", "hdi", "life_expectancy", "expected_schooling", "mean_schooling", "gni_per_capita"]);
  expect(table).toHaveLength(194);
  expect(table.find((r) => r[0] === "HKG")?.[1]).toBe("Hong Kong, China (SAR)");
  expect(table.find((r) => r[0] === "CIV")?.[1]).toBe("Côte d'Ivoire");
  const json = await download(page, () => page.getByRole("button", { name: "Export filtered data" }).click());
  const exported = JSON.parse(json.bytes.toString("utf8"));
  expect(Object.keys(exported).sort()).toEqual(["category", "data", "region", "search", "source", "year"]);
  expect(exported.data.map((d: { iso3: string }) => d.iso3)).toEqual(table.slice(1).map((r) => r[0]));
  const india = exported.data.find((d: { iso3: string }) => d.iso3 === "IND");
  const indiaRow = table.find((r) => r[0] === "IND")!;
  expect(Number(indiaRow[4])).toBe(india.hdi);
  expect(Number(indiaRow[8])).toBe(india.gni_per_capita);

  await page.getByRole("link", { name: "Home", exact: true }).click();
  await page.getByRole("link", { name: "Explore data", exact: true }).click();
  await expect(page.getByLabel("Observation year")).toBeVisible();
  expect(fetches).toBe(1);
});

test("CSV writer neutralises spreadsheet formulas and quotes special characters", async ({ page }) => {
  await page.goto("/");
  const csv = await page.evaluate(async () => {
    const { toCSV } = await import("/src/csv.ts");
    return toCSV(["a", "b"], [["=SUM(1,2)", -0.5], ["+cmd", "@x"], ['He said "hi"', null]]);
  });
  expect(csv).toBe('a,b\r\n"\'=SUM(1,2)",-0.5\r\n\'+cmd,\'@x\r\n"He said ""hi""",\r\n');
});

test("predictor and scenario CSV exports carry the calculated values", async ({ page }) => {
  await page.goto("/#predict");
  await page.getByRole("button", { name: "Calculate HDI estimate" }).click();
  await expect(page.locator(".estimate-compare p")).toHaveText("The model is 0.004 below the formula for these inputs.");
  const json = JSON.parse((await download(page, () => page.getByRole("button", { name: "Export result", exact: true }).click())).bytes.toString("utf8"));
  const csv = await download(page, () => page.getByRole("button", { name: "Download CSV" }).click());
  const predictor = parseCSV(csv.bytes.toString("utf8").replace(/^\uFEFF/, ""));
  expect(csv.name).toBe("hdi-model-result.csv");
  expect(predictor[0]).toEqual(["life_expectancy", "expected_schooling", "mean_schooling", "gni_per_capita", "model", "predicted_hdi", "formula_reference_hdi"]);
  expect(Number(predictor[1][5])).toBe(json.predictedHDI);
  expect(Number(predictor[1][6])).toBe(json.formulaReference);

  await page.getByRole("button", { name: "Explore a scenario" }).click();
  await page.getByLabel("Mean schooling", { exact: true }).fill("10");
  const scenario = await download(page, () => page.getByRole("button", { name: "Download CSV" }).click());
  const comparison = parseCSV(scenario.bytes.toString("utf8").replace(/^\uFEFF/, ""));
  expect(comparison.map((r) => r[0])).toEqual([
    "indicator", "Life expectancy", "Expected schooling", "Mean schooling", "GNI per capita",
    "Health index", "Education index", "Income index", "Predicted HDI",
  ]);
  expect(Number(comparison[3][3])).toBe(10);
  expect(Number(comparison[3][4])).toBeCloseTo(10 - 6.88, 10);
});

test("home walkthrough reproduces the official formula for the chosen country", async ({ page }) => {
  const countries = JSON.parse(await readFile("public/data/countries.json", "utf8"));
  await page.goto("/");
  for (const iso of ["IND", "NOR"]) {
    await page.getByLabel("Choose a country").selectOption(iso);
    const country = countries.find((c: { iso3: string }) => c.iso3 === iso);
    const expected = [...dimensions(country).map((d: { value: number }) => d.value), formulaHDI(country)].map((v: number) => v.toFixed(3));
    await expect(page.locator("#walkthrough-title")).toHaveText(`How HDI is calculated for ${country.country}`);
    await expect(page.locator(".steps .step-numbers strong")).toHaveText(expected);
  }
});

test("a page crash shows a recoverable message and the rest of the site keeps working", async ({ page }) => {
  await page.route("**/data/countries.json", async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    data.find((c: { iso3: string }) => c.iso3 === "IND").history = null;
    await route.fulfill({ response, json: data });
  });
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("This page could not be displayed");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Go to Home" })).toHaveCount(0);
  await page.getByRole("link", { name: "Scenarios", exact: true }).click();
  await expect(page.locator("main h1")).toHaveText("Scenarios");
});

test("removed Methodology addresses open Home", async ({ page }) => {
  for (const hash of ["evaluation", "methodology"]) {
    await page.goto(`/#${hash}`);
    await expect(page.locator("main h1")).toContainText("Human Development");
    await expect(page.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("link", { name: "Methodology" })).toHaveCount(0);
    await expect(page).toHaveTitle("HUMATRIX · Human development analytics");
  }
});

test("mobile menu and AI dialog fit a 390px screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "explore");
  await page.getByRole("button", { name: "Open navigation" }).click();
  const menu = (await page.locator("#site-navigation").boundingBox())!;
  expect(menu.x).toBeGreaterThanOrEqual(0);
  expect(menu.x + menu.width).toBeLessThanOrEqual(390);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "AI settings", exact: true }).first().click();
  const dialog = (await page.getByRole("dialog").boundingBox())!;
  expect(dialog.x).toBeGreaterThanOrEqual(0);
  expect(dialog.x + dialog.width).toBeLessThanOrEqual(390);
  expect(dialog.height).toBeLessThanOrEqual(844);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
