// Original UI sounds, synthesised with Web Audio (no recorded or third-party audio):
//   equip — a whoosh as the part travels in, then a metallic click + low thump as it seats
//   tick  — soft selection tick for menus and chips
//   power — rising chord + shimmer when a finished build powers on
// Muted state is remembered per visitor. Audio starts only after a click (browser autoplay rules).
let ctx = null, master = null;
const KEY = 'sfx.muted';
export const sfx = {
  get muted() { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } },
  set muted(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch {} },
};
function ac() {
  if (sfx.muted) return null;
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    ctx = new C(); master = ctx.createGain(); master.gain.value = .55;
    const comp = ctx.createDynamicsCompressor(); master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function noise(c, dur) {
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b; return s;
}
function env(c, node, at, peak, attack, release) {
  const g = c.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + attack); g.gain.exponentialRampToValueAtTime(.0001, at + attack + release);
  node.connect(g).connect(master); return g;
}
function tone(c, type, f0, f1, at, peak, attack, release) {
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, at); if (f1) o.frequency.exponentialRampToValueAtTime(f1, at + attack + release);
  env(c, o, at, peak, attack, release); o.start(at); o.stop(at + attack + release + .05);
}
// pitch: 0 (heavy parts like GPU / case) … 1 (light parts like memory)
export function equip(pitch = .5, delay = 0) {
  const c = ac(); if (!c) return; const t = c.currentTime + delay;
  const n = noise(c, .6), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4;
  bp.frequency.setValueAtTime(380 + pitch * 300, t); bp.frequency.exponentialRampToValueAtTime(2600 + pitch * 1600, t + .42);
  n.connect(bp); env(c, bp, t, .22, .18, .32); n.start(t); n.stop(t + .6);
  const s = t + .44;                                   // the part seats
  tone(c, 'triangle', 1700 + pitch * 900, 1200, s, .16, .002, .07);
  tone(c, 'square', 3100 + pitch * 1200, 2400, s + .012, .035, .001, .05);
  tone(c, 'sine', 120 - pitch * 30, 55, s, .5, .004, .16);
}
export function tick() {
  const c = ac(); if (!c) return; const t = c.currentTime;
  tone(c, 'sine', 1800, 1400, t, .08, .002, .05);
}
export function power() {
  const c = ac(); if (!c) return; const t = c.currentTime;
  tone(c, 'sawtooth', 70, 140, t, .05, .3, .9);
  [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(c, 'sine', f, 0, t + .25 + i * .07, .09, .04, 1.3));
  const n = noise(c, 1.2), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000; n.connect(hp); env(c, hp, t + .3, .05, .2, .8); n.start(t + .3); n.stop(t + 1.5);
}
