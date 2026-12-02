// Utilitas DOM aman bebas XSS (murni createElement & textContent) — konvensi Croot.js

export function $(id) {
  return document.getElementById(id);
}

export function clear(node) {
  while (node && node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'className') {
      node.className = v;
    } else if (k === 'text') {
      node.textContent = String(v);
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else {
      node.setAttribute(k, String(v));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

export function formatDateTime(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

export function showToast(message, tone = 'ok') {
  const container = $('toast-container');
  if (!container) return;
  const toast = el('div', {
    className: `toast ${tone === 'err' ? 'toast-err' : 'toast-ok'}`,
    text: message
  });
  container.appendChild(toast);
  window.setTimeout(() => {
    toast.remove();
  }, 3600);
}
