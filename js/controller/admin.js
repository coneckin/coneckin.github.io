// Controller utama Dashboard Web Admin Coneckin (konvensi Croot.js)

import { DEFAULT_API_BASE, HOST_PATTERN, REPORT_CODES, STORAGE_KEYS } from '../config/admin-url.js';
import {
  createPortal,
  deletePortal,
  deleteReport,
  fetchAllPortals,
  fetchConfig,
  fetchHealth,
  fetchReports,
  sanitizeApiBase,
  updateConfig,
  updatePortal
} from '../lib/admin-api.js';
import { $, clear, el, formatDateTime, showToast } from '../lib/admin-dom.js';

const state = {
  baseUrl: DEFAULT_API_BASE,
  token: '',
  portals: [],
  config: null,
  reportsData: null,
  health: null
};

function normalizeHostInput(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .split('?')[0];
}

function setHealthPill(ok, db) {
  const pill = $('health-pill');
  if (!pill) return;
  if (ok && db) {
    pill.className = 'pill pill-ok';
    pill.textContent = 'API & DB Aktif';
  } else if (ok) {
    pill.className = 'pill pill-warn';
    pill.textContent = 'API Aktif, DB Siaga';
  } else {
    pill.className = 'pill pill-err';
    pill.textContent = 'API Tidak Terjangkau';
  }
}

async function checkPublicHealth(baseUrl) {
  try {
    const h = await fetchHealth(baseUrl);
    state.health = h;
    setHealthPill(Boolean(h.ok), Boolean(h.db));
  } catch {
    state.health = null;
    setHealthPill(false, false);
  }
}

function showView(loggedIn) {
  $('auth-section').classList.toggle('hidden', loggedIn);
  $('dashboard-section').classList.toggle('hidden', !loggedIn);
  $('btn-logout').classList.toggle('hidden', !loggedIn);
  if (loggedIn) {
    $('active-api-label').textContent = `Terhubung ke ${state.baseUrl} (basis data coneckin_db)`;
  }
}

function logout(notice = 'Sesi admin ditutup.') {
  state.token = '';
  window.sessionStorage.removeItem(STORAGE_KEYS.TOKEN);
  $('input-admin-token').value = '';
  showView(false);
  if (notice) showToast(notice, 'ok');
}

function renderKpis() {
  const totalPortals = state.portals.length;
  const verifiedCount = state.portals.filter((p) => p.verified !== false).length;
  $('kpi-portals').textContent = `${verifiedCount} / ${totalPortals}`;
  $('kpi-portals-sub').textContent = `${verifiedCount} terverifikasi, ${totalPortals - verifiedCount} menunggu`;

  const cfg = state.config;
  $('kpi-version').textContent = cfg?.latestVersion ? `v${cfg.latestVersion}` : '-';
  $('kpi-version-sub').textContent = cfg
    ? `Min. versionCode: ${cfg.minSupportedCode}`
    : 'Belum dimuat';

  const rep = state.reportsData;
  $('kpi-reports').textContent = rep ? String(rep.total) : '-';
  $('kpi-reports-sub').textContent = rep
    ? `Menampilkan ${rep.count} entri (retensi 90 hari)`
    : 'Belum dimuat';

  const h = state.health;
  if (h && h.ok && h.db) {
    $('kpi-health').textContent = 'Aktif';
    $('kpi-health-sub').textContent = `MongoDB terhubung (${formatDateTime(h.time)})`;
  } else if (h && h.ok) {
    $('kpi-health').textContent = 'DB Siaga';
    $('kpi-health-sub').textContent = 'Server hidup, MongoDB belum siap';
  } else {
    $('kpi-health').textContent = 'Offline';
    $('kpi-health-sub').textContent = 'Gagal memeriksa /health';
  }
}

function renderPortalsTable() {
  const tbody = $('portals-tbody');
  clear(tbody);
  const query = ($('portal-search').value || '').trim().toLowerCase();
  const filtered = state.portals.filter(
    (p) => !query || p.name.toLowerCase().includes(query) || p.host.toLowerCase().includes(query)
  );

  $('portal-count-info').textContent = `Menampilkan ${filtered.length} dari ${state.portals.length} portal terdaftar.`;

  if (filtered.length === 0) {
    tbody.appendChild(
      el('tr', {}, el('td', { colspan: '5', className: 'muted', text: 'Tidak ada portal yang cocok.' }))
    );
    return;
  }

  for (const portal of filtered) {
    const isVerified = portal.verified !== false;
    const statusPill = el('span', {
      className: `pill ${isVerified ? 'pill-ok' : 'pill-warn'}`,
      text: isVerified ? 'Terverifikasi' : 'Belum Verifikasi'
    });

    const toggleBtn = el('button', {
      type: 'button',
      className: 'btn btn-outline btn-sm',
      text: isVerified ? 'Nonaktifkan' : 'Verifikasi',
      onClick: () => handleToggleVerify(portal)
    });

    const editBtn = el('button', {
      type: 'button',
      className: 'btn btn-outline btn-sm',
      text: 'Ubah',
      onClick: () => openEditModal(portal)
    });

    const delBtn = el('button', {
      type: 'button',
      className: 'btn btn-danger-outline btn-sm',
      text: 'Hapus',
      onClick: () => handleDeletePortal(portal)
    });

    const actions = el('div', { className: 'row-actions' }, [toggleBtn, editBtn, delBtn]);

    tbody.appendChild(
      el('tr', {}, [
        el('td', { text: portal.name }),
        el('td', {}, el('code', { text: portal.host })),
        el('td', {}, statusPill),
        el('td', { className: 'muted small', text: formatDateTime(portal.createdAt) }),
        el('td', { className: 'col-actions' }, actions)
      ])
    );
  }
}

