// tissue.js - how every brain node looks: toon fill, drawn grooves, highlight strokes, halftone, ink line, paint, glow, face.
// Publishes:
//   shared.setOpacity(nodeName | 'hemisphere_L' | 'core' ..., 0..1)   fades fill and ink together (a group name fades its children)
//   shared.setGlow('L' | 'R', 0..1)                                   signal colour on that precentral gyrus (adds to the beat's own glow)
//   shared.setFace(null | 'happy' | 'worried' | 'asleep' | 'tired', show 0..1)   optional override, null = follow the beats
//   shared.nodeColor(nodeName) -> hex                                 for labels and legends
import { Color } from 'three';
import { C } from '../toon.js';
import { track, clamp, near } from '../context.js';
import { makeMaterial, makeInk, grooveAttribute, RES } from './tissue-material.js';
import { createFace } from './tissue-face.js';
import { createSparks } from './tissue-sparks.js';

const GYRUS = /^(cortex|precentral|postcentral)_/;
const mix = (a, b, t) => '#' + new Color(a).lerpColors(new Color(a), new Color(b), t).getHexString();
// name pattern -> [fill, options]. Only palette colours and mixes of them.
const STEM = mix(C.inside, C.brain, .5), CREAM_SH = mix(C.inside, C.apricot, .45);
const LOOK = [
  [GYRUS, C.brain, { shade: C.brainShade, big: .62, dots: 1, hi: 1 }],
  // drawn parts: one flat colour, no shading, no outline
  [/_ink/, C.ink, { flat: 1 }],
  [/^cut_face.*grey/, C.brain, { flat: 1 }], [/^cut_face.*ventricle/, C.aqua, { flat: 1 }], [/^cut_face.*callosum/, C.cream, { flat: 1 }], [/^cut_face/, C.inside, { flat: 1 }],
  [/^cerebellum/, mix(C.brain, C.brainShade, .35), { shade: mix(C.brainShade, C.lesion, .2), big: .55, dots: 1, hi: .7 }],
  [/^(midbrain|pons|medulla)/, STEM, { shade: mix(C.brain, C.brainShade, .5), hi: 1 }],
  [/^spinal/, STEM, { shade: mix(C.brain, C.brainShade, .5), hi: 1 }],
  [/^thalamus/, C.lilac, { shade: mix(C.lilac, C.lesion, .28), hi: 1 }],
  [/^caudate/, C.apricot, { shade: mix(C.apricot, C.vessel, .5), hi: 1 }],
  [/^putamen/, C.coral, { shade: mix(C.coral, C.lesion, .28), hi: 1 }],
  [/^globus/, C.aqua, { shade: mix(C.aqua, C.motor, .4), hi: 1 }],
  [/^(internal_capsule|corpus|fornix|optic)/, C.cream, { shade: CREAM_SH, hi: 0 }],
  [/^(hippocampus|amygdala)/, mix(C.coral, C.cream, .4), { shade: C.coral, hi: 1 }],
  [/ventricle|aqueduct/, mix(C.aqua, C.cream, .35), { shade: C.aqua, hi: 1 }],
  [/./, mix(C.brain, C.cream, .4), { shade: C.brain, hi: .5 }],
];
const lookOf = (name) => LOOK.find(([re]) => re.test(name));

