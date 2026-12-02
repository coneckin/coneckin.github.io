// Konfigurasi endpoint produksi & konstanta Dashboard Admin (konvensi Croot.js)

export const DEFAULT_API_BASE = 'https://panlink.alwaysdata.net';
export const REQUEST_TIMEOUT_MS = 10000;

export const STORAGE_KEYS = {
  TOKEN: 'coneckin_admin_token',
  API_BASE: 'coneckin_admin_api_base',
  THEME: 'coneckin_theme'
};

export const REPORT_CODES = [
  'NO_WIFI',
  'UNKNOWN_PORTAL',
  'LOAD_FAILED',
  'TIMEOUT',
  'HOST_MISMATCH',
  'NO_USER_FIELD',
  'NO_SUBMIT',
  'NO_PASSWORD_FIELD',
  'LOGIN_TIMEOUT',
  'OTHER'
];

export const HOST_PATTERN = /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/;
