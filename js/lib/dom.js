// Utilitas manipulasi DOM aman bergaya Croot.js (tanpa innerHTML untuk data eksternal).

export function getEl(id) {
  return document.getElementById(id);
}

export function setText(id, text) {
  const el = getEl(id);
  if (el) el.textContent = text;
}

export function setHref(id, url) {
  const el = getEl(id);
  if (el) el.setAttribute("href", url);
}

export function show(id) {
  const el = getEl(id);
  if (el) el.classList.remove("hidden");
}

export function hide(id) {
  const el = getEl(id);
  if (el) el.classList.add("hidden");
}

export function onEvent(id, eventName, handler) {
  const el = getEl(id);
  if (el) el.addEventListener(eventName, handler);
}

export function clearChildren(el) {
  while (el && el.firstChild) {
    el.removeChild(el.firstChild);
  }
}
