// A GILTRO Atelier phone build: its state, its code, its price and what the 3D phone needs — one place for the
// configurator (phone-builder.js), its curated builds and the photo studio (tools/media/phones/render/curated.html).
// The order server prices the same code the same way (backend/variants.py phone_builder_net).
// Code v2: v2.<model>.<storage>.<frame>.<layout>.<panel>.<emblem>.<plate>.<pack>.<monogram>.<plate text>.<side text>
//   layout  inset | <crown|chevron|columns|solid>-<pattern>
//   panel   l-<leather>-<colour> | m-<metal>-<texture> | c | f-<forged> | s-<suede colour> | d-<design slug>
//   emblem  none | <id>-<metal>[-<sign>][-<coin|shield>-<enamel>][-d]
// v1 (the first configurator) is the same without <layout>, and still opens.
import DATA from './phone-builder-data.js?v=6110aa18bb';
import LUX from './partner-phones.js?v=6110aa18bb';

export { DATA };
export const by = (list, id) => (list || []).find(x => x.id === id);
export const AED = usd => Math.round(usd * DATA.usd);
// the GILTRO designs that can be opened here: their real back, from the same renders as the shop photos
export const DESIGNS = DATA.designs.map(d => { const it = LUX.items.find(x => x.id === d.id); return it && { ...d, it, name: it.edition }; }).filter(Boolean);

export const fresh = () => ({
  model: 'ip18pm', storage: 0, frame: 'gold', layout: { id: 'inset', pattern: 'knurl' },
  panel: { kind: 'leather', metal: 'gold', texture: 'plain', leather: 'croc', colour: 'black', forged: 'black', suede: 'black', design: '' },
  emblem: { id: 'none', metal: 'gold', sign: 'leo', mount: 'relief', enamel: 'black', diamonds: false, mono: '' }, plate: 'none', plateText: '', side: '', pack: 'signature',
});

