// Renders original product images from the 3D builders (transparent WebP, cached per spec).
// One shared offscreen WebGL context renders every card on the page, one per frame.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/+esm';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js/+esm';
import { buildObject } from './pc3d.js?v=5ac0d30fa3';

let R, scene, cam, key, rim;
const cache = new Map();
let chain = Promise.resolve();

function init() {
  R = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setClearColor(0x000000, 0); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.setPixelRatio(1);
  scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5; pm.dispose();
  cam = new THREE.PerspectiveCamera(26, 1, .1, 300);
  key = new THREE.DirectionalLight(0xfff0dc, 2.6); rim = new THREE.DirectionalLight(0x9fb8ff, 1.5); scene.add(key, rim);
}

export function shot(spec, size = 640) {
  const k = JSON.stringify(spec) + '@' + size;
  if (!cache.has(k)) {
    // Yield one frame between renders (timer fallback so background tabs keep going).
    const yieldFrame = () => new Promise(r => { const id = setTimeout(r, 60); requestAnimationFrame(() => { clearTimeout(id); r(); }); });
    const p = chain.then(yieldFrame).then(() => render(spec, size));
    chain = p.catch(() => {}); cache.set(k, p);
  }
  return cache.get(k);
}

async function render(spec, size) {
  if (!R) init();
  const { object, pose, dispose } = buildObject(spec);
  const holder = new THREE.Group(); holder.add(object); holder.rotation.y = pose.yaw; scene.add(holder);
  holder.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(holder);
  holder.position.sub(box.getCenter(new THREE.Vector3()));
  const r = box.getBoundingSphere(new THREE.Sphere()).radius;
  const dist = r / Math.sin(THREE.MathUtils.degToRad(cam.fov / 2)) * (spec.zoom || .92);
  cam.position.set(0, Math.sin(pose.pitch) * dist, Math.cos(pose.pitch) * dist); cam.lookAt(0, 0, 0);
  key.position.set(-dist * .6, dist, dist * .8); rim.position.set(dist, dist * .4, -dist);
  R.setSize(size, size, false); cam.aspect = 1; cam.updateProjectionMatrix();
  R.render(scene, cam);
  const blob = await new Promise(res => R.domElement.toBlob(res, 'image/webp', .9));
  scene.remove(holder); dispose();
  return URL.createObjectURL(blob);
}
