// Titik masuk modul Dashboard Web Admin (konvensi modular Croot.js)

import { initTheme } from './controller/admin-theme.js';
import { initAdminDashboard } from './controller/admin.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initAdminDashboard();
});