function renderConfig() {
  const cfg = state.config;
  if (!cfg) return;
  $('config-min-code').value = String(cfg.minSupportedCode ?? 0);
  $('config-message').value = cfg.message || '';
  updateMessagePreview();

  $('cfg-latest-version').textContent = cfg.latestVersion ? `v${cfg.latestVersion}` : 'Tidak tersedia';
  $('cfg-latest-code').textContent = cfg.latestCode !== null && cfg.latestCode !== undefined
    ? String(cfg.latestCode)
    : '-';

  const link = $('cfg-download-url');
  const url = typeof cfg.downloadUrl === 'string' ? cfg.downloadUrl : '';
  if (url.startsWith('https://github.com/coneckin/coneckin/releases/')) {
    link.href = url;
    link.textContent = url;
  } else {
    link.removeAttribute('href');
    link.textContent = '-';
  }
}

function updateMessagePreview() {
  const msg = ($('config-message').value || '').trim();
  $('config-char-count').textContent = `${msg.length} / 500`;
  const preview = $('cfg-banner-preview');
  if (msg.length > 0) {
    preview.textContent = msg;
    preview.classList.remove('muted');
  } else {
    preview.textContent = 'Tidak ada pengumuman aktif.';
    preview.classList.add('muted');
  }
}

function renderBarDistribution(containerId, mapObj) {
  const box = $(containerId);
  clear(box);
  const entries = Object.entries(mapObj || {}).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) {
    box.appendChild(el('p', { className: 'muted small', text: 'Belum ada data laporan pada filter ini.' }));
    return;
  }
  const maxVal = Math.max(...entries.map(([, v]) => v), 1);
  for (const [label, count] of entries) {
    const pct = Math.max(4, Math.round((count / maxVal) * 100));
    const fill = el('div', { className: 'bar-fill' });
    fill.style.width = `${pct}%`;
    box.appendChild(
      el('div', { className: 'bar-row' }, [
        el('div', { className: 'bar-head' }, [
          el('code', { text: label }),
          el('strong', { text: String(count) })
        ]),
        el('div', { className: 'bar-track' }, fill)
      ])
    );
  }
}

function renderReports() {
  const data = state.reportsData;
  const tbody = $('reports-tbody');
  clear(tbody);
  if (!data) return;

  renderBarDistribution('summary-by-code', data.summary?.byCode);
  renderBarDistribution('summary-by-host', data.summary?.byHost);

  $('report-count-info').textContent = `Menampilkan ${data.count} dari ${data.total} total laporan yang cocok.`;

  const list = Array.isArray(data.reports) ? data.reports : [];
  if (list.length === 0) {
    tbody.appendChild(
      el('tr', {}, el('td', { colspan: '7', className: 'muted', text: 'Tidak ada laporan gangguan.' }))
    );
    return;
  }

  for (const rep of list) {
    const id = rep._id ? String(rep._id) : '';
    const delBtn = el('button', {
      type: 'button',
      className: 'btn btn-danger-outline btn-sm',
      text: 'Hapus',
      onClick: () => handleDeleteReport(id, rep)
    });

    tbody.appendChild(
      el('tr', {}, [
        el('td', { className: 'muted small', text: formatDateTime(rep.createdAt) }),
        el('td', {}, el('code', { text: rep.host || '-' })),
        el('td', {}, el('span', { className: 'pill pill-warn', text: rep.code || '-' })),
        el('td', { text: rep.appVersion ? `${rep.appVersion} (#${rep.appCode ?? '-'})` : '-' }),
        el('td', { text: rep.androidSdk ? `API ${rep.androidSdk}` : '-' }),
        el('td', { text: rep.manufacturer || '-' }),
        el('td', { className: 'col-actions' }, id ? delBtn : el('span', { className: 'muted', text: '-' }))
      ])
    );
  }
}

