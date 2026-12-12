// Saves progress in the browser (best shots per level, last level). Fails quietly if storage is blocked.
const KEY = 'function-artillery';
export function load(){
  try { const d = JSON.parse(localStorage.getItem(KEY)); return {best:d?.best || {}, last:d?.last || 0}; }
  catch { return {best:{}, last:0}; }
}
export function save(data){ try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} }
