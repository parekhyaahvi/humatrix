# Demonstration

From the repository root, run:

```powershell
cd "8-Project-Demonstration"
npm ci
npm run dev
```

Use Node.js 24.x and open http://127.0.0.1:5173. On Windows, `npm.cmd` avoids PowerShell script-policy issues.

1. Home: explain the published India summary and the three HDI dimensions, then walk through "How HDI is calculated" (choose another country to see the steps update).
2. Explore data: select Cyprus and China, then change the year. Show real curves, the exact-value table, region/search filters, sorting by a column heading, the rank column and the JSON/CSV exports. Missing data remains unavailable.
3. HDI predictor: load a country, change an indicator (the GNI slider is logarithmic), calculate, compare the model with the direct formula and export the result as JSON or CSV.
4. Scenarios: change life expectancy or schooling, compare baseline/result, download the comparison as CSV and reset. This is hypothetical comparison, not a causal forecast.
5. Methodology: show the committed evaluation metrics, country-separated validation and source limitations.
6. AI settings: demonstrate the empty masked field. Use a newly issued personal key only when intentionally requesting a live explanation; never capture the key. Saving means configured, not connected. Remove it or refresh to clear it.
7. Check the mobile navbar and light/dark themes.

Screenshots of the redesigned build (prefix `humatrix-`) and the current check results are in [folder 6](<../6. Project Testing>); see [Redesign Verification](<../6. Project Testing/Redesign Verification.md>). The [academic report](<../7. Project Documentation/HDI_Project_Documentation.pdf>) is the current 22-page project document; it describes the build before the December 2026 redesign. No new live Groq request or Vercel deployment is implied by this local demonstration.