async function loadReports() {
  const rawHost = $('filter-host').value;
  const host = rawHost ? normalizeHostInput(rawHost) : '';
  if (rawHost && !HOST_PATTERN.test(host)) {
    showToast('Format host filter tidak valid.', 'err');
    return;
  }
  const code = $('filter-code').value;
  const limit = Number($('filter-limit').value) || 50;

  const rep = await fetchReports(state.baseUrl, state.token, { host, code, limit });
  state.reportsData = rep;
  renderReports();
  renderKpis();
}

async function loadAllData() {
  const btn = $('btn-refresh-all');
  if (btn) btn.disabled = true;
  try {
    const [health, portalsRes, configRes, reportsRes] = await Promise.all([
      fetchHealth(state.baseUrl).catch(() => null),
      fetchAllPortals(state.baseUrl, state.token),
      fetchConfig(state.baseUrl),
      fetchReports(state.baseUrl, state.token, {
        host: normalizeHostInput($('filter-host').value),
        code: $('filter-code').value,
        limit: Number($('filter-limit').value) || 50
      })
    ]);

    state.health = health;
    setHealthPill(Boolean(health?.ok), Boolean(health?.db));
    state.portals = Array.isArray(portalsRes.portals) ? portalsRes.portals : [];
    state.config = configRes;
    state.reportsData = reportsRes;

    renderKpis();
    renderPortalsTable();
    renderConfig();
    renderReports();
  } catch (err) {
    if (err.status === 401) {
      logout('Sesi tidak valid atau token berubah. Silakan masuk kembali.');
      return;
    }
    showToast(err.message, 'err');
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleCreatePortal(event) {
  event.preventDefault();
  const name = $('portal-name').value.trim();
  const host = normalizeHostInput($('portal-host').value);
  const verified = $('portal-verified').checked;

  if (!name || name.length > 60) {
    showToast('Nama kampus wajib diisi (maks. 60 karakter).', 'err');
    return;
  }
  if (!host || !HOST_PATTERN.test(host)) {
    showToast('Host portal tidak valid (contoh: ypbpi.hotspot).', 'err');
    return;
  }

  const btn = $('btn-create-portal');
  btn.disabled = true;
  try {
    await createPortal(state.baseUrl, state.token, { name, host, verified });
    $('portal-create-form').reset();
    $('portal-verified').checked = true;
    showToast(`Portal ${name} (${host}) berhasil ditambahkan.`);
    await loadAllData();
  } catch (err) {
    showToast(err.message, 'err');
  } finally {
    btn.disabled = false;
  }
}

async function handleToggleVerify(portal) {
  const nextVerified = portal.verified === false;
  try {
    await updatePortal(state.baseUrl, state.token, portal.host, { verified: nextVerified });
    showToast(
      `Portal ${portal.host} ${nextVerified ? 'diverifikasi' : 'dinonaktifkan'}.`
    );
    await loadAllData();
  } catch (err) {
    showToast(err.message, 'err');
  }
}

function openEditModal(portal) {
  $('edit-portal-host').value = portal.host;
  $('edit-portal-name').value = portal.name;
  $('edit-portal-verified').checked = portal.verified !== false;
  $('edit-modal').classList.remove('hidden');
  $('edit-portal-name').focus();
}

function closeEditModal() {
  $('edit-modal').classList.add('hidden');
}

async function handleEditPortalSubmit(event) {
  event.preventDefault();
  const host = $('edit-portal-host').value;
  const name = $('edit-portal-name').value.trim();
  const verified = $('edit-portal-verified').checked;

  if (!name || name.length > 60) {
    showToast('Nama kampus wajib diisi (maks. 60 karakter).', 'err');
    return;
  }

  const btn = $('btn-save-portal-edit');
  btn.disabled = true;
  try {
    await updatePortal(state.baseUrl, state.token, host, { name, verified });
    closeEditModal();
    showToast(`Portal ${host} berhasil diperbarui.`);
    await loadAllData();
  } catch (err) {
    showToast(err.message, 'err');
  } finally {
    btn.disabled = false;
  }
}

async function handleDeletePortal(portal) {
  const ok = window.confirm(`Hapus portal "${portal.name}" (${portal.host}) dari direktori Coneckin?`);
  if (!ok) return;
  try {
    await deletePortal(state.baseUrl, state.token, portal.host);
    showToast(`Portal ${portal.host} berhasil dihapus.`);
    await loadAllData();
  } catch (err) {
    showToast(err.message, 'err');
  }
}

async function handleSaveConfig(event) {
  event.preventDefault();
  const minRaw = $('config-min-code').value.trim();
  const minSupportedCode = Number(minRaw);
  const message = $('config-message').value.trim();

  if (!Number.isInteger(minSupportedCode) || minSupportedCode < 0 || minSupportedCode > 1000000) {
    showToast('minSupportedCode harus bilangan bulat antara 0 dan 1.000.000.', 'err');
    return;
  }
  if (message.length > 500) {
    showToast('Pesan pengumuman maksimal 500 karakter.', 'err');
    return;
  }

  const btn = $('btn-save-config');
  btn.disabled = true;
  try {
    await updateConfig(state.baseUrl, state.token, { minSupportedCode, message });
    showToast('Konfigurasi aplikasi berhasil disimpan.');
    await loadAllData();
  } catch (err) {
    showToast(err.message, 'err');
  } finally {
    btn.disabled = false;
  }
}

async function handleDeleteReport(id, rep) {
  if (!id) return;
  const ok = window.confirm(`Hapus laporan ${rep.code} untuk host ${rep.host}?`);
  if (!ok) return;
  try {
    await deleteReport(state.baseUrl, state.token, id);
    showToast('Laporan berhasil dihapus.');
    await loadReports();
  } catch (err) {
    showToast(err.message, 'err');
  }
}

function initTabs() {
  const tabs = document.querySelectorAll('.tab');
  const panels = {
    portals: $('panel-portals'),
    config: $('panel-config'),
    reports: $('panel-reports')
  };

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      for (const t of tabs) {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      }
      for (const [key, panel] of Object.entries(panels)) {
        panel.classList.toggle('hidden', key !== target);
      }
    });
  }
}

