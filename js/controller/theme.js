// Pengaturan tema terang/gelap dengan penyimpanan preferensi lokal.
import { onEvent, setText } from "../lib/dom.js";

const STORAGE_KEY = "coneckin_landing_theme";

function currentTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  setText("theme-toggle", theme === "dark" ? "Tema Terang" : "Tema Gelap");
}

export function initTheme() {
  applyTheme(currentTheme());
  onEvent("theme-toggle", "click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
  });
}
