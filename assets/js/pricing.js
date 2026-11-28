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
export function retail(price, kind, chipOrName) {
  if (price == null) return price;
  return Math.round(price * markupOf(kind, chipOrName) / 10) * 10 - 1;
}