const b64 = s => btoa(unescape(encodeURIComponent(s || ''))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => { try { return decodeURIComponent(escape(atob((s || '').replace(/-/g, '+').replace(/_/g, '/')))); } catch { return ''; } };
const layoutCode = l => (l.id === 'inset' ? 'inset' : `${l.id}-${l.pattern}`);
const panelCode = p => (p.kind === 'design' ? `d-${p.design}` : p.kind === 'metal' ? `m-${p.metal}-${p.texture}` : p.kind === 'carbon' ? 'c'
  : p.kind === 'forged' ? `f-${p.forged}` : p.kind === 'suede' ? `s-${p.suede}` : `l-${p.leather}-${p.colour}`);
const emblemCode = e => (e.id === 'none' ? 'none' : [e.id, e.metal, ...(e.id === 'zodiac' ? [e.sign] : []), ...(e.mount && e.mount !== 'relief' ? [e.mount, e.enamel] : []), ...(e.diamonds ? ['d'] : [])].join('-'));
export const encode = S => ['v2', S.model, S.storage, S.frame, layoutCode(S.layout), panelCode(S.panel), emblemCode(S.emblem), S.plate, S.pack, b64(S.emblem.mono), b64(S.plateText), b64(S.side)].join('.');

// a code → a state (null when it is not a build this page knows)
export function decode(c) {
  let f = String(c || '').split('.');
  if (f[0] === 'v1' && f.length === 11) f = ['v2', ...f.slice(1, 4), 'inset', ...f.slice(4)];
  if (f[0] !== 'v2' || f.length !== 12) return null;
  const [, model, st, frame, layout, panel, emblem, plate, pack, mono, ptext, side] = f, S = fresh(), m = by(DATA.models, model);
  if (!m) return null;
  S.model = model; S.storage = Math.max(0, Math.min(+st || 0, m.storage.length - 1)); if (by(DATA.frames, frame)) S.frame = frame;
  const l = layout.split('-');
  if (by(DATA.layouts, l[0])) S.layout = { id: l[0], pattern: by(DATA.textures, l[1]) ? l[1] : S.layout.pattern };
  const p = panel.split('-');
  if (p[0] === 'd') S.panel = { ...S.panel, kind: 'design', design: p.slice(1).join('-') };
  else if (p[0] === 'm' && by(DATA.metals, p[1]) && by(DATA.textures, p[2])) S.panel = { ...S.panel, kind: 'metal', metal: p[1], texture: p[2] };
  else if (p[0] === 'c') S.panel = { ...S.panel, kind: 'carbon' };
  else if (p[0] === 'f' && by(DATA.forged, p[1])) S.panel = { ...S.panel, kind: 'forged', forged: p[1] };
  else if (p[0] === 's' && by(DATA.suedes, p[1])) S.panel = { ...S.panel, kind: 'suede', suede: p[1] };
  else if (p[0] === 'l' && by(DATA.leathers, p[1]) && by(DATA.leatherColours, p[2])) S.panel = { ...S.panel, kind: 'leather', leather: p[1], colour: p[2] };
  const e = emblem.split('-');
  if (e[0] !== 'none' && by(DATA.emblems, e[0])) {
    const rest = e.slice(2), E = { ...S.emblem, id: e[0], metal: by(DATA.emblemMetals, e[1]) ? e[1] : 'gold' };
    if (E.id === 'zodiac' && by(DATA.signs, rest[0])) E.sign = rest.shift();
    if (by(DATA.mounts, rest[0]) && by(DATA.enamels, rest[1])) { E.mount = rest.shift(); E.enamel = rest.shift(); }
    E.diamonds = rest.includes('d'); S.emblem = E;
  }
  if (by(DATA.plates, plate)) S.plate = plate; if (by(DATA.packs, pack)) S.pack = pack;
  S.emblem.mono = unb64(mono).slice(0, 3); S.plateText = unb64(ptext).slice(0, DATA.plateText); S.side = unb64(side).slice(0, DATA.side.text);
  return S;
}

export const designOf = S => (S.panel.kind === 'design' && DESIGNS.find(d => d.slug === S.panel.design)) || null;

// the panel's price (none when the whole back is engraved metal)
const panelUsd = S => { const p = S.panel; if (S.layout.id === 'solid') return 0;
  return p.kind === 'metal' ? by(DATA.metals, p.metal).usd + by(DATA.textures, p.texture).usd : p.kind === 'carbon' ? DATA.carbon.usd
    : p.kind === 'forged' ? by(DATA.forged, p.forged).usd : p.kind === 'suede' ? DATA.suede.usd : by(DATA.leathers, p.leather).usd; };
export const layoutUsd = l => by(DATA.layouts, l.id).usd + (l.id === 'inset' ? 0 : by(DATA.textures, l.pattern).usd);

// AED net before VAT; the server works out the same number from the same code
export function priceNet(S) {
  const m = by(DATA.models, S.model), pack = by(DATA.packs, S.pack).usd, side = S.side.trim() ? DATA.side.usd : 0, des = designOf(S);
  if (des) return des.it.price + S.storage * (LUX.step || 2938) + AED(side + pack);   // the design's own price, as in the shop
  const E = S.emblem, em = E.id === 'none' ? 0 : by(DATA.emblems, E.id).usd + (E.diamonds ? DATA.diamonds.usd : 0) + (by(DATA.mounts, E.mount)?.usd || 0);
  const usd = m.base + S.storage * DATA.storageStep + by(DATA.frames, S.frame).usd + layoutUsd(S.layout) + panelUsd(S) + em + by(DATA.plates, S.plate).usd + side + pack;
  return AED(Math.max(DATA.floor, usd));
}

// what the 3D phone needs
export function to3d(S) {
  const P = S.panel, E = S.emblem;
  return {
    model: by(DATA.models, S.model), frame: by(DATA.frames, S.frame), design: designOf(S), layout: { id: S.layout.id, pattern: S.layout.pattern },
    panel: { kind: P.kind, metal: by(DATA.metals, P.metal), texture: P.texture, leather: by(DATA.leathers, P.leather), colour: by(DATA.leatherColours, P.colour),
      forged: by(DATA.forged, P.forged), suede: by(DATA.suedes, P.suede) },
    emblem: { ...E, metal: by(DATA.emblemMetals, E.metal), enamel: by(DATA.enamels, E.enamel) }, plate: by(DATA.plates, S.plate), plateText: S.plateText.trim(), sideText: S.side.trim(),
  };
}
