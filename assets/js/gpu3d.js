// ─────────────────────────────────────────────────────────────────────────────
// Home hero, slide 1: one graphics card, live (owner, 2026-11-28: "just the GPU and its fans, smaller, interactive").
// Built from the same procedural parts as every other render on the site (pc3d.js → makeGPU), so no third-party model.
//   · the card leans toward the pointer and turns when dragged
//   · press and hold: the fans spin up to full speed and the light swells; let go and they wind down
//   · setAccent(): the light colour (the swatches under the card)
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js/+esm';
import { makeMats, makeGPU, ACCENTS } from './pc3d.js?v=9e986638a5';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const LEN = 3.3, SLOTS = 3.2;
const IDLE_RPM = 900, BOOST_RPM = 3200;   // what the read-out shows (the fans' own speed follows the same curve)

export async function createGPUStage(canvas, o = {}) {
  const low = (navigator.hardwareConcurrency || 8) <= 4, reduce = !!o.reduceMotion;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .45; pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 60);
  const key = new THREE.DirectionalLight(0xfff2e0, 2.6); key.position.set(-5, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb6ff, 1.2); rim.position.set(6, 3, -6); scene.add(rim);

  // the card: fans toward the viewer, centred on its own length
  const m = makeMats('obsidian', o.accent || 'ivory', 'ankh');
  m.brand.visible = false; m.glyph.visible = false;   // a graphics card carries its maker's name, not ours
  const gpu = makeGPU(m, LEN, SLOTS); gpu.rotation.x = -Math.PI / 2; gpu.position.x = -LEN / 2;
  const holder = new THREE.Group(); holder.add(gpu); scene.add(holder);
  const rotors = []; gpu.traverse(x => x.userData.rotor && rotors.push(x.userData.rotor));
  const under = new THREE.PointLight(new THREE.Color(ACCENTS[o.accent] || ACCENTS.ivory), 6, 6, 2); under.position.set(0, -.2, 1.4); scene.add(under);

  // No bloom pass: it would paint the canvas as an opaque box. The card stands straight on the banner (transparent
  // canvas); its glow comes from the emissive rings and the light under it.
  const composer = null;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, low ? 1.25 : 2);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer?.setPixelRatio(dpr); composer?.setSize(w, h);
    camera.aspect = w / h;
    // keep the whole card in frame at any banner shape
    const fitH = 1.9 / (2 * Math.tan(THREE.MathUtils.degToRad(14))), fitW = (LEN + .5) / (2 * Math.tan(THREE.MathUtils.degToRad(14)) * camera.aspect);
    camera.position.set(0, .35, Math.max(fitH, fitW)); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

  // ── interaction ──
  const st = { yaw: -.32, tyaw: -.32, pitch: .18, tpitch: .18, px: 0, py: 0, boost: 0, tboost: 0, spin: 0, idle: 0, drag: null };
  const hold = on => { st.tboost = on ? 1 : 0; o.onBoost?.(on); };
  canvas.addEventListener('pointerdown', e => {
    st.drag = { x: e.clientX, y: e.clientY, yaw: st.tyaw, pitch: st.tpitch, moved: false }; hold(true); st.idle = 0;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
  });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); st.px = ((e.clientX - r.left) / r.width) * 2 - 1; st.py = ((e.clientY - r.top) / r.height) * 2 - 1; st.idle = 0;
    if (!st.drag) return;
    const dx = e.clientX - st.drag.x, dy = e.clientY - st.drag.y;
    if (!st.drag.moved && Math.hypot(dx, dy) > 6) { st.drag.moved = true; }
    if (st.drag.moved) { st.tyaw = st.drag.yaw + dx * .008; st.tpitch = clamp(st.drag.pitch + dy * .004, -.35, .7); }
  });
  const end = () => { st.drag = null; hold(false); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', () => { st.px = st.py = 0; });
  canvas.addEventListener('keydown', e => {   // keyboard: arrows turn it, Space / Enter spins it up
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { st.tyaw += e.key === 'ArrowLeft' ? -.2 : .2; e.preventDefault(); }
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { hold(true); e.preventDefault(); }
  });
  canvas.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') hold(false); });

  const accent = new THREE.Color(ACCENTS[o.accent] || ACCENTS.ivory), tAccent = accent.clone();
  const clock = new THREE.Clock(); let raf = 0, running = false;
  function update(dt, time) {
    st.idle += dt;
    if (!st.drag && st.idle > 2.5 && !reduce) st.tyaw = -.32 + Math.sin(time * .35) * .28;   // a slow museum turn when left alone
    const k = 1 - Math.exp(-dt * 5);
    st.yaw = lerp(st.yaw, st.tyaw + st.px * .18, k); st.pitch = lerp(st.pitch, st.tpitch + st.py * .1, k);
    st.boost = lerp(st.boost, st.tboost, 1 - Math.exp(-dt * (st.tboost ? 2.2 : 1.1)));   // spins up quicker than it winds down
    holder.rotation.set(st.pitch, st.yaw, 0); holder.position.y = reduce ? 0 : Math.sin(time * .9) * .03;
    const speed = reduce ? 0 : lerp(4, 38, st.boost); st.spin = speed;
    for (const r of rotors) r.rotation.z -= dt * speed;
    accent.lerp(tAccent, 1 - Math.exp(-dt * 4)); m.setAccent(accent); under.color.copy(accent);
    m.glow.emissiveIntensity = (1.2 + Math.sin(time * 1.2) * .1) * (1 + .9 * st.boost);
    m.blade.emissiveIntensity = .12 + .5 * st.boost; m.blade.opacity = .42 + .2 * st.boost; under.intensity = 2.5 + 7 * st.boost;
    o.onRpm?.(Math.round(lerp(IDLE_RPM, BOOST_RPM, st.boost) / 10) * 10);
  }
  const draw = () => (composer ? composer.render() : renderer.render(scene, camera));
  function frame() { raf = requestAnimationFrame(frame); update(Math.min(clock.getDelta(), .05), clock.elapsedTime); draw(); }

  return {
    resume() { if (running) return; running = true; clock.getDelta(); frame(); },
    pause() { running = false; cancelAnimationFrame(raf); },
    setAccent(a) { tAccent.set(ACCENTS[a] || a); },
    boost: hold,
    dispose() { this.pause(); ro.disconnect(); m.dispose(); renderer.dispose(); },
  };
}
