// Home page: "Which SEKHEM is right for you?" (series comparison), "Find your match" quiz, why-us numbers and
// secure-checkout payment chips. Everything is computed from the real builds — no invented FPS figures.
import { $, $$, t, esc, money, mediaHTML, hydrateMedia, refreshPrices, ICON, glyph, reduceMotion } from './ui.js';
import { PRODUCTS, SERIES, TIERS } from './catalog.js';
import { part, fullName } from './parts.js';
import { WARRANTY_YEARS, PAYMENTS, BRAND } from './config.js';
import { ACCENT_HEX } from './art.js';

// Business numbers shown on the page — edit to match your operations.
export const PROMISE = { buildDays: '5–7', priorityDays: '2–3', emirates: 7, instalments: 4 };

const FAMS = PRODUCTS.filter(p => p.family);
const rankOf = chip => { const c = String(chip || ''); return /PRO|Ada/.test(c) ? 7 : /5090/.test(c) ? 6 : /5080/.test(c) ? 5 : /5070 Ti|9070 XT/.test(c) ? 4 : /5070|9070/.test(c) ? 3 : /5060 Ti|9060/.test(c) ? 2 : 1; };
const short = s => String(s || '').replace(/[®™]/g, '').replace(/\s*\[.*?\]/g, '').replace(/\(F\)/, 'F').replace(/ Desktop Processor.*$/, '').replace(/^(NVIDIA|AMD|Intel)\s+/, '').replace(/\s+/g, ' ').trim();
const bestRange = (lo, hi) => { const a = bestFor(lo), b = bestFor(hi); return a === b ? a : `${a.split(' ')[0]} → ${b}`; };
const variants = fam => fam.family.variants.map(v => ({ fam, v, gpu: part('gpu', v.build.gpu), cpu: part('cpu', v.build.cpu), ram: part('ram', v.build.ram), ssd: part('storage', v.build.storage) }))
  .map(x => ({ ...x, rank: rankOf(x.gpu?.chip || x.gpu?.name), cores: x.cpu?.cores || 0 }));
const bestFor = r => (r >= 5 ? '4K gaming + creation' : r >= 3 ? '1440p gaming + streaming' : '1080p gaming');
const range = arr => { const u = [...new Set(arr.filter(Boolean))]; return u.length > 2 ? `${u[0]} – ${u.at(-1)}` : u.join(' or '); };

// ── Series comparison ─────────────────────────────────────────────────────
function compareHTML() {
  const cols = ['anubis', 'osiris', 'amun', 'bastet'].map(k => {
    const fams = FAMS.filter(p => p.series === k); if (!fams.length) return null;
    const all = fams.flatMap(variants).sort((a, b) => a.v.price - b.v.price);
    const top = all.at(-1), low = all[0], S = SERIES[k];
    const colors = [...new Set(all.map(x => x.v.color))];
    return { k, S, fams, low, top, all, colors,
      gpu: range(all.map(x => x.gpu?.chip).sort((a, b) => rankOf(a) - rankOf(b))), cpu: range(all.map(x => short(x.cpu?.name)).sort()),
      ram: range([...new Set(all.map(x => x.ram?.capacity))].sort((a, b) => a - b).map(c => `${c} GB`)), ssd: range([...new Set(all.map(x => x.ssd?.capacity))].sort((a, b) => a - b).map(c => `${c} TB`)) };
  }).filter(Boolean);
  const row = (label, ic, f) => `<div class="cmp-row"><span class="cmp-label">${ic ? glyph(ic, { size: 16 }) : ''}${label}</span>${cols.map(c => `<span>${f(c)}</span>`).join('')}</div>`;
  return `<div class="cmp" style="--n:${cols.length}">
    <div class="cmp-row cmp-head"><span></span>${cols.map(c => `<a class="cmp-col" href="shop.html?series=${c.k}" style="--ca:${ACCENT_HEX[c.S.accent]}">
      <span class="cmp-media">${mediaHTML(c.top.v.media, { size: 360, alt: c.S.name })}</span><i class="cmp-bar"></i><b>${esc(c.S.name)}</b><small>${t('pan.from', 'From')} <span data-price="${c.low.v.price}">${money(c.low.v.price)}</span></small></a>`).join('')}</div>
    ${row(t('cmp.best', 'Best for'), '', c => esc(bestRange(Math.min(...c.all.map(x => x.rank)), Math.max(...c.all.map(x => x.rank)))))}
    ${row(t('cmp.gpu', 'Graphics'), 'eye', c => esc(c.gpu))}
    ${row(t('cmp.cpu', 'Processor'), 'djed', c => esc(c.cpu))}
    ${row(t('cmp.ram', 'Memory'), 'was', c => esc(c.ram))}
    ${row(t('cmp.ssd', 'Storage'), 'feather', c => esc(c.ssd))}
    ${row(t('cmp.colours', 'Colours'), '', c => c.colors.map(cl => `<i class="cmp-dot ${cl}"></i>`).join(''))}
    <div class="cmp-row cmp-cta"><span></span>${cols.map(c => `<a class="cmp-btn" style="--ca:${ACCENT_HEX[c.S.accent]}" href="configure.html?preset=${c.fams[0].id}">${t('cmp.configure', 'Configure')}</a>`).join('')}</div>
  </div>`;
}

