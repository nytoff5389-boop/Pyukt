// vessels: every artery_* node, the MCA stroke on the brain, and two big toy pipes (plugged / leaking).
// Publishes shared.strokeMarks { ischemic, hemorrhagic, mca } -> { position: Vector3 world, level 0..1 }
// and shared.strokeBoxes: px boxes [{x,y,w,h}] covered by the pipes right now (empty when none), so labels can stay clear.
import { at, smooth, range, clamp, lerp } from '../context.js';
import { C, toon, outline } from '../toon.js';
import { pipe } from './vessels-pipe.js';
import { pathDistance, distanceAt, territory, REACH, SURFACE, CLOT_POINT } from './vessels-flow.js';

// [centre x, centre y, width] as fractions of the screen, then the largest width as a fraction of screen height
const BOX = {
  land: { a: [0.58, 0.65, 0.25, 0.445], b: [0.85, 0.65, 0.25, 0.445], med: [0.72, 0.625, 0.36, 0.64] },
  port: { a: [0.265, 0.445, 0.445, 0.26], b: [0.735, 0.445, 0.445, 0.26], med: [0.5, 0.445, 0.66, 0.32] },
};
const widthOf = (b, v) => Math.min(b[2] * v.w, b[3] * v.h);
const DIST = 1.75;                                              // pipes float this far in front of the lens (ink width is tuned for it)

