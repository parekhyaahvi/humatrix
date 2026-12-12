// Runs before first paint so dark-mode visitors never see a light flash.
// A stored choice ("hdi-theme") wins; otherwise follow the operating system.
// Loaded as an external file because the site's CSP forbids inline scripts.
(function () {
  var theme = null;
  try {
    theme = localStorage.getItem("hdi-theme");
  } catch (e) {
    /* Storage can be unavailable; fall back to the system preference. */
  }
  if (theme !== "dark" && theme !== "light") {
    theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.setAttribute("data-theme", theme);
})();
