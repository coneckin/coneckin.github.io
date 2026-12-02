// Klien HTTP REST API Admin Coneckin (Bearer Token + timeout + pesan galat terstruktur)

import { DEFAULT_API_BASE, REQUEST_TIMEOUT_MS } from '../config/admin-url.js';

export function sanitizeApiBase(input) {
  const raw = String(input || DEFAULT_API_BASE).trim().replace(/\/+$/, '');
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (u.protocol === 'http:' && u.hostname !== 'localhost' && u.hostname !== '127.0.0.1') {
      return null;
    }
    return u.origin + u.pathname.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

function mapApiError(status, code) {
  if (status === 401 || code === 'tidak_diizinkan') {
    return 'Token admin salah atau tidak valid (401).';
  }
  if (status === 409 || code === 'portal_sudah_ada') {
    return 'Host portal tersebut sudah terdaftar di basis data (409).';
  }
  if (status === 404 || code === 'tidak_ditemukan') {
    return 'Data yang dimaksud tidak ditemukan di server (404).';
  }
  if (status === 429 || code === 'terlalu_banyak_permintaan') {
    return 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi (429).';
  }
  if (status === 503 && code === 'admin_belum_diatur') {
    return 'Variabel ADMIN_TOKEN belum diatur pada server produksi (503).';
  }
  if (status === 503) {
    return 'Basis data MongoDB pada server sedang tidak siap (503).';
  }
  if (status === 400) {
    return 'Data atau parameter masukan tidak valid (400).';
  }
  return `Permintaan gagal dengan status HTTP ${status}.`;
}

export async function apiRequest({ baseUrl, token, path, method = 'GET', body = null, auth = true }) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const headers = { Accept: 'application/json' };
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== null) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(mapApiError(res.status, data.error));
      err.status = res.status;
      err.code = data.error || null;
      throw err;
    }
    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Waktu tunggu habis (10 detik). Server tidak merespons.');
    }
    if (err.status) throw err;
    throw new Error(
      'Gagal terhubung ke server API. Pastikan server aktif dan patch CORS admin sudah terpasang di Alwaysdata.'
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export function fetchHealth(baseUrl) {
  return apiRequest({ baseUrl, path: '/health', auth: false });
}

export function fetchAllPortals(baseUrl, token) {
  return apiRequest({ baseUrl, token, path: '/portals?all=true' });
}

export function createPortal(baseUrl, token, payload) {
  return apiRequest({ baseUrl, token, path: '/portals', method: 'POST', body: payload });
}

export function updatePortal(baseUrl, token, host, payload) {
  return apiRequest({
    baseUrl,
    token,
    path: `/portals/${encodeURIComponent(host)}`,
    method: 'PUT',
    body: payload
  });
}

export function deletePortal(baseUrl, token, host) {
  return apiRequest({
    baseUrl,
    token,
    path: `/portals/${encodeURIComponent(host)}`,
    method: 'DELETE'
  });
}

export function fetchConfig(baseUrl) {
  return apiRequest({ baseUrl, path: '/config', auth: false });
}

export function updateConfig(baseUrl, token, payload) {
  return apiRequest({ baseUrl, token, path: '/config', method: 'PUT', body: payload });
}

export function fetchReports(baseUrl, token, { host = '', code = '', limit = 50 } = {}) {
  const params = new URLSearchParams();
  if (host) params.set('host', host);
  if (code) params.set('code', code);
  if (limit) params.set('limit', String(limit));
  const qs = params.toString();
  return apiRequest({ baseUrl, token, path: `/reports${qs ? `?${qs}` : ''}` });
}

export function deleteReport(baseUrl, token, id) {
  return apiRequest({
    baseUrl,
    token,
    path: `/reports/${encodeURIComponent(id)}`,
    method: 'DELETE'
  });
}
