// Titik masuk modul JavaScript utama sesuai konvensi Croot.js.
import { initLanding } from "./controller/landing.js";
import { initTheme } from "./controller/theme.js";

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initLanding();
});
