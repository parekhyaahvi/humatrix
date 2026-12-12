import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
// Self-hosted OFL-1.1 fonts, bundled by Vite and served from this site (CSP font-src 'self').
import "@fontsource-variable/newsreader";
import "@fontsource-variable/source-sans-3";
import "./styles.css";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
