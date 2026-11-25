// Controller utama landing page Coneckin: memuat versi, pengumuman, dan direktori portal.
import {
  APK_FALLBACK_URL,
  DEFAULT_PORTALS,
  URL_CONFIG,
  URL_HEALTH,
  URL_PORTALS
} from "../config/url.js";
import { getJSON, isTrustedApkUrl } from "../lib/api.js";
import { clearChildren, getEl, hide, onEvent, setHref, setText, show } from "../lib/dom.js";

let allPortals = DEFAULT_PORTALS.slice();

function copyHost(host, button) {
  if (!navigator.clipboard) return;
  navigator.clipboard.writeText(host).then(() => {
    const prev = button.textContent;
    button.textContent = "Tersalin";
    setTimeout(() => {
      button.textContent = prev;
    }, 1500);
  }).catch(() => {});
}

function renderPortals(list) {
  const container = getEl("portal-list");
  if (!container) return;
  clearChildren(container);

  if (!list.length) {
    const empty = document.createElement("div");
    empty.className = "card muted";
    empty.textContent = "Tidak ada portal yang cocok dengan kata pencarian.";
    container.appendChild(empty);
    return;
  }

  for (const item of list) {
    const card = document.createElement("div");
    card.className = "card portal-card";

    const info = document.createElement("div");
    info.className = "portal-info";

    const nameEl = document.createElement("span");
    nameEl.className = "portal-name";
    nameEl.textContent = item.name || item.host;

    const hostEl = document.createElement("span");
    hostEl.className = "portal-host";
    hostEl.textContent = item.host;

    info.appendChild(nameEl);
    info.appendChild(hostEl);

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "Salin";
    copyBtn.setAttribute("aria-label", `Salin alamat portal ${item.host}`);
    copyBtn.addEventListener("click", () => copyHost(item.host, copyBtn));

    card.appendChild(info);
    card.appendChild(copyBtn);
    container.appendChild(card);
  }
}

function filterPortals(keyword) {
  const q = keyword.trim().toLowerCase();
  if (!q) {
    renderPortals(allPortals);
    return;
  }
  const filtered = allPortals.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.host.toLowerCase().includes(q)
  );
  renderPortals(filtered);
}

async function loadConfig() {
  try {
    const cfg = await getJSON(URL_CONFIG);
    if (cfg && typeof cfg.latestVersion === "string" && cfg.latestVersion.trim()) {
      setText("version-badge", `Versi terbaru: v${cfg.latestVersion.trim()}`);
    } else {
      setText("version-badge", "Rilis terbaru tersedia di GitHub");
    }

    const apkUrl = isTrustedApkUrl(cfg?.downloadUrl) ? cfg.downloadUrl : APK_FALLBACK_URL;
    setHref("download-btn", apkUrl);

    if (cfg && typeof cfg.message === "string" && cfg.message.trim()) {
      setText("announcement-text", cfg.message.trim());
      show("announcement-banner");
    } else {
      hide("announcement-banner");
    }
  } catch {
    setText("version-badge", "Unduh rilis terbaru di GitHub");
    setHref("download-btn", APK_FALLBACK_URL);
    hide("announcement-banner");
  }
}

async function loadPortals() {
  try {
    const data = await getJSON(URL_PORTALS);
    const portals = Array.isArray(data?.portals)
      ? data.portals.filter((p) => p && typeof p.host === "string" && p.host.trim())
      : [];

    if (portals.length > 0) {
      allPortals = portals.map((p) => ({
        name: typeof p.name === "string" && p.name.trim() ? p.name.trim() : p.host.trim(),
        host: p.host.trim().toLowerCase()
      }));
      setText("portal-meta", `Menampilkan ${allPortals.length} portal kampus aktif dari server Coneckin.`);
    } else {
      allPortals = DEFAULT_PORTALS.slice();
      setText("portal-meta", "Menampilkan direktori cadangan lokal (ULBI).");
    }
  } catch {
    allPortals = DEFAULT_PORTALS.slice();
    setText("portal-meta", "Server sedang tidak terjangkau. Menampilkan direktori cadangan lokal (ULBI).");
  }
  renderPortals(allPortals);
}

async function loadHealth() {
  const badge = getEl("api-status-badge");
  if (!badge) return;
  try {
    const res = await getJSON(URL_HEALTH, 5000);
    if (res && res.ok && res.db) {
      badge.textContent = "Server API & Database Aktif";
      badge.className = "badge ok";
    } else {
      badge.textContent = "Server API Aktif (DB sinkronisasi)";
      badge.className = "badge warn";
    }
  } catch {
    badge.textContent = "Mode Cadangan (API offline)";
    badge.className = "badge warn";
  }
}

export function initLanding() {
  onEvent("portal-search", "input", (e) => {
    filterPortals(e.target.value || "");
  });

  // Muat seluruh endpoint publik secara paralel tanpa memblokir tombol unduh APK.
  Promise.allSettled([loadConfig(), loadPortals(), loadHealth()]);
}
