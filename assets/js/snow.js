// A light, premium snowfall for the festive season (events.js starts it; never with reduced motion).
// Soft round flakes in three depths — small, slow and faint far away, larger and brighter up close — drift down with a
// gentle sway; the snow fades in, pauses with the tab and costs almost nothing (one canvas, pre-drawn flake sprites,
// fewer flakes on a phone). A small snowflake button turns it off (or back on), remembered on this device.
const KEY = 'sekhem.snow';
let canvas, ctx, flakes = [], raf = 0, on = false, alpha = 0, last = 0;

function sprite(r, blur) {
  const s = Math.ceil((r + blur) * 2 + 2), c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, r + blur);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(r / (r + blur) * .6, 'rgba(255,255,255,.9)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.beginPath(); g.arc(s / 2, s / 2, r + blur, 0, Math.PI * 2); g.fill(); return c;
}
const SPRITES = [sprite(1.2, 1.4), sprite(2, 1.8), sprite(3.2, 2.6)];   // far, middle, near

function size() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const want = Math.round(Math.min(90, Math.max(28, innerWidth * innerHeight / 16000)));   // ~35 on a phone, ~90 on a big screen
  while (flakes.length < want) flakes.push(flake(true));
  flakes.length = want;
}
function flake(anywhere) {
  const depth = Math.random() < .5 ? 0 : Math.random() < .7 ? 1 : 2;
  return { x: Math.random() * innerWidth, y: anywhere ? Math.random() * innerHeight : -10, d: depth, v: .25 + depth * .28 + Math.random() * .25,
    sway: .4 + Math.random() * .8, ph: Math.random() * Math.PI * 2, o: [.35, .55, .8][depth] * (.75 + Math.random() * .25) };
}
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(48, now - (last || now)) / 16.7; last = now;
  alpha += ((on ? 1 : 0) - alpha) * .03;   // fades in and out smoothly
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  if (alpha < .01 && !on) { cancelAnimationFrame(raf); raf = 0; canvas.hidden = true; return; }
  for (const f of flakes) {
    f.y += f.v * dt; f.ph += .012 * dt; f.x += Math.sin(f.ph) * f.sway * .35 * dt;
    if (f.y > innerHeight + 10) Object.assign(f, flake(false), { x: Math.random() * innerWidth });
    if (f.x < -10) f.x = innerWidth + 10; else if (f.x > innerWidth + 10) f.x = -10;
    const sp = SPRITES[f.d]; ctx.globalAlpha = f.o * alpha; ctx.drawImage(sp, f.x - sp.width / 2, f.y - sp.height / 2);
  }
}
function setOn(v) {
  on = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* private mode */ }
  btn.setAttribute('aria-pressed', String(v)); btn.title = v ? 'Turn the snow off' : 'Let it snow';
  if (v) { canvas.hidden = false; if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
}
let btn;
export function startSnow() {
  if (canvas) return;
  canvas = document.createElement('canvas'); canvas.className = 'snow'; canvas.setAttribute('aria-hidden', 'true'); document.body.append(canvas);
  ctx = canvas.getContext('2d'); size(); addEventListener('resize', size, { passive: true });
  btn = document.createElement('button'); btn.type = 'button'; btn.className = 'snow-toggle'; btn.setAttribute('aria-label', 'Snow');
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10.5l1.2-3.3L2 6M22 6l-3.2 1.2L20 10.5M4 13.5l1.2 3.3L2 18M22 18l-3.2-1.2 1.2-3.3"/></svg>';
  btn.addEventListener('click', () => setOn(!on)); document.body.append(btn);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); } });
  let saved = '1'; try { saved = localStorage.getItem(KEY) ?? '1'; } catch { /* private mode */ }
  setOn(saved !== '0');
}