export function create(ctx) {
  const { THREE, scene, camera, shared } = ctx; if (!ctx.brain) return null;
  const nodes = ctx.brain.nodes, arteries = Object.entries(nodes).filter(([n]) => n.startsWith('artery_')).map(([, o]) => o);
  arteries.forEach((o) => { o.visible = false; });              // no loose ends in any other shot

  // ---- the left MCA and the carotid that feeds it
  const tree = ['artery_ica_L', 'artery_mca_stem_L', 'artery_mca_cortical_L'].map((n) => nodes[n]).filter((o) => o?.isMesh);
  const u = { uFront: { value: 0 }, uTime: { value: 0 }, uStop: { value: 0 }, uClot: { value: 1 }, uGrey: { value: new THREE.Color(C.cream) }, uLite: { value: new THREE.Color(C.cream) } };
  const surface = new THREE.Vector3(...SURFACE);        // where the MCA comes out of the lateral fissure
  const grown = (m, key, tint) => {                             // drawn only as far as uFront along the tree
    const f = m.onBeforeCompile; m.onBeforeCompile = (s) => {
      f(s); Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPath; varying float vPath;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPath = aPath;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFront, uTime, uStop, uClot; uniform vec3 uGrey, uLite; varying float vPath;')
        .replace('#include <color_fragment>', `#include <color_fragment>\nif (vPath > uFront) discard;${tint}`);
    }; m.customProgramCacheKey = () => key; return m;
  };
  if (tree.length) {
    u.uClot.value = distanceAt(...CLOT_POINT);
    const mat = grown(toon(C.vessel, { rim: 0.4 }), 'toon1vessel', `
      float off = smoothstep(uClot, uClot + .04, vPath) * uStop;
      diffuseColor.rgb = mix(diffuseColor.rgb, uLite, .75 * smoothstep(.62, .66, fract(vPath * 4.5 - uTime * 1.6)) * (1. - uStop));
      diffuseColor.rgb = mix(diffuseColor.rgb, uGrey, off);`);
    tree.forEach((m) => { m.updateMatrix(); m.geometry.setAttribute('aPath', new THREE.BufferAttribute(pathDistance(m), 1)); m.material = mat; grown(outline(m, 0.014).material, 'outline1vessel', ''); });
  }

  // ---- starved territory: a grey skin over the same surface, tissue's own material is never touched
  const tint = { uDusk: { value: 0 } }, skins = [];
  const skinMat = toon(C.silent, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), base = skinMat.onBeforeCompile;
  skinMat.onBeforeCompile = (s) => {
    base(s); Object.assign(s.uniforms, tint);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aZone; varying float vZone;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZone = aZone;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDusk; varying float vZone;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a = .92 * smoothstep(1. - uDusk, 1.03 - uDusk, vZone * .97);');
  };
  skinMat.customProgramCacheKey = () => 'toon1skin';
  for (const n of ['cortex_L', 'precentral_L', 'postcentral_L']) {
    const src = nodes[n]; if (!src?.isMesh) continue; src.updateMatrix();
    const { w, keep } = territory(src); if (!keep.length) continue;
    const g = new THREE.BufferGeometry(); for (const a of ['position', 'normal']) g.setAttribute(a, src.geometry.attributes[a]);
    g.setAttribute('aZone', new THREE.BufferAttribute(w, 1)); g.setIndex(keep);
    const m = new THREE.Mesh(g, skinMat); m.name = `territory_${n}`; m.matrixAutoUpdate = false; m.matrix.copy(src.matrix); m.frustumCulled = false; m.visible = false; m.renderOrder = 1;
    src.parent.add(m); skins.push(m);
  }

  // ---- the pipes live in front of the camera and grow out of the real vessel on the brain
  const clot = pipe(ctx, { kind: 'clot', seed: 11 }), burst = pipe(ctx, { kind: 'bleed', seed: 29 });
  scene.add(clot.root, burst.root);
  const from = new THREE.Vector3(), to = new THREE.Vector3(), dir = new THREE.Vector3(), fwd = new THREE.Vector3(), tilt = new THREE.Quaternion(), eu = new THREE.Euler(), mcaWorld = new THREE.Vector3();
  const place = (c, show, box, yaw, pitch) => {
    c.root.visible = show > 0.004; if (!c.root.visible) return;
    const { h } = ctx.view, px = (2 * DIST * Math.tan((camera.fov * Math.PI) / 360)) / camera.zoom / h, e = smooth(clamp(show));
    const point = (x, y, out) => { dir.set(x * 2 - 1, 1 - y * 2, 0.5).unproject(camera).sub(camera.position).normalize(); return out.copy(camera.position).addScaledVector(dir, DIST / dir.dot(fwd)); };
    camera.getWorldDirection(fwd); point(box[0], box[1], to);
    dir.copy(mcaWorld).project(camera); point(clamp(dir.x * 0.5 + 0.5), clamp(0.5 - dir.y * 0.5), from);
    const over = e * (1 + 0.1 * Math.sin(Math.PI * e));
    c.root.position.lerpVectors(from, to, e); c.root.scale.setScalar(Math.max(1e-4, ((widthOf(box, ctx.view) * px) / (2 * c.halfLength)) * over));
    c.ink(clamp(widthOf(box, ctx.view) / h / 0.47, 0.5, 1.15));                // small pipes get a finer pen
    c.root.quaternion.copy(camera.quaternion).multiply(tilt.setFromEuler(eu.set(pitch, yaw * e, 0.05 * yaw - 0.5 * (1 - e))));
    c.root.updateMatrixWorld(true);
  };
  const state = { a: 0, b: 0, boxA: BOX.land.a, boxB: BOX.land.b };
  const mark = (position = new THREE.Vector3()) => ({ position, level: 0 });
  const marks = shared.strokeMarks = { ischemic: mark(), hemorrhagic: mark(), mca: mark(mcaWorld) };
  shared.strokeBoxes = [];
  const prev = scene.onBeforeRender;
  // the camera module runs after this one, so the final placing waits until the frame is about to be drawn
  scene.onBeforeRender = function (...a) {
    prev?.apply(this, a); if (!state.a && !state.b) return;
    ctx.brain.root.localToWorld(mcaWorld.copy(surface));
    place(clot, state.a, state.boxA, 0.16, 0.2); place(burst, state.b, state.boxB, -0.12, 0.02);
    if (clot.root.visible) clot.root.localToWorld(marks.ischemic.position.copy(clot.marks.clot));
    if (burst.root.visible) burst.root.localToWorld(marks.hemorrhagic.position.copy(burst.marks.bleed));
  };

  // ---- names under the pipes: the first word of each line of the beat's own copy
  const iStroke = at('cause-stroke-types'), iMed = at('treatment-medication'), layer = ctx.layer('vessels');
  const words = (ctx.beats[iStroke].lines || []).slice(0, 2).map((t) => {
    const el = document.createElement('div'); el.lang = 'en'; el.setAttribute('aria-hidden', 'true'); el.textContent = String(t).split(/\s/)[0];
    el.style.cssText = 'position:absolute;left:0;top:0;white-space:nowrap;color:var(--fg);font-family:var(--f-en);line-height:1.2;opacity:0'; layer.append(el); return el;
  });
  const dress = (la, lb) => {
    const { w, h, portrait } = ctx.view, B = portrait ? BOX.port : BOX.land;
    [[B.a, la], [B.b, lb]].forEach(([b, l], i) => {
      const el = words[i]; if (!el) return; el.style.opacity = l; if (!l) return;
      el.style.fontSize = `${portrait ? clamp(w * 0.042, 15, 30) : clamp(w * 0.0185, 20, 46)}px`;
      el.style.transform = `translate(${b[0] * w}px,${b[1] * h + widthOf(b, ctx.view) * (portrait ? 0.45 : 0.47) + (1 - l) * 14}px) translateX(-50%)`;
    });
    const box = (b) => { const W = widthOf(b, ctx.view); return { x: b[0] * w - W / 2, y: b[1] * h - W * 0.24, w: W, h: W * (b === B.med ? 0.64 : 0.76) }; };
    shared.strokeBoxes = [state.a && box(state.boxA), state.b && box(state.boxB)].filter(Boolean);
  };

  const inOut = (d, a, b) => range(d, a, b) * (1 - range(d, 0.32, 0.46));
  let quiet = 0, lastT = -1, on = false;
  const off = () => {
    if (!on) return false; on = false; quiet = 0; state.a = state.b = 0;
    for (const o of [...arteries, ...skins, clot.root, burst.root]) o.visible = false;
    for (const m of Object.values(marks)) m.level = 0; dress(0, 0); return false;
  };
  return {
    update(f) {
      const s = f.t - iStroke, m = f.t - iMed, med = Math.abs(m) < Math.abs(s), d = med ? m : s;
      if (Math.abs(d) >= 0.47) return off();
      on = true;
      const closed = (shared.open ?? 0) <= 0.02, grow = inOut(d, -0.42, -0.24), show = inOut(d, -0.34, -0.2);
      const block = med ? 1 - range(m, -0.2, -0.02) : range(s, -0.23, -0.13);
      const bleed = med ? 0 : 0.9 * range(s, -0.13, 0) + 0.1 * range(s, 0, 0.25);
      const starve = med ? block : smooth(range(s, -0.17, -0.05));
      tree.forEach((o) => { o.visible = closed && grow > 0; });
      u.uFront.value = smooth(grow) * (REACH + 0.06); u.uStop.value = smooth(range(block, 0.45, 0.9));
      tint.uDusk.value = starve * grow; skins.forEach((o) => { o.visible = closed && tint.uDusk.value > 0.01; });
      const box = ctx.view.portrait ? BOX.port : BOX.land;
      state.a = show; state.b = med ? 0 : show; state.boxA = med ? box.med : box.a; state.boxB = box.b;
      marks.ischemic.level = show; marks.hemorrhagic.level = state.b; marks.mca.level = grow;
      dress(med ? 0 : range(block, 0.3, 1) * show ** 3, med ? 0 : range(bleed, 0.1, 0.5) * show ** 3);
      // blood keeps rolling while people look, then rests after half a minute so the device stays cool
      if (Math.abs(f.t - lastT) > 1e-4) quiet = 0; else quiet += f.dt; lastT = f.t;
      const still = f.reduced ? 0 : 1 - smooth(range(quiet, 30, 33)); u.uTime.value += f.dt * still;
      if (show) { clot.update({ level: block, starve, dt: f.dt, still }); if (!med) burst.update({ level: bleed, dt: f.dt, still }); }
      return still > 0;
    },
  };
}