function populateReportCodes() {
  const select = $('filter-code');
  for (const code of REPORT_CODES) {
    select.appendChild(el('option', { value: code, text: code }));
  }
}

async function handleLoginSubmit(event) {
  event.preventDefault();
  const errorEl = $('auth-error');
  errorEl.classList.add('hidden');

  const baseUrl = sanitizeApiBase($('input-api-base').value);
  const token = $('input-admin-token').value.trim();

  if (!baseUrl) {
    errorEl.textContent = 'URL server harus memakai HTTPS (atau HTTP khusus localhost).';
    errorEl.classList.remove('hidden');
    return;
  }
  if (!token) {
    errorEl.textContent = 'ADMIN_TOKEN wajib diisi.';
    errorEl.classList.remove('hidden');
    return;
  }

  const btn = $('btn-login');
  btn.disabled = true;
  btn.textContent = 'Memverifikasi...';

  try {
    await fetchAllPortals(baseUrl, token);
    state.baseUrl = baseUrl;
    state.token = token;
    window.sessionStorage.setItem(STORAGE_KEYS.API_BASE, baseUrl);
    window.sessionStorage.setItem(STORAGE_KEYS.TOKEN, token);
    showView(true);
    showToast('Autentikasi admin berhasil.');
    await loadAllData();
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Masuk ke Dashboard';
  }
}

export function initAdminDashboard() {
  populateReportCodes();
  initTabs();

  const savedBase = sanitizeApiBase(window.sessionStorage.getItem(STORAGE_KEYS.API_BASE)) || DEFAULT_API_BASE;
  const savedToken = window.sessionStorage.getItem(STORAGE_KEYS.TOKEN) || '';

  state.baseUrl = savedBase;
  $('input-api-base').value = savedBase;
  checkPublicHealth(savedBase);

  // Event listeners
  $('auth-form').addEventListener('submit', handleLoginSubmit);
  $('btn-toggle-token').addEventListener('click', () => {
    const input = $('input-admin-token');
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    $('btn-toggle-token').textContent = isHidden ? 'Sembunyikan' : 'Lihat';
  });
  $('btn-logout').addEventListener('click', () => logout());
  $('btn-refresh-all').addEventListener('click', () => loadAllData());

  $('portal-create-form').addEventListener('submit', handleCreatePortal);
  $('portal-search').addEventListener('input', renderPortalsTable);
  $('portal-edit-form').addEventListener('submit', handleEditPortalSubmit);
  $('btn-close-modal').addEventListener('click', closeEditModal);
  $('btn-cancel-modal').addEventListener('click', closeEditModal);
  $('edit-modal').addEventListener('click', (e) => {
    if (e.target === $('edit-modal')) closeEditModal();
  });

  $('config-form').addEventListener('submit', handleSaveConfig);
  $('config-message').addEventListener('input', updateMessagePreview);
  $('btn-clear-message').addEventListener('click', () => {
    $('config-message').value = '';
    updateMessagePreview();
  });

  $('report-filter-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await loadReports();
    } catch (err) {
      showToast(err.message, 'err');
    }
  });
  $('btn-reset-filter').addEventListener('click', async () => {
    $('filter-host').value = '';
    $('filter-code').value = '';
    $('filter-limit').value = '50';
    try {
      await loadReports();
    } catch (err) {
      showToast(err.message, 'err');
    }
  });

  // Pulihkan sesi bila token masih tersimpan di sessionStorage tab ini
  if (savedToken) {
    state.token = savedToken;
    showView(true);
    loadAllData();
  }
}
