// Run before first paint, independently of Vue hydration.
(() => {
  const root = document.documentElement;
  // Only a fresh navigation starts with transparent content.
  if (performance.getEntriesByType("navigation")[0]?.type === "navigate")
    root.dataset.intro = "";
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  let choice;
  try {
    choice = localStorage.getItem("xca-theme");
  } catch {
    // The system preference also works when storage is blocked.
  }
  root.dataset.theme =
    choice === "light" || choice === "dark"
      ? choice
      : system.matches
        ? "dark"
        : "light";
})();
