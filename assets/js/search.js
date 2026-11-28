// Client-side search with typo tolerance, synonyms and Arabic aliases.
// Production: Meilisearch / Algolia / OpenSearch with the same synonym lists (see ARCHITECTURE.md).
import { CATEGORIES } from './catalog.js?v=10da9685a0';

const SYN = {
  gpu: ['graphics', 'rtx', 'radeon', 'geforce'], graphics: ['gpu'], vga: ['gpu', 'graphics'],
  cpu: ['processor', 'ryzen', 'core'], processor: ['cpu'],
  ram: ['memory', 'ddr5'], memory: ['ram'],
  ssd: ['storage', 'nvme'], nvme: ['ssd'], storage: ['ssd'],
  psu: ['power', 'supply', 'watt'], aio: ['liquid', 'cooling'], cooler: ['cooling'],
  phone: ['smartphone', 'iphone', 'galaxy', 'pixel'], mobile: ['smartphone'], iphone: ['apple'],
  laptop: ['notebook', 'laptops'], notebook: ['laptop'], screen: ['monitor', 'display'], display: ['monitor'],
  pc: ['gaming', 'desktop', 'anubis', 'osiris', 'bastet'], desktop: ['pc'], workstation: ['thoth', 'workstations'], server: ['ptah', 'servers'],
  headphones: ['headset'], keyboard: ['keyboards'], mouse: ['mice'],
};
const AR = {
  'ايفون': 'iphone', 'آيفون': 'iphone', 'سامسونج': 'samsung', 'جالكسي': 'galaxy', 'جوال': 'phone', 'هاتف': 'phone', 'موبايل': 'phone',
  'كرت': 'gpu', 'شاشة': 'monitor', 'معالج': 'cpu', 'رام': 'ram', 'ذاكرة': 'ram', 'لابتوب': 'laptop', 'محمول': 'laptop',
  'تبريد': 'cooling', 'مزود': 'psu', 'هيكل': 'case', 'كيس': 'case', 'جهاز': 'pc', 'العاب': 'gaming', 'ألعاب': 'gaming',
  'كيبورد': 'keyboard', 'ماوس': 'mouse', 'سماعة': 'headset', 'خادم': 'server', 'سيرفر': 'server',
};

const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}.]+/gu, ' ').trim();

function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

const index = new WeakMap();
function doc(p) {
  let d = index.get(p);
  if (!d) {
    const c = CATEGORIES.find(c => c.id === p.cat);
    const text = norm([p.name, p.brand, p.sku, p.model, p.cat, c?.en, p.series, p.short, ...Object.values(p.specs || {}), ...(p.colors || []).map(x => x.n)].join(' '));
    d = { text, words: [...new Set(text.split(' '))], name: norm(p.name) };
    index.set(p, d);
  }
  return d;
}

function scoreToken(tok, d) {
  let best = 0;
  for (const w of d.words) {
    if (w === tok) return 3;
    if (w.startsWith(tok)) best = Math.max(best, 2.2);
    else if (tok.length >= 3 && !/^\d+$/.test(tok) && w.includes(tok)) best = Math.max(best, 1.4);
    // Model numbers (tokens with digits) must match exactly — 5090 must not find 5080.
    else if (tok.length >= 4 && !/\d/.test(tok) && lev(tok, w, tok.length >= 7 ? 2 : 1) <= (tok.length >= 7 ? 2 : 1)) best = Math.max(best, 1);
  }
  return best;
}

// The shop's product number (its SKU): "3", "#3", "SKU 3" or "No. 3" finds exactly that product.
const NUMBER = /^(?:#|sku\s*:?\s*|no\.?\s*)?(\d{1,6})$/i;
export function search(query, items, limit = Infinity) {
  const n = String(query || '').trim().match(NUMBER)?.[1];
  if (n) { const hit = items.filter(p => p.no === +n || p.cv?.some(v => v.no === +n)); if (hit.length) return hit.slice(0, limit); }
  const raw = norm(query).split(' ').filter(Boolean).map(t => AR[t] || t);
  if (!raw.length) return items.slice(0, limit);
  const out = [];
  for (const p of items) {
    const d = doc(p); let total = 0, ok = true;
    for (const tok of raw) {
      let s = scoreToken(tok, d);
      if (s < 1 && SYN[tok]) s = Math.max(...SYN[tok].map(x => scoreToken(x, d) * .8));
      if (s < 1) { ok = false; break; }
      total += s;
    }
    if (ok) { if (d.name.startsWith(raw[0])) total += 2; out.push([total, p]); }
  }
  return out.sort((a, b) => b[0] - a[0]).slice(0, limit).map(x => x[1]);
}
