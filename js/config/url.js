// Konfigurasi terpusat alamat API dan rilis GitHub Coneckin.
export const API_BASE = "https://panlink.alwaysdata.net";
export const URL_HEALTH = `${API_BASE}/health`;
export const URL_PORTALS = `${API_BASE}/portals`;
export const URL_CONFIG = `${API_BASE}/config`;

export const GITHUB_REPO = "coneckin/coneckin";
export const APK_FALLBACK_URL =
  `https://github.com/${GITHUB_REPO}/releases/latest/download/coneckin.apk`;
export const RELEASES_URL =
  `https://github.com/${GITHUB_REPO}/releases`;

// Direktori cadangan jika server API sedang tidak dapat dijangkau.
export const DEFAULT_PORTALS = [
  { name: "ULBI", host: "ypbpi.hotspot" }
];
