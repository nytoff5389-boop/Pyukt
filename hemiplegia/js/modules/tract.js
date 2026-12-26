// tract.js - the corticospinal tract as toy cables: left-brain cable coral, right-brain cable aqua, signal = yellow dashes.
// Publishes:
//   shared.tractPoint(side, u)  side 'L' | 'R' = hemisphere of origin; u = 0..1 or a landmark name:
//       cortex corona capsule peduncle pons pyramid decussation cord end.  -> new Vector3 in world space (follows the opened hemisphere)
//   shared.lesion    { position: Vector3 world, level 0..1, kind: 'capsule' | 'cord' }
//   shared.tractFlow { left, right }  0..1 signal arriving at that side of the BODY (the left body is driven by the right brain)
import * as THREE from 'three';
import { at, clamp, range, smooth, track } from '../context.js';
import { UJ, buildPaths, openBranch, at3, makeUniforms, makeCables, makeKnot, makeSparks } from './tract-cable.js';

export function create(ctx) {
  if (!ctx.tractData || ctx.tier === 'none') return null;
  const paths = buildPaths(ctx.tractData), U = makeUniforms();
  const root = new THREE.Group(); root.name = 'tract'; root.matrixAutoUpdate = false; ctx.scene.add(root);
  const cables = makeCables(paths, U, { radial: ctx.tier === 'low' ? 10 : 16 }); root.add(cables.object);
  const K = paths.L.K, uCap = paths.L.u.capsule + .04 / K, uCord = paths.L.u.cord;
  const uShort = paths.L.u.decussation + .33 / K;
  const capsule = makeKnot(.092, 1, U.uLift), cord = makeKnot(.06, 2, U.uLift), sparks = makeSparks();
  capsule.object.position.copy(at3(paths.L, uCap)); cord.object.position.copy(at3(paths.L, uCord)); cord.object.position.x *= 1.25;
  root.add(capsule.object, cord.object, sparks.object);
  U.uCross.value = paths.L.u.decussation; U.uK.value = K;

  // Where the tract is wrapped inside a closed head it is drawn as an overlay: clear depth first, then the cables.
  const veil = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)), new THREE.MeshBasicMaterial({ transparent: true, colorWrite: false, depthWrite: false, depthTest: false }));
  veil.frustumCulled = false; veil.renderOrder = 899; veil.onBeforeRender = (r) => r.clearDepth(); root.add(veil);
  let over = null;
  const setOver = (v) => { if (v === over) return; over = veil.visible = v; root.traverse((o) => { if (o.userData.slot !== undefined) o.renderOrder = (v ? 900 : -20) + o.userData.slot; }); };

  const iC = at('cause-internal-capsule'), iT = Math.min(iC, at('cause-corticospinal')), iD = at('cause-decussation'), iS = at('cause-spinal') < 999 ? at('cause-spinal') : iC, iP = at('treatment-physio');
  // Outside the opened brain the tract is only shown where the body is seen from behind.
  const extraL = track({ opening: 0, 'symptoms-opposite': 1, 'symptoms-movement': 0, 'symptoms-behaviour': 0, 'treatment-physio': 1, 'treatment-walk': 0 });
  const extraR = track({ opening: 0, 'treatment-physio': 1, 'treatment-walk': 0 });
  const recover = track({ opening: 0, 'treatment-medication': .25, 'treatment-surgery': .35, 'treatment-physio': .7, 'treatment-cimt': .8, 'treatment-ongoing': 1 });

  const shared = ctx.shared, nodes = ctx.brain?.nodes ?? {}, inv = new THREE.Matrix4(), m4 = new THREE.Matrix4(), rq = new THREE.Quaternion();
  shared.lesion = { position: new THREE.Vector3(), level: 0, kind: 'capsule' };
  shared.tractFlow = { left: 1, right: 1 };
  // Where the opened fan ends: on the medial page of each hemisphere, just inside its upper rim, around the central gyri.
  const pages = {};
  for (const [s, sg] of [['L', 1], ['R', -1]]) {
    const n = paths[s].branches.length, P = nodes['cortex_' + s]?.geometry?.attributes.position;
    const tips = paths[s].branches.map((_, i) => {
      const a = (122 - 58 * i / Math.max(1, n - 1)) * Math.PI / 180, cz = Math.cos(a), cy = Math.sin(a); let rim = .45;
      if (P) for (let j = 0; j < P.count; j++) { const y = P.getY(j), z = P.getZ(j); if (Math.abs(P.getX(j)) < .14 && Math.abs(z * cy - y * cz) < .05) rim = Math.max(rim, y * cy + z * cz); }
      return { p: new THREE.Vector3(-sg * .03, cy, cz).multiply(new THREE.Vector3(1, rim - .07, rim - .07)), up: new THREE.Vector3(0, cy, cz) };
    });
    pages[s] = tips;
  }
  const live = { L: paths.L.branches, R: paths.R.branches }; let pose = '';
  const up = new THREE.Vector3(), tip = new THREE.Vector3();
  function follow() {
    const core = nodes.core ?? ctx.brain?.root; if (!core) return;
    core.updateWorldMatrix(true, false); root.matrix.copy(core.matrixWorld); root.matrixWorldNeedsUpdate = true; inv.copy(core.matrixWorld).invert();
    const o = smooth(range(shared.open ?? 0, .2, .7)), key = o ? [o, ...(shared.openMatrix?.('L') ?? inv).elements].map((x) => x.toFixed(4)).join() : '0';
    if (key === pose) return; pose = key;
    for (const s of ['L', 'R']) {
      const h = nodes['hemisphere_' + s]; if (!h) { live[s] = paths[s].branches; continue; }
      h.updateWorldMatrix(true, false); m4.multiplyMatrices(inv, h.matrixWorld);
      live[s] = paths[s].branches.map((b, i) => openBranch(b, tip.copy(pages[s][i].p).applyMatrix4(m4), up.copy(pages[s][i].up).transformDirection(m4), o));
    }
    cables.setBranches(live);
  }
  shared.tractPoint = (side, u = 0) => {
    const s = side === 'R' || side === 'right' ? 'R' : 'L'; if (typeof u === 'string') u = paths[s].u[u] ?? 0;
    return at3(paths[s], u, undefined, live[s]).applyMatrix4(root.matrix);
  };
  follow();

  // The capsule beat plays on the clock once the brain is open: cables draw themselves, healthy signal, scribble, light drains, silence.
  // Going back up rewinds it; arriving from below finds it already told.
  let grow = 0, story = 0, clock = 0;
  const GROW_S = 1.5, HEALTHY = 2.4, END = 4.6;
  const pop = (x) => { x = clamp(x) - 1; return 1 + 2.7 * x ** 3 + 1.7 * x ** 2; };   // small overshoot

  return {
    update(f) {
      const { k } = f; follow();
      const open = shared.open ?? range(k, iT - .5, iT) * range(k, iS + 1, iS + .5);
      const early = k < iT - 1, inTreat = k > iS + .5, inside = !early && !inTreat || open > .02;

      if (k > iC + .4 || (f.reduced && open > .9)) { grow = 1; story = k > iC - .5 ? END : 0; }              // jumped or walked past it
      else if (open > .9 && k > iT - .3) {                         // the whole healthy tract first, then the lesion on the next beat
        grow = Math.min(1, grow + f.dt / GROW_S); if (k < iC - .3) story = Math.max(0, story - f.dt * 4); else if (grow === 1) story = Math.min(END, Math.max(story, HEALTHY - 1) + f.dt);
      }
      else { story = open < .05 ? 0 : Math.max(0, Math.min(story, HEALTHY + 1) - f.dt * 4); if (story <= HEALTHY) grow = Math.max(0, grow - f.dt / .35); }

      const deep = inside && open > .02;
      const thick = deep ? smooth(range(open, .5, .8)) : 0;
      const tl = deep ? thick : smooth(extraL(k)), tr = deep ? thick : smooth(extraR(k));
      // On the two brain beats the cables stop just below the crossing, so they never run behind the text; then they grow on down the cord.
      const reach = uShort + (1.03 - uShort) * smooth(range(k, iD - .9, iD - .3)), g = deep ? smooth(grow) * reach : 1.03, shown = g > .001 && (tl > .01 || tr > .01);
      root.visible = shown;

      const r = recover(k), back = deep && !inTreat ? smooth(range(k, iD - .62, iD - .12)) : 0;
      // capsule lesion: lands here, still there at the ganglia, lifted while the normal crossing is shown, back for treatment
      const land = deep ? smooth(range(story, HEALTHY, HEALTHY + .9)) * (1 - back) * (k > iS ? 0 : 1) : 1;
      const drain = deep ? range(story, HEALTHY + .4, HEALTHY + 1.6) : 1;
      const a = U.uCutA.value, span = (x) => uCap + (1.1 - uCap) * x;
      if (land < .02) a.set(2, 0, 0, 0);
      else if (deep) a.set(uCap - .06 / K, span(drain), span(back), 1);
      else a.set(uCap - .06 / K, 1.1, inTreat ? span(range(k, iP - .5, iP - .05)) : 0, .25 + .35 * r);
      // cord lesion: patient's right half, same-side loss
      const cl = deep && k > iD ? smooth(range(k, iS - .5, iS - .15)) : 0;
      U.uCutB.value.set(cl > .02 ? uCord : 2, uCord + (1.1 - uCord) * range(k, iS - .32, iS - .02), 0, 0);

      const knot = early ? 0 : land * (inTreat ? 1 - .7 * r : 1);
      capsule.set(knot); cord.set(cl);
      const flowing = shown && !f.reduced;
      if (flowing) clock = (clock + f.dt) % 1700;                  // 1700 * .42 is a whole number of dash pairs
      U.uTime.value = Math.floor(clock * 24) / 24; U.uGrow.value = g; U.uThick.value.set(tl, tr);
      U.uLift.value = deep ? .42 : 0; U.uFat.value = deep ? 1 : 1.9; U.uEmph.value = deep ? clamp(1 - Math.abs(k - iD) * 2) : 0;
      for (const [c, l, s] of [[capsule, knot, 1], [cord, cl, 2]]) {
        const w = f.reduced ? 0 : Math.floor(clock * 5) % 3; c.object.rotation.set(.05 * w, s + .06 * w, -.04 * w);
        c.object.scale.setScalar(Math.max(.001, (.35 + .65 * pop(l)) * (c === capsule ? Math.max(.4, tl) * U.uFat.value : 1)));
      }

      const main = cl > .4 ? cord : capsule, lv = Math.max(knot, cl);
      sparks.object.position.copy(main.object.position); sparks.object.position.y += .03;
      rq.setFromRotationMatrix(root.matrix);
      sparks.set(f.reduced || inTreat || !deep ? 0 : range(lv, .6, 1), Math.floor(clock * 12) / 12, ctx.camera, rq, .14);

      const L = shared.lesion; L.kind = cl > .4 ? 'cord' : 'capsule'; L.level = shown ? lv : 0;
      L.position.copy(main.object.position).applyMatrix4(root.matrix);
      shared.tractFlow.right = k < at('symptoms') ? 1 : early ? 0 : inTreat ? (.25 + .35 * r) * range(k, iP - .5, iP) : (land < .02 ? 1 : Math.max(1 - drain, back)) * (1 - cl);

      setOver(!deep);
      return flowing || (!early && !inTreat && open > .9 && story < END);
    },
  };
}
