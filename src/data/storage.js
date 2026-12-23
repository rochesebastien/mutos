// localStorage peut être plein, bloqué (navigation privée) ou contenir n'importe quoi
const PREFIX = 'mutos:';

export function load(key) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key)) ?? {};
  } catch {
    return {};
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch { /* la partie continue, sans sauvegarde */ }
}
