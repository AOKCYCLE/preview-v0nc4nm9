// Compare list (owner, 2026-11-29: "i want this comparison beside my cart … like benchmark … if we are in component or
// product can be compared from the same family"). Products are compared only with their own kind: graphics cards with
// graphics cards, processors with processors, PCs with PCs (gaming PCs, workstations and servers are one kind), so the
// list is kept per kind, up to four in each. Stored in the browser only; compare.html shows it (comparepage.js).
const KEY = 'compare.v1';
export const CMP_MAX = 4;
const PC_CATS = new Set(['gaming-pcs', 'workstations', 'servers']);
export const cmpGroup = p => (PC_CATS.has(p?.cat) ? 'pcs' : p?.cat || 'other');

let store = {};
try {
  const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
  for (const [g, ids] of Object.entries(raw && typeof raw === 'object' ? raw : {})) {
    const ok = (Array.isArray(ids) ? ids : []).filter(x => typeof x === 'string' && /^[\w.~:-]{1,160}$/.test(x)).slice(0, CMP_MAX);
    if (ok.length && /^[a-z0-9-]{1,40}$/.test(g)) store[g] = [...new Set(ok)];
  }
} catch { store = {}; }
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* private mode: the list lives for this page */ }
  document.dispatchEvent(new CustomEvent('compare:change'));
};

export const cmpIds = g => (store[g] || []).slice();
export const cmpGroups = () => Object.keys(store).filter(g => store[g]?.length);
export const cmpCount = () => Object.values(store).reduce((n, a) => n + a.length, 0);
export const inCmp = id => Object.values(store).some(a => a.includes(id));
// → { on, group, n, full }: on = it is in the list now; full = the kind already has four
export function toggleCmp(p) {
  if (!p?.id) return { on: false, group: null, n: 0 };
  const g = cmpGroup(p), a = store[g] || [], i = a.indexOf(p.id);
  if (i >= 0) { a.splice(i, 1); if (a.length) store[g] = a; else delete store[g]; save(); return { on: false, group: g, n: a.length }; }
  if (a.length >= CMP_MAX) return { on: false, group: g, n: a.length, full: true };
  store[g] = [...a, p.id]; save();
  return { on: true, group: g, n: a.length + 1 };
}
export function removeCmp(id) {
  for (const g of Object.keys(store)) { store[g] = store[g].filter(x => x !== id); if (!store[g].length) delete store[g]; }
  save();
}
export function clearCmp(g) { if (g) delete store[g]; else store = {}; save(); }
