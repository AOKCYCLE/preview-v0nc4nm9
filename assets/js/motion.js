// Motion layer — GSAP 3 + ScrollTrigger with Lenis smooth scroll on one clock (ui.js → initScroll ties Lenis to
// gsap.ticker and feeds ScrollTrigger), plus vanilla ports of four React Bits components used on this site:
// BlurText, LightRays, StarBorder and CountUp.
//   React Bits — Copyright (c) 2026 David Haz — MIT + Commons Clause (https://github.com/DavidHDev/react-bits).
//   Ported for use as part of this website only; not sold or redistributed as components.
// House rules: calm motion (short distances, decelerating curves, one-time reveals), texts and colours untouched,
// and with prefers-reduced-motion everything simply shows in its final state.
import { $, $$, reduceMotion } from './ui.js?v=6110aa18bb';

const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ── BlurText (React Bits · TextAnimations/BlurText, effect "blur", direction "top") ───────────────────────────
// Words fall in from a soft blur: blur 10 → 5 → 0, opacity 0 → .5 → 1, y −d → +d/10 → 0, staggered by word.
export function blurText(el, { stagger = .12, blur = 10, distance = 22, step = .36, beat = el.closest('.beat') } = {}) {
  const words = $$('.w', el); if (!words.length || !gsap) return;
  el.classList.add('gsap-text');
  const hidden = { filter: `blur(${blur}px)`, opacity: 0, y: -distance };
  let tl = null;
  const show = () => {
    tl?.kill();
    tl = gsap.timeline().set(words, hidden).to(words, {
      keyframes: [{ filter: `blur(${blur / 2}px)`, opacity: .5, y: distance / 10, duration: step, ease: 'power1.out' },
        { filter: 'blur(0px)', opacity: 1, y: 0, duration: step, ease: 'power2.out' }],
      stagger, onComplete: () => gsap.set(words, { clearProps: 'filter,transform' }),
    });
  };
  const hide = () => { tl?.kill(); tl = gsap.to(words, { ...hidden, y: -distance * .5, duration: .32, ease: 'power2.in', stagger: stagger * .35 }); };
  if (reduceMotion) return gsap.set(words, { opacity: 1, filter: 'none', y: 0 });
  if (beat) {   // home scroll story: the beat decides when the title is on stage
    let on = beat.classList.contains('on');
    on ? show() : gsap.set(words, hidden);
    new MutationObserver(() => { const now = beat.classList.contains('on'); if (now !== on) { on = now; on ? show() : hide(); } })
      .observe(beat, { attributes: true, attributeFilter: ['class'] });
  } else {
    gsap.set(words, hidden);
    ScrollTrigger?.create({ trigger: el, start: 'top 88%', once: true, onEnter: show });
  }
}

// ── LightRays (React Bits · Backgrounds/LightRays) — WebGL2 volumetric rays ─────────────────────────────────────
const MAX_PULSES = 4, PIXEL_BUDGET = 1.6e6;
const VERTEX = `#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() { gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0); }`;
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution; uniform float uScale; uniform float uTime; uniform vec2 uSource; uniform vec2 uAim; uniform float uReach;
uniform vec3 uColor; uniform float uSpread; uniform float uLength; uniform float uFade; uniform float uSaturation; uniform float uPulsating;
uniform float uNoise; uniform float uDistortion; uniform float uDensity; uniform float uSharpness; uniform float uGlow; uniform float uHaze;
uniform float uAtmosphere; uniform float uIntensity; uniform vec4 uShadow; uniform vec4 uPulses[${MAX_PULSES}]; uniform vec2 uIntro;
uniform float uLight; uniform float uOpacity;
out vec4 fragColor;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float valueNoise(vec2 p) { vec2 i = floor(p); vec2 f = p - i; vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x), w.y); }
float shape(float strength, float width) { float edge = max(mix(0.5, 0.08, uSharpness), width);
  return mix(strength, smoothstep(0.62 - edge, 0.62 + edge, strength), uSharpness); }
