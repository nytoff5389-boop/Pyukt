import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { createScroll } from './scroll.js';
import { detectTier, createGovernor } from './tier.js';
import { BEATS, at, hold, clamp, track } from './context.js';
import { CONTENT } from './content.js';

// Order matters: later modules may read what earlier ones put on ctx.
const MODULES = ['chrome', 'tissue', 'opening', 'tract', 'vessels', 'body', 'camera', 'labels', 'text', 'media', 'info', 'decor', 'closing'];
const query = new URLSearchParams(location.search);
const $stage = document.querySelector('#stage'), canvas = document.querySelector('#gl');
let { tier, mobile, dpr } = detectTier();
document.documentElement.dataset.tier = tier;

const ctx = {
  THREE, tier, mobile, stage: $stage, canvas, content: CONTENT, beats: BEATS,
  scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(28, 1, 0.05, 60),
  brain: null, tractData: null, images: [], scroll: null, renderer: null,
  view: { w: 1, h: 1, portrait: false },
  shared: {},                       // modules publish things for each other here (document them)
  progress(p) { ctx.shared.onProgress?.(p); },
  invalidate() { dirty = true; },
  layer(name) { const d = document.createElement('div'); d.className = `layer layer-${name}`; $stage.append(d); return d; },
};
let dirty = true, lost = false;
const mods = [];

async function start() {
  if (tier !== 'none') {
    try { ctx.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
    catch (e) { console.error(e); tier = ctx.tier = document.documentElement.dataset.tier = 'none'; }
  }
  if (ctx.renderer) {
    ctx.renderer.toneMapping = THREE.NoToneMapping;      // flat colour: a hex is what you see
    ctx.scene.background = new THREE.Color('#FFF0C2');
  }
  // chrome first, so the loader is on screen while the model downloads
  const load = async (name) => {
    if (query.get('skip')?.split(',').includes(name)) return;
    try {
      const m = await import(`./modules/${name}.js`);
      const inst = await m.create(ctx);
      if (inst) mods.push({ name, ...inst, update: inst.update?.bind(inst), resize: inst.resize?.bind(inst) });
    } catch (e) { console.error(`[${name}]`, e); }
  };
  await load('chrome');
  const json = (u) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const [tractData, images, gltf] = await Promise.all([
    json('assets/tract.json'), json('img/images.json'),
    tier === 'none' ? null : new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
      .loadAsync('assets/brain.glb', (e) => ctx.progress(e.total ? e.loaded / e.total : 0.5)).catch((e) => (console.error(e), null)),
  ]);
  ctx.tractData = tractData; ctx.images = images || [];
  if (gltf) {
    const nodes = {}; gltf.scene.traverse((o) => { if (o.name) nodes[o.name] = o; });
    ctx.brain = { root: gltf.scene, nodes };
    ctx.scene.add(gltf.scene);
  }
  for (const n of MODULES.slice(1)) await load(n);

  ctx.scroll = createScroll({ scenes: BEATS, onChange: () => { dirty = true; } });
  const q = query.get('beat');
  if (q) ctx.scroll.goTo(q, { immediate: true });

  resize();
  // Watch the stage itself: tablets change its size (address bar, full screen) without always sending a resize event.
  new ResizeObserver(() => {
    if ($stage.clientWidth === ctx.view.w && $stage.clientHeight === fullHeight) return;
    sized = false; dirty = true;
  }).observe($stage);
  await document.fonts.ready.catch(() => {});
  if (ctx.renderer) await ctx.renderer.compileAsync(ctx.scene, ctx.camera).catch(() => {});
  ctx.progress(1); ctx.shared.onReady?.();
  requestAnimationFrame(loop);
}

let cover = true, fullHeight = 0, governor = null, sized = true;      // a new canvas size is applied right before drawing, so no blank frame is ever shown
function resize() {
  const w = $stage.clientWidth, full = $stage.clientHeight, portrait = full > w * 1.05; fullHeight = full;
  const h = portrait ? Math.round(w < 700 ? (cover ? full * 0.46 : Math.min(full * 0.46, Math.max(full * (full < 655 ? 0.13 : 0.19), (full - 660) / 0.58))) : full * 0.66) : full;      // upright screens: the drawing keeps the upper part, the reading card gets the rest
  ctx.view = { w, h, portrait }; if (ctx.canvas) ctx.canvas.style.height = `${h}px`;
  document.documentElement.classList.toggle('portrait', ctx.view.portrait);
  ctx.camera.aspect = w / h; ctx.camera.updateProjectionMatrix();
  if (ctx.renderer) { ctx.renderer.setPixelRatio(governor?.scale ?? dpr); ctx.renderer.setSize(w, h, false); }
  mods.forEach((m) => m.resize?.(ctx.view)); dirty = true;
}
if (tier === 'mid' || tier === 'high') governor = createGovernor({ max: dpr, apply: () => { sized = false; dirty = true; } });

const f = { t: 0, k: 0, dt: 0, now: 0, index: 0, beat: BEATS[0], jump: 0 };
// Flat background per beat; text colour flips when the background is dark.
const lin = (h) => new THREE.Color(h).toArray();
const bg = track({ opening: lin('#FFF0C2'), symptoms: lin('#D6ECFF'), cause: lin('#E8DFFF'), 'cause-corticospinal': lin('#B9B4F0'), 'cause-internal-capsule': lin('#B9B4F0'), treatment: lin('#FFE0D1'), sources: lin('#FFF9EE') });
const bgColor = new THREE.Color(); let bgCss = '';
function paintBackground(k) {
  bgColor.fromArray(bg(k)); ctx.scene.background?.copy(bgColor);
  const css = '#' + bgColor.getHexString(); if (css === bgCss) return; bgCss = css;
  const dark = bgColor.r * 0.21 + bgColor.g * 0.72 + bgColor.b * 0.07 < 0.2, st = document.documentElement.style;
  st.setProperty('--bg', css); document.documentElement.classList.toggle('night', dark);
}
let last = 0, active = false;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (now - last) / 1000), gap = now - last; last = now;
  if (document.hidden) return;
  const moved = ctx.scroll.tick(now);
  if (!moved && !dirty && !active) return;                       // render on demand: nothing moves, nothing is drawn
  if (!sized) { sized = true; resize(); }
  dirty = false;
  const st = ctx.scroll.state;
  f.t = clamp(st.scenes.reduce((s, x) => s + x.progress, 0) - 0.5, 0, BEATS.length - 1);
  f.k = st.reduced ? Math.round(f.t) : hold(f.t);
  f.index = Math.round(f.t); f.beat = BEATS[f.index]; f.dt = dt; f.now = now / 1000; f.reduced = st.reduced;
  if (cover !== (f.index === 0)) { cover = !cover; if (ctx.view.portrait && ctx.view.w < 700) resize(); dirty = false; }      // phones: big drawing on the cover, more room for reading after it
  paintBackground(f.k);
  const wasActive = active; active = false;
  for (const m of mods) { try { if (m.update?.(f)) active = true; } catch (e) { if (!m.err) console.error(`[${m.name}]`, m.err = e); } }
  if (ctx.renderer && !lost) ctx.renderer.render(ctx.scene, ctx.camera);
  if (wasActive && active) governor?.frame(gap);
}
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });       // text keeps working
canvas.addEventListener('webglcontextrestored', () => { lost = false; dirty = true; });
window.__hemi = { ctx, f, mods };
start();
