// Runs before first paint so the page never flashes the wrong theme.
(function () {
  var saved;
  try {
    saved = localStorage.getItem("theme");
  } catch (e) {}
  document.documentElement.dataset.theme =
    saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
})();
