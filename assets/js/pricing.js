// Shop prices for catalogue products (owner, 2026-11-28): everything sold on its own in the catalogue is listed above its
// net price — +20 %, graphics cards +40 %, GeForce RTX 5080 and AI / professional cards ×2, GeForce RTX 5090 ×3.
// GILTRO builds are NOT affected: house PCs, the gaming PC range, workstations, servers and every configurator total keep
// their own prices (the builder works from the net part prices in parts.js). Prices end in 9, like the rest of the shop.
const AI_GPU = /RTX\s?PRO|\bRTX\s?A\d{3,4}\b|\bAda\b|\bH1\d0\b|\bH200\b|\bL40S?\b|\bA100\b|Quadro|Radeon\s?PRO|Instinct|Tesla/i;

export function markupOf(kind, chipOrName = '') {
  if (kind !== 'gpu') return 1.2;
  const s = String(chipOrName);
  return /\b5090\b/.test(s) ? 3 : /\b5080\b/.test(s) || AI_GPU.test(s) ? 2 : 1.4;
}
// Shelf prices that end in 99 in every country (owner, 2026-11-29). Prices stay in AED excluding VAT; shelfNet() gives the
// AED net whose price on this market's shelf (net × rate × (1 + VAT where included)) is the nearest …99 from 1,000 and
// …9 from 10, so cart and checkout add up exactly what was shown. backend/pricing.py does the same sums.
export const NO_CHARM = new Set(['luxury-phones', 'smartphones']);   // owner: "dont touch the phones for now"
export function charm(x) {
  if (x == null) return x;
  if (x >= 1000) return Math.round((x + 1) / 100) * 100 - 1;
  if (x >= 10) return Math.round((x + 1) / 10) * 10 - 1;
  return x;
}
export const shelfFactor = m => (+m.rate || 1) * (m.incl ? 1 + (+m.vat || 0) : 1);
// ELIXIR (owner, 2026-11-30: "don't make all like 9999, it looks cheap"): the custom-loop builds are priced in round
// figures, the nearest 50 in the visitor's currency. shelfCat() gives a product's rounding class.
export const shelfCat = p => (p?.series === 'elixir' ? 'elixir' : p?.cat);
export function shelfNet(net, m, cat) {
  if (net == null || NO_CHARM.has(cat)) return net;
  const f = shelfFactor(m);
  if (cat === 'elixir') return f <= 0 ? net : Math.round(net * f / 50) * 50 / f;
  return f <= 0 || net * f < 10 ? net : charm(net * f) / f;
}
export function retail(price, kind, chipOrName) {
  if (price == null) return price;
  return Math.round(price * markupOf(kind, chipOrName) / 10) * 10 - 1;
}