// ── Find your match ───────────────────────────────────────────────────────
const Q = { screen: '1440p', use: 'competitive', color: 'black' };
const NEED = { '1080p': 2, '1440p': 4, '4k': 5 };
function match() {
  const need = NEED[Q.screen] + (Q.use === 'open' && Q.screen !== '1080p' ? 0 : 0), cores = Q.use === 'create' ? 8 : 0;
  const pool = FAMS.flatMap(variants).filter(x => x.v.color === Q.color);
  const ok = pool.filter(x => x.rank >= need && x.cores >= cores).sort((a, b) => a.v.price - b.v.price);
  return ok[0] || pool.sort((a, b) => b.rank - a.rank)[0];
}
function quizHTML() {
  const opt = (k, v, label, sub = '') => `<button class="qz-opt" aria-pressed="${Q[k] === v}" data-q="${k}:${v}">${label}${sub ? `<small>${sub}</small>` : ''}</button>`;
  return `<div class="qz"><div class="qz-qs">
      <div class="qz-q"><span class="qz-n">1</span><b>${t('qz.screen', 'What screen do you play on?')}</b><div class="qz-row">${opt('screen', '1080p', '1080p')}${opt('screen', '1440p', '1440p')}${opt('screen', '4k', '4K')}</div></div>
      <div class="qz-q"><span class="qz-n">2</span><b>${t('qz.use', 'What do you mostly do?')}</b><div class="qz-row">${opt('use', 'competitive', t('qz.comp', 'Competitive games'), 'CS2, Valorant, Warzone')}${opt('use', 'open', t('qz.open', 'Big open worlds'), 'GTA, Forza, Cyberpunk')}${opt('use', 'create', t('qz.create', 'Streaming or creating'), 'OBS, editing, 3D')}</div></div>
      <div class="qz-q"><span class="qz-n">3</span><b>${t('qz.color', 'Dark or light?')}</b><div class="qz-row">${opt('color', 'black', '● ' + t('pdp.black', 'Black'))}${opt('color', 'white', '○ ' + t('pdp.white', 'White'))}</div></div>
    </div><div class="qz-result" data-qz-result aria-live="polite"></div></div>`;
}
function renderMatch() {
  const m = match(), box = $('[data-qz-result]'); if (!m || !box) return;
  const S = SERIES[m.fam.series], tier = m.v.tier === 'std' ? '' : ` ${TIERS[m.v.tier]}`;
  box.style.setProperty('--ca', ACCENT_HEX[S.accent]);
  box.innerHTML = `<p class="eyebrow">${t('qz.yours', 'Your match')}</p><h3>${esc(m.fam.name)}${esc(tier)}</h3>
    <p class="muted">${esc(bestFor(m.rank))} · ${esc(m.gpu?.chip || '')} · ${esc(short(m.cpu?.name))} · ${m.ram?.capacity} GB</p>
    <div class="qz-media">${mediaHTML(m.v.media, { size: 520, alt: m.fam.name })}</div>
    <p class="qz-price">${t('pan.from', 'From')} <b data-price="${m.v.price}">${money(m.v.price)}</b></p>
    <a class="cmp-btn" style="--ca:${ACCENT_HEX[S.accent]}" href="configure.html?preset=${m.fam.id}&tier=${m.v.tier}&color=${m.v.color}">${t('qz.cfg', 'Configure {name}', { name: esc(m.fam.name + tier) })} ${ICON.arrow}</a>
    <a class="qz-more" href="product.html?id=${m.fam.id}&tier=${m.v.tier}&color=${m.v.color}">${t('tc.details', 'Details')}</a>`;
  if (!reduceMotion) { box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop'); }
  hydrateMedia(box); refreshPrices(box);
}

// ── Why us + payments ─────────────────────────────────────────────────────
function whyHTML() {
  const card = (n, l, s) => `<div class="why-card"><b>${n}</b><span>${l}</span><small>${s}</small></div>`;
  return `<div class="why-grid">${card(PROMISE.buildDays, t('why.days', 'business days to build'), t('why.priority', 'Priority build: {d} days', { d: PROMISE.priorityDays }))}
    ${card(`1–${WARRANTY_YEARS}`, t('why.warranty', 'years of warranty'), t('why.warrantyS', 'Parts and labour, serviced locally'))}
    ${card(PROMISE.emirates, t('why.emirates', 'emirates we deliver to'), t('why.free', 'Insured delivery'))}
    ${card(PROMISE.instalments, t('why.payments', 'interest-free payments'), t('why.tabby', 'With Tabby on eligible orders'))}</div>
    <div class="pay-box"><p class="eyebrow">${t('pay.secure', 'Secure checkout')}</p><h3>${t('pay.title', 'Pay the way that suits you.')}</h3>
      <p class="muted">${t('pay.text', 'Card and wallet payments are processed securely. Split eligible orders with Tabby, or pay in full.')}</p>
      <div class="pay-chips">${PAYMENTS.map(p => `<span>${esc(p)}</span>`).join('')}</div></div>`;
}

export function mountFinder() {
  const root = $('[data-finder]'); if (!root) return;
  root.innerHTML = `<div class="container">
    <header class="sec-head"><p class="eyebrow">${t('cmp.eyebrow', 'Compare')}</p><h2 class="h-1 ink">${t('cmp.title', 'Which {brand} is right for you?', { brand: BRAND.name })}</h2></header>
    <div class="cmp-scroll">${compareHTML()}</div>
    <header class="sec-head" style="margin-top:clamp(48px,7vw,90px)"><p class="eyebrow">${t('qz.eyebrow', 'Find your match')}</p><h2 class="h-1 ink">${t('qz.title', 'Three questions. One perfect build.')}</h2></header>
    ${quizHTML()}
    <header class="sec-head" style="margin-top:clamp(48px,7vw,90px)"><p class="eyebrow">${t('why.eyebrow', 'Why {brand}', { brand: BRAND.name })}</p><h2 class="h-1 ink">${t('why.title', 'Built properly. Supported locally.')}</h2></header>
    ${whyHTML()}</div>`;
  hydrateMedia(root); refreshPrices(root); renderMatch();
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const [k, v] = b.dataset.q.split(':'); Q[k] = v;
    $$(`[data-q^="${k}:"]`, root).forEach(x => x.setAttribute('aria-pressed', x === b)); renderMatch();
  });
}
