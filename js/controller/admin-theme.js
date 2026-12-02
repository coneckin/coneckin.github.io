// Pengatur tema gelap/terang Dashboard Admin (konvensi Croot.js)

import { STORAGE_KEYS } from '../config/admin-url.js';
import { $ } from '../lib/admin-dom.js';

function applyTheme(theme) {
  const root = document.documentElement;
  const btn = $('btn-theme');
  if (theme === 'light') {
    root.setAttribute('data-theme', 'light');
    if (btn) btn.textContent = 'Tema Gelap';
  } else {
    root.removeAttribute('data-theme');
    if (btn) btn.textContent = 'Tema Terang';
  }
}

export function initTheme() {
  const saved = window.localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
  applyTheme(saved);

  const btn = $('btn-theme');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    window.localStorage.setItem(STORAGE_KEYS.THEME, next);
    applyTheme(next);
  });
}