void main() {
  vec2 coord = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uScale;
  vec2 delta = coord - uSource; float distance = length(delta); vec2 dir = delta / max(distance, 1e-4);
  float cosAngle = dot(dir, uAim);
  float angle = cosAngle + uDistortion * sin(uTime * 2.0 + distance * 0.02) * 0.2;
  float slope = fwidth(angle); float depth = distance / uReach;
  float source = exp(-depth * depth * 9.0) * 0.9 + exp(-depth * 3.2) * 0.25;
  float glowLight = uGlow * source * smoothstep(-0.2, 0.6, cosAngle);
  float spread = pow(max(angle, 0.0), 1.0 / uSpread);
  float lengthFalloff = clamp(1.0 - distance / (uReach * uLength), 0.0, 1.0);
  float fadeFalloff = clamp(1.0 - distance / (uReach * uFade), 0.5, 1.0);
  float envelope = spread * lengthFalloff * fadeFalloff;
  float reveal = uIntensity * uIntro.y * (1.0 - smoothstep(uIntro.x - 0.35, uIntro.x, depth));
  if ((envelope * 1.6 + glowLight) * reveal < 0.0015) { fragColor = vec4(0.0); return; }
  float phaseA = angle * 36.2214 * uDensity + uTime * 1.5; float phaseB = -angle * 21.11349 * uDensity + uTime * 1.5;
  float phaseC = angle * 22.3991 * uDensity + uTime * 1.1; float phaseD = -angle * 18.0234 * uDensity + uTime * 1.1;
  float strengthA = clamp(0.75 + 0.15 * sin(phaseA) + 0.2 * cos(phaseB), 0.0, 1.0);
  float strengthB = clamp(0.75 + 0.15 * sin(phaseC) + 0.2 * cos(phaseD), 0.0, 1.0);
  float widthA = abs(0.15 * 36.2214 * cos(phaseA) + 0.2 * 21.11349 * sin(phaseB)) * uDensity * slope;
  float widthB = abs(0.15 * 22.3991 * cos(phaseC) + 0.2 * 18.0234 * sin(phaseD)) * uDensity * slope;
  float pulseA = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 4.5) : 1.0; float pulseB = uPulsating > 0.5 ? 0.8 + 0.2 * sin(uTime * 3.3) : 1.0;
  float rayLight = envelope * (0.5 * shape(strengthA, widthA) * pulseA + 0.4 * shape(strengthB, widthB) * pulseB);
  if (uHaze > 0.0) { float around = atan(uAim.x * dir.y - uAim.y * dir.x, cosAngle);
    vec2 drift = vec2(around * 2.2 + uTime * 0.035, depth * 2.6 - uTime * 0.11);
    float fog = 0.65 * valueNoise(drift * vec2(3.0, 1.0)) + 0.35 * valueNoise(drift * vec2(7.0, 2.3) + 4.1);
    rayLight *= mix(1.0, 0.25 + 1.2 * fog, uHaze); }
  if (uShadow.z > 0.0) { vec2 toCursor = uShadow.xy - uSource; float cursorDistance = length(toCursor);
    float along = dot(delta, toCursor) / max(cursorDistance * cursorDistance, 1e-4);
    float side = abs(delta.x * toCursor.y - delta.y * toCursor.x) / max(cursorDistance, 1e-4);
    float trail = max(along - 1.0, 0.0); float width = uShadow.w * along + 0.22 * trail * cursorDistance;
    float behind = smoothstep(0.97, 1.25, along) * exp(-trail * 1.1);
    float shade = (1.0 - smoothstep(width * 0.3, width * 1.6, side)) * behind; rayLight *= 1.0 - uShadow.z * 0.62 * shade; }
  float boost = 0.0;
  for (int i = 0; i < ${MAX_PULSES}; i++) { vec4 wave = uPulses[i]; if (wave.z <= 0.0) continue; float x = (depth - wave.x) / wave.y; boost += wave.z * exp(-x * x); }
  float light = (rayLight * (1.0 + boost) + glowLight) * reveal;
  if (uNoise > 0.0) { float n = fract(sin(dot(coord * 0.02 + uTime * 0.1, vec2(12.9898, 78.233))) * 43758.5453123); light *= 1.0 - uNoise + uNoise * n; }
  float near = clamp(1.2 - distance / (uResolution.y / uScale), 0.0, 1.0);
  vec3 tint = mix(vec3(0.9), vec3(0.1, 0.3, 0.5) + near * vec3(0.8, 0.6, 0.5), uAtmosphere);
  float gray = dot(tint, vec3(0.299, 0.587, 0.114));
  vec3 hue = max(mix(vec3(gray), tint, uSaturation), 0.0) * uColor;
  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  float level = light < 0.75 ? light : 0.75 + 0.25 * (1.0 - exp(-(light - 0.75) / 0.25));
  float top = max(hue.r, max(hue.g, hue.b));
  hue = mix(hue, vec3(top), smoothstep(0.8, 1.0, level) * 0.45);
  vec3 shown = clamp(hue * level, 0.0, 1.0) * level;
  fragColor = vec4(clamp(shown + grain, 0.0, level) * uOpacity, level * uOpacity);
}`;
const hexRgb = h => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const smoother = t => { const x = clamp(t, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };

export function lightRays(canvas, o = {}) {
  const s = { anchor: [0.5, -0.2], dir: [0, 1], color: hexRgb(o.color || '#ffffff'), speed: reduceMotion ? 0 : (o.speed ?? 1), spread: o.spread ?? .5,
    length: o.length ?? 3, density: o.density ?? 1, sharpness: o.sharpness ?? .35, glow: o.glow ?? .6, haze: o.haze ?? .25, atmosphere: o.atmosphere ?? 1,
    intensity: o.intensity ?? 1, fade: o.fade ?? 1, saturation: o.saturation ?? 1, follow: !reduceMotion && (o.follow ?? true), influence: o.influence ?? .1,
    opacity: o.opacity ?? 1, maxRatio: o.maxRatio ?? 1.5, ...('anchor' in o ? { anchor: o.anchor } : {}), ...('dir' in o ? { dir: o.dir } : {}) };
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const compile = (type, src) => { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : (console.warn(gl.getShaderInfoLog(sh)), null); };
  const vs = compile(gl.VERTEX_SHADER, VERTEX), fs = compile(gl.FRAGMENT_SHADER, FRAGMENT); if (!vs || !fs) return null;
  const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  const u = {}; for (let i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < n; i++) { const info = gl.getActiveUniform(prog, i); u[info.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(prog, info.name); }
  const vao = gl.createVertexArray(), size = { w: 1, h: 1, ratio: 1 }, pointer = { x: .5, y: .5, seen: false }, aim = { x: .5, y: .5 };
  const pulses = new Float32Array(MAX_PULSES * 4);
  let time = 0, opening = reduceMotion ? 1 : 0, raf = 0, last = 0, visible = true, fadeK = 1, started = false;
  const resize = () => {
    const r = canvas.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height);
    const ratio = Math.min(devicePixelRatio || 1, s.maxRatio, Math.sqrt(PIXEL_BUDGET / (w * h)));
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); size.w = w; size.h = h; size.ratio = canvas.width / w;
  };
  const frame = now => {
    raf = 0;
    const dt = clamp((now - last) / 1000 || 0, 0, .05); last = now;
    time += dt * s.speed; if (opening < 1) opening = Math.min(1, opening + dt / 1.8);
    const steer = 1 - Math.exp(-dt / .2);
    aim.x += ((s.follow && pointer.seen ? pointer.x : .5) - aim.x) * steer; aim.y += ((s.follow && pointer.seen ? pointer.y : .5) - aim.y) * steer;
    const sx = s.anchor[0] * size.w, sy = s.anchor[1] * size.h;
    let dx = s.dir[0], dy = s.dir[1];
    if (s.follow && s.influence > 0) { const mx = aim.x * size.w - sx, my = aim.y * size.h - sy, ml = Math.hypot(mx, my) || 1;
      const bx = dx + (mx / ml - dx) * s.influence, by = dy + (my / ml - dy) * s.influence, bl = Math.hypot(bx, by) || 1; dx = bx / bl; dy = by / bl; }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog); gl.bindVertexArray(vao);
    gl.uniform2f(u.uResolution, canvas.width, canvas.height); gl.uniform1f(u.uScale, size.ratio); gl.uniform1f(u.uTime, time);
    gl.uniform2f(u.uSource, sx, sy); gl.uniform2f(u.uAim, dx, dy); gl.uniform1f(u.uReach, Math.max(size.w, size.h));
    gl.uniform3f(u.uColor, ...s.color); gl.uniform1f(u.uSpread, s.spread); gl.uniform1f(u.uLength, s.length); gl.uniform1f(u.uFade, s.fade);
    gl.uniform1f(u.uSaturation, s.saturation); gl.uniform1f(u.uPulsating, 0); gl.uniform1f(u.uNoise, 0); gl.uniform1f(u.uDistortion, 0);
    gl.uniform1f(u.uDensity, s.density); gl.uniform1f(u.uSharpness, s.sharpness); gl.uniform1f(u.uGlow, s.glow); gl.uniform1f(u.uHaze, s.haze);
    gl.uniform1f(u.uAtmosphere, s.atmosphere); gl.uniform1f(u.uIntensity, s.intensity); gl.uniform4f(u.uShadow, 0, 0, 0, 16); gl.uniform4fv(u.uPulses, pulses);
    const eased = 1 - Math.pow(1 - opening, 3);
    gl.uniform2f(u.uIntro, eased * 2.6, smoother(opening / .5)); gl.uniform1f(u.uLight, 0); gl.uniform1f(u.uOpacity, s.opacity * fadeK);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const busy = s.speed > 0 || opening < 1 || Math.abs(aim.x - pointer.x) + Math.abs(aim.y - pointer.y) > 1e-3;
    if (busy && visible && fadeK > 0 && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf && started && visible && fadeK > 0 && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); pointer.x = (e.clientX - r.left) / r.width; pointer.y = (e.clientY - r.top) / r.height; pointer.seen = true; wake(); }, { passive: true });
  new ResizeObserver(() => { resize(); wake(); }).observe(canvas);
  new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); wake(); }).observe(canvas);
  document.addEventListener('visibilitychange', wake);
  resize();
  return {
    start() { started = true; wake(); },
    fade(k) { const was = fadeK; fadeK = clamp(k, 0, 1); canvas.style.opacity = fadeK; if (fadeK > 0 && (was === 0 || s.speed === 0)) { if (s.speed === 0) frame(performance.now()); else wake(); } },
  };
}

// ── StarBorder (React Bits · Animations/StarBorder) — a light that travels the button's edge ────────────────────
const BLEED = 48, LAP = .9, TAU = Math.PI * 2, WHITE = [255, 255, 255];
const wrap = (v, t) => ((v % t) + t) % t;
const ease = t => (t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);
const mixC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgba = (c, a) => `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${clamp(a, 0, 1).toFixed(3)})`;
const hex255 = h => hexRgb(h).map(v => v * 255);
function outline(w, h, radius) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2)), arc = Math.PI * r / 2, across = Math.max(0, w - 2 * r), down = Math.max(0, h - 2 * r);
  const segments = [{ length: across, x: r, y: 0, dx: 1, dy: 0, angle: null }, { length: arc, x: w - r, y: r, dx: 0, dy: 0, angle: -Math.PI / 2 },
    { length: down, x: w, y: r, dx: 0, dy: 1, angle: null }, { length: arc, x: w - r, y: h - r, dx: 0, dy: 0, angle: 0 },
    { length: across, x: w - r, y: h, dx: -1, dy: 0, angle: null }, { length: arc, x: r, y: h - r, dx: 0, dy: 0, angle: Math.PI / 2 },
    { length: down, x: 0, y: h - r, dx: 0, dy: -1, angle: null }, { length: arc, x: r, y: r, dx: 0, dy: 0, angle: Math.PI }];
  return { r, segments, total: Math.max(1, segments.reduce((n, sg) => n + sg.length, 0)) };
}
function pointAt(shape, d, p) {
  let s = wrap(d, shape.total);
  for (const sg of shape.segments) {
    if (sg.length > 0 && s <= sg.length) {
      if (sg.angle === null) { p.x = sg.x + sg.dx * s; p.y = sg.y + sg.dy * s; p.nx = sg.dy; p.ny = -sg.dx; }
      else { const a = sg.angle + s / shape.r; p.nx = Math.cos(a); p.ny = Math.sin(a); p.x = sg.x + p.nx * shape.r; p.y = sg.y + p.ny * shape.r; }
      return p;
    }
    s -= sg.length;
  }
  return p;
}
export function starBorder(root, o = {}) {
  if (!root || root.dataset.star) return; root.dataset.star = 1;
  const s = { head: hex255(o.color || '#ffffff'), tail: hex255(o.trailColor || o.color || '#ffffff'), duration: o.duration ?? 4, thickness: o.thickness ?? 1,
    trailLength: o.trailLength ?? .3, glow: o.glow ?? .6, direction: o.direction === 'counterclockwise' ? -1 : 1,
    outset: o.outset ?? 0 };   // outset: run the light a few px outside the edge (for solid light buttons, where the inner half would vanish)
  const canvas = document.createElement('canvas'); canvas.className = 'star-light'; canvas.setAttribute('aria-hidden', 'true');
  root.classList.add('star-border'); root.prepend(canvas);
  const ctx = canvas.getContext('2d'); if (!ctx) return;
  const st = { w: 0, h: 0, dpr: 1, phase: 0, velocity: 0, motion: 0, lap: -1, time: 0, flash: 0, visible: true, hovered: false };
  const pt = { x: 0, y: 0, nx: 0, ny: -1 }, pulses = [];
  let raf = 0, last = performance.now();
  const radius = () => o.radius ?? (parseFloat(getComputedStyle(root).borderTopLeftRadius) || 12);
  const measure = () => { st.w = root.offsetWidth; st.h = root.offsetHeight; st.dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round((st.w + BLEED * 2) * st.dpr)); canvas.height = Math.max(1, Math.round((st.h + BLEED * 2) * st.dpr)); };
  const shapeNow = () => outline(Math.max(1, st.w - s.thickness + 2 * s.outset), Math.max(1, st.h - s.thickness + 2 * s.outset), radius() - s.thickness / 2 + s.outset);
  const line = (x1, y1, x2, y2, w, c) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  const trail = (shape, head, len, sign, k, tip = true) => {
    if (len < .5 || k <= 0) return;
    const steps = clamp(Math.ceil(len / 2), 2, 90); pointAt(shape, head, pt); let px = pt.x, py = pt.y;
    for (let i = 1; i <= steps; i++) {
      pointAt(shape, head - sign * len * (i / steps), pt);
      const t = 1 - (i - .5) / steps, fade = t * t * k;
      const tone = mixC(mixC(s.tail, s.head, t), WHITE, t ** 6 * .65);
      ctx.lineCap = tip && i === 1 ? 'round' : 'butt';
      line(px, py, pt.x, pt.y, 2 + 6 * s.glow, rgba(tone, fade * .2 * s.glow)); line(px, py, pt.x, pt.y, s.thickness, rgba(tone, fade));
      px = pt.x; py = pt.y;
    }
  };
  const headGlow = (x, y, k) => { const reach = 12 + 40 * s.glow, g = ctx.createRadialGradient(x, y, 0, x, y, reach), a = .4 * s.glow * k;
    g.addColorStop(0, rgba(s.head, a)); g.addColorStop(.2, rgba(s.head, a * .4)); g.addColorStop(.5, rgba(s.head, a * .1)); g.addColorStop(1, rgba(s.head, 0));
    ctx.fillStyle = g; ctx.fillRect(x - reach, y - reach, reach * 2, reach * 2); };
  const draw = shape => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); if (st.w < 2 || st.h < 2) return;
    const off = (BLEED + s.thickness / 2 - s.outset) * st.dpr; ctx.setTransform(st.dpr, 0, 0, st.dpr, off, off); ctx.globalCompositeOperation = 'lighter';
    const total = shape.total, speed = Math.abs(st.motion), sign = st.motion >= 0 ? 1 : -1;
    const len = Math.min(speed * s.trailLength * s.duration, total * .55), k = 1 + .6 * st.flash;
    if (st.flash > .005) { ctx.lineWidth = s.thickness + 2 * s.glow; ctx.strokeStyle = rgba(s.head, st.flash * .32); ctx.beginPath();
      ctx.roundRect(0, 0, Math.max(1, st.w - s.thickness + 2 * s.outset), Math.max(1, st.h - s.thickness + 2 * s.outset), Math.max(0, shape.r)); ctx.stroke(); }
    const still = clamp(1 - speed / Math.max(1, total / s.duration * .6), 0, 1), rest = (10 + 14 * s.glow + s.thickness * 2) * still;
    trail(shape, st.phase, len, sign, Math.min(1, k));
    if (still > .01) { trail(shape, st.phase, rest, 1, still, false); trail(shape, st.phase, rest, -1, still, false); }
    pulses.forEach(p => { const fade = (1 - p.age / .65) ** 2, travel = total / 2 * (1 - (1 - Math.min(1, p.age / .5)) ** 2), tail = Math.min(travel, total * .16);
      [1, -1].forEach(way => { const front = p.origin + way * travel; trail(shape, front, tail, way, fade); pointAt(shape, front, pt); headGlow(pt.x, pt.y, fade * .8); }); });
    pointAt(shape, st.phase, pt); headGlow(pt.x, pt.y, Math.min(1.3, k));
  };
  const frame = now => {
    raf = 0; const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now; st.time += dt;
    const shape = shapeNow(), total = shape.total, cruise = reduceMotion ? 0 : s.direction * total / s.duration;
    st.flash *= Math.exp(-dt / .22);
    st.velocity += (cruise - st.velocity) * (1 - Math.exp(-dt / .45));
    let extra = 0;
    if (st.lap >= 0) { const before = ease(Math.min(1, st.lap / LAP)); st.lap += dt; extra = (ease(Math.min(1, st.lap / LAP)) - before) * total * s.direction; if (st.lap >= LAP) st.lap = -1; }
    st.motion = st.velocity + extra / dt; st.phase = wrap(st.phase + st.velocity * dt + extra, total);
    for (let i = pulses.length - 1; i >= 0; i--) { pulses[i].age += dt; if (pulses[i].age >= .65) pulses.splice(i, 1); }
    draw(shape);
    if (st.visible && (cruise !== 0 || st.lap >= 0 || st.flash > .01 || pulses.length)) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf && st.visible) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  root.addEventListener('pointerenter', () => { if (st.lap < 0 && !reduceMotion) st.lap = 0; wake(); });
  root.addEventListener('pointerdown', () => { pulses.push({ origin: st.phase, age: 0 }); if (pulses.length > 4) pulses.shift(); st.flash = 1; wake(); });
  new ResizeObserver(() => { measure(); wake(); }).observe(root);
  new IntersectionObserver(es => { st.visible = es.some(e => e.isIntersecting); wake(); }).observe(root);
  measure(); wake();
}

// ── CountUp (React Bits · TextAnimations/CountUp) — numbers count up once, as they come into view ──────────────
export function countUp(el, { duration = 2 } = {}) {
  if (!el || el.dataset.counted || !gsap) return; el.dataset.counted = 1;
  const nodes = []; const walk = n => n.childNodes.forEach(c => (c.nodeType === 3 ? /\d/.test(c.textContent) && nodes.push(c) : c.nodeType === 1 && walk(c))); walk(el);
  if (!nodes.length || reduceMotion) return;
  const parts = nodes.map(n => ({ n, src: n.textContent }));
  const fmt = (src, k) => src.replace(/\d[\d,]*(\.\d+)?/g, m => { const dec = (m.split('.')[1] || '').length, v = parseFloat(m.replace(/,/g, '')) * k;
    const s = v.toFixed(dec); return m.includes(',') ? Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s; });
  el.classList.add('count-up');
  // the real value stays on screen until the count starts, so a number can never be left at 0
  const state = { k: 0 }, paint = () => parts.forEach(p => { p.n.textContent = fmt(p.src, state.k); });
  ScrollTrigger?.create({ trigger: el, start: 'top 92%', once: true,
    onEnter: () => { paint(); gsap.to(state, { k: 1, duration, ease: 'power3.out', onUpdate: paint, onComplete: () => parts.forEach(p => { p.n.textContent = p.src; }) }); } });
}

// ── Sections: a soft rise + fade as each one arrives (once) ──────────────────────────────────────────────────────
function revealSections() {
  if (!gsap || !ScrollTrigger || reduceMotion) return;
  const fold = innerHeight * .92;
  $$('main > section, main > .container > section, [data-sections] > section, .cp > section').forEach(sec => {
    if (sec.matches('.stage, .atelier, .studio, [data-no-reveal]') || sec.dataset.revealed || sec.getBoundingClientRect().top < fold) return;
    sec.dataset.revealed = 1;
    const inner = sec.querySelector(':scope > .container') || sec;
    gsap.fromTo(inner, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform',
      scrollTrigger: { trigger: sec, start: 'top 86%', once: true } });
  });
}

// ── Wiring ───────────────────────────────────────────────────────────────────────────────────────────────────────
const COUNT_SELECTORS = '[data-count-up], .why-card .xp-top > b, .tile-text span, .mk-card small, .cmp-stat b, .stat b';
export function initMotion() {
  if (!gsap) return;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  // 1 · home title: BlurText
  const title = $('.beat-hero h1') || $('.hb-slide.on .hb-title'); if (title) blurText(title);
  // 2 · home hero background: LightRays in the house light (warm white, a breath of lime), fading as the story starts
  const pc = $('#pc-canvas');   // (the banner's live graphics card stands on the banner itself: no rays behind it)
  if (pc) {
    const c = document.createElement('canvas'); c.className = 'rays-canvas'; c.setAttribute('aria-hidden', 'true'); pc.after(c);
    const rays = lightRays(c, { color: '#F2F0EA', anchor: [document.dir === 'rtl' ? .35 : .65, -.18], spread: .42, length: 2.4, density: .9, sharpness: .3,
      glow: .45, haze: .35, atmosphere: .22, saturation: .35, intensity: .9, opacity: .62, speed: .55, influence: .06 });
    if (rays) {
      const go = () => rays.start();
      document.documentElement.classList.contains('loaded') ? go() : new MutationObserver((_, mo) => { if (document.documentElement.classList.contains('loaded')) { mo.disconnect(); go(); } })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      if ($('#stage')) ScrollTrigger?.create({ trigger: '#stage', start: 'top top', end: 'bottom bottom', onUpdate: st => rays.fade(1 - smooth(.012, .085, st.progress)) });
    } else c.remove();
  }
  // 3 · every section rises in softly
  revealSections();
  // 4 · numbers count up; the primary button wears the StarBorder light
  $$(COUNT_SELECTORS).forEach(el => countUp(el));
  starBorder($('.beat-hero .hero-ctas .btn-gold') || $('.hb-slide.on .hb-ctas .btn-gold'), { color: '#B7F34A', trailColor: '#F2F0EA', duration: 5.5, thickness: 1.4, trailLength: .34, glow: .7, outset: 3 });
  ScrollTrigger?.refresh();
}