export function create(ctx) {
  const { THREE, shared, brain, scene } = ctx;
  if (!brain) return null;
  const { root, nodes } = brain;
  root.updateMatrixWorld(true);
  const quality = { low: 0, mid: 1, high: 2 }[ctx.tier] ?? 1;
  RES.value = new THREE.Vector2(1, 1);

  const parts = new Map(), time = { value: 0 }, glow = { L: 0, R: 0 }, extGlow = { L: 0, R: 0 };
  const inv = root.matrixWorld.clone().invert(), warm = new THREE.Group();
  const meshes = []; root.traverse((o) => { if (o.isMesh && !/^artery/.test(o.name)) meshes.push(o); });
  for (const mesh of meshes) {
    const [, fill, opt] = lookOf(mesh.name);
    if (opt.flat) {
      mesh.material = new THREE.MeshBasicMaterial({ color: fill, toneMapped: false, side: THREE.DoubleSide });
      parts.set(mesh.name, { mesh, mat: mesh.material, value: 1 }); continue;
    }
    const rest = inv.clone().multiply(mesh.matrixWorld);          // noise and wipes live in brain space, so gyri line up across nodes
    grooveAttribute(THREE, mesh.geometry, /^cerebellum/.test(mesh.name) || GYRUS.test(mesh.name));
    const box = new THREE.Box3().setFromBufferAttribute(mesh.geometry.attributes.position).applyMatrix4(rest);
    const centre = GYRUS.test(mesh.name) ? new THREE.Vector3(0, -.05, 0) : box.getCenter(new THREE.Vector3());
    const mat = makeMaterial(THREE, fill, { ...opt, rest, centre, time, quality, tint: /^precentral/.test(mesh.name) ? C.motor : C.sensory });
    mesh.material = mat;
    const small = box.getSize(new THREE.Vector3()).length() < .8;
    const ink = makeInk(THREE, mesh, small ? .009 : .0135);
    // Depth-only copy, used while fading, so a see-through node shows one clean skin instead of all its folds.
    const pre = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true }));
    pre.name = mesh.name + '__depth'; pre.renderOrder = 1; pre.visible = false; pre.raycast = () => {}; mesh.add(pre);
    parts.set(mesh.name, { mesh, mat, ink, pre, u: mat.userData.u, value: 1 });
  }
  // The faded variants are separate GPU programs. Let the loader compile them now, not in the middle of the talk.
  const any = [...parts.values()].find((p) => p.ink);
  if (any) for (const src of [any.mat, any.ink.material]) { const m = src.userData.twin(); m.transparent = true; warm.add(new THREE.Mesh(any.mesh.geometry, m)); }
  warm.visible = false; scene.add(warm);

  function fade(p, v) {
    v = clamp(v); if (Math.abs(p.value - v) < .002 && (v > 0) === (p.value > 0) && (v < 1) === (p.value < 1)) return;
    p.value = v;
    const on = v > .004, see = on && v < .996, ink = p.ink?.material;
    for (const m of [p.mat, ink]) if (m) { m.visible = on; if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; } }
    if (p.pre) p.pre.visible = see;
    // The line outlives the fill: a half-faded node reads as a clear shape with a drawn contour.
    p.mat.opacity = v; if (ink) { ink.opacity = clamp(v * 1.9); p.ink.renderOrder = see ? 3 : 0; }
    p.mesh.renderOrder = see ? 2 : 0;
    ctx.invalidate();
  }
  shared.setOpacity = (name, v) => {
    const p = parts.get(name);
    if (p) fade(p, v); else nodes[name]?.traverse((o) => parts.has(o.name) && fade(parts.get(o.name), v));
  };
  shared.setGlow = (side, v) => { const s = /^r/i.test(side) ? 'R' : 'L'; v = clamp(v); if (extGlow[s] !== v) { extGlow[s] = v; ctx.invalidate(); } };
  shared.nodeColor = (name) => lookOf(name)[1];

  const face = createFace(ctx, ['cortex_L', 'cortex_R', 'precentral_L', 'precentral_R'].map((n) => nodes[n]).filter(Boolean), root);
  const sparks = { L: createSparks(ctx, nodes.precentral_L), R: createSparks(ctx, nodes.precentral_R) };
  shared.setFace = (mood, show = 1) => { face.override = mood ? { mood, show } : null; ctx.invalidate(); };

  const ownGlow = track({ opening: 0, 'symptoms-opposite': 1, 'symptoms-movement': 0, 'symptoms-behaviour': 0 });
  let timer = 0;
  // Hand-drawn loops run on twos. A timer asks for single frames, so a resting page draws 12 pictures a second, not 60.
  const again = (ms) => { if (!timer) timer = setTimeout(() => { timer = 0; ctx.invalidate(); }, ms); };

  return {
    resize() { ctx.renderer.getDrawingBufferSize(RES.value); },
    update(f) {
      const paint = Math.max(near(f.k, 'cause-motor-cortex'), near(f.k, 'cause-internal-capsule'));
      glow.L = Math.max(ownGlow(f.k), extGlow.L); glow.R = extGlow.R;
      time.value = f.reduced ? 0 : (Math.floor(f.now * 12) / 12) % 600;
      let lively = false;
      for (const s of ['L', 'R']) {
        const a = parts.get('precentral_' + s), b = parts.get('postcentral_' + s);
        if (a) { a.u.uPaint.value = paint; a.u.uGlow.value = glow[s]; }
        if (b) b.u.uPaint.value = clamp(paint * 1.35 - .35);      // motor first, then sensory
        const seen = root.visible && nodes['hemisphere_' + s]?.visible !== false && (a?.value ?? 0) > .3;
        sparks[s]?.update(seen ? glow[s] : 0, time.value);
        if (seen && glow[s] > .01) lively = true;
      }
      const wait = face.update(f, parts.get('cortex_L')?.value ?? 1);
      if (!f.reduced) { if (lively) again(80); else if (wait) again(wait); }
      return false;
    },
  };
}
