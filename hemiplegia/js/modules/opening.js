// The brain opens like a pop-up book, seen from behind: a small squash, two covers swing apart,
// a burst of drawn lines, then the deep parts pop up in order. Closed for every other beat.
// Owns transforms and visibility of hemisphere_L/R and everything in core except artery_* nodes.
//   shared.open              0..1, already damped in time: start light and labels from this, not from f.k
//   shared.openMatrix(side)  Matrix4 of the hemisphere group ('L' | 'R')
//   shared.anchor(name)      world centre of a brain node in its present pose, or null (returns a new Vector3)
// Core parts keep their home positions while open (only corpus callosum and cerebellum move), so tract data stays valid.
import { at, clamp, lerp, range, smooth, track } from '../context.js';
import { createFace } from './opening-face.js';
import { createBurst } from './opening-burst.js';

const OPEN_S = 3.4, CLOSE_S = 1.8, STEP_S = 0.8;                     // slowest allowed playing time, seconds per beat
const back = (x, s = 1.25) => { x = clamp(x) - 1; return 1 + x * x * ((s + 1) * x + s); };   // soft overshoot
const COVER = { hinge: 0.88, angle: 0.86, scale: 0.72, tilt: 0.1, lift: 0.1, apart: 0.03 };

// When each part pops, as [start, end] of the opening segment. Everything else in core stays hidden while open.
const POP = {
  corpus_callosum: [0.44, 0.62], lateral_ventricle: [0.5, 0.68], third_ventricle: [0.52, 0.7],
  thalamus: [0.6, 0.78], caudate: [0.66, 0.84], putamen: [0.72, 0.9], globus_pallidus: [0.77, 0.94], internal_capsule: [0.82, 0.99],
};
const STEM = /^(midbrain|pons|medulla|diencephalon_other|fourth_ventricle|cerebral_aqueduct)$/;
const base = (n) => n.replace(/_[LR]$/, '');

export function create(ctx) {
  if (!ctx.brain) return null;
  const { THREE, shared } = ctx, { nodes, root } = ctx.brain;
  const hemi = { L: nodes.hemisphere_L, R: nodes.hemisphere_R }, core = nodes.core;
  if (!hemi.L || !hemi.R || !core) return null;

  // Rest centres, measured once in the space of the node's parent.
  const parts = [], centre = {};
  const box = new THREE.Box3();
  for (const [name, o] of Object.entries(nodes)) {
    if (!o.isMesh) continue;
    o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox);
    const c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
    centre[name] = c;
    if (o.parent === core && !name.startsWith('artery')) parts.push({ name, o, c, size, key: base(name), dir: name.endsWith('_L') ? 1 : name.endsWith('_R') ? -1 : 0, home: o.position.clone(), s0: o.scale.x });
  }
  for (const s of ['L', 'R']) {                         // drawn lines ride on their part
    const a = parts.find((p) => p.name === 'cerebellum_ink_' + s), b = parts.find((p) => p.name === 'cerebellum_' + s);
    if (a && b) { a.c = b.c; a.size = b.size; a.key = 'cerebellum'; }
  }
  const faces = ['L', 'R'].map((s) => createFace(ctx, hemi[s], s));
  const burst = createBurst(ctx); root.add(burst.group);

  const iC = at('cause-internal-capsule'), iOpen = Math.min(iC, at('cause-corticospinal')), iLast = at('cause-spinal') < 999 ? at('cause-spinal') : iC;
  const focus = track({ 'opening-title': 0, 'cause-basal-ganglia': 1, 'cause-decussation': 0 });
  const stem = track({ 'opening-title': 1, 'cause-corticospinal': 0.55, 'cause-internal-capsule': 0.55, 'cause-basal-ganglia': 1, 'cause-decussation': 0.35, 'treatment-medication': 1 });
  const low = track({ 'opening-title': 0, 'cause-brainstem': 0.7, 'cause-decussation': 1, 'treatment-medication': 0 });
  const cord = track({ 'opening-title': 0, 'cause-corticospinal': 1, 'cause-internal-capsule': 1, 'treatment-medication': 0 });
  const cns = track({ 'opening-title': 0, 'cause-cns': 1, 'cause-stroke-types': 0 });   // brain and cord together, still closed

  const eye = new THREE.Vector3();
  let m = null;                                         // own position on the beat line, follows f.k with a speed limit
  const place = (p, sx, sy = sx, dx = 0, dy = 0, dz = 0, top = false) => {
    const o = p.o, on = sx > 0.09 && sy > 0.02; o.visible = on; if (!on) return;
    const cy = top ? p.c.y + p.size.y / 2 : p.c.y;
    o.scale.set(p.s0 * sx, p.s0 * sy, p.s0 * sx);
    o.position.set(p.home.x + p.c.x * (1 - sx) + dx, p.home.y + cy * (1 - sy) + dy, p.home.z + p.c.z * (1 - sx) + dz);
  };

  function pose(k) {
    // u runs 0..1 while opening; closing is the same film backwards, only without the burst.
    const closing = k > iLast, u = closing ? clamp(iLast + 1 - k) : range(k, iOpen - 0.62, iOpen);   // the camera gets behind the brain first
    const swing = back(range(u, 0.16, 0.66), 1.1), open = u >= 1 ? 1 : clamp(range(u, 0.16, 0.94));
    const squash = Math.sin(Math.PI * range(u, 0, 0.2)) - 0.45 * Math.sin(Math.PI * range(u, 0.17, 0.36));
    const wide = 1 + 0.7 * smooth(low(k));              // the crossing has to read as INSIDE the medulla
    const fo = focus(k), lo = low(k), sw = clamp(swing);
    shared.open = open;

    for (const s of ['L', 'R']) {
      const g = hemi[s], d = s === 'L' ? 1 : -1, z = lerp(1, COVER.scale, sw);
      const sy = z * (1 - 0.07 * squash), sx = z * (1 + 0.045 * squash);
      g.scale.set(sx, sy, sx);
      g.rotation.set(0, -d * COVER.angle * swing, -d * COVER.tilt * swing, 'ZYX');
      g.position.set(0, 0, -COVER.hinge * sx).applyEuler(g.rotation);
      g.position.x += d * COVER.apart * sw;
      g.position.y += COVER.lift * sw - 0.6 * 0.07 * squash;
      g.position.z += COVER.hinge + 0.12 * sw + 0.25 * fo;
      g.updateMatrix();
    }
    for (const f of faces) f?.show(u > 0.15);

    const closed = u < 0.17;
    for (const p of parts) {
      const t = POP[p.key];
      if (p.key === 'cerebellum') {                     // rolls out to the side, then leaves for the lower beats
        const a = back(range(u, 0.2, 0.62), 0.9), s = lerp(1, 0.62, clamp(a)) * (1 - smooth(range(lo, 0, 0.7)));
        place(p, s * (1 + 0.04 * squash), s * (1 - 0.07 * squash), p.dir * 0.52 * a, -0.12 * a, 0.3 * a);
      } else if (p.key === 'spinal_cord_cervical') {
        place(p, wide, Math.max(0, back(Math.max(cns(k), closing ? cord(k) : range(u, 0.6, 1)), 0.5)), 0, 0, 0, true);
      } else if (STEM.test(p.key)) {
        place(p, /fourth|aqueduct/.test(p.key) && !closed ? 0 : p.key === 'medulla' ? wide : 1, 1);
      } else if (t && !closed) {
        const x = range(u, t[0], t[1]);
        let s = x <= 0 ? 0 : Math.max(0, back(x, 2)), sy = s * (1 + 0.22 * Math.sin(Math.PI * clamp(x * 1.15))), dx = 0, dy = 0;
        // The arch and the ventricles are the outer layers: they appear, then lift off so the capsule is in the clear.
        if (p.key === 'corpus_callosum') { const l = smooth(range(u, 0.66, 0.86)); dy = 0.3 * l; s *= 1 - l; sy *= 1 - l; }
        if (/ventricle/.test(p.key)) { const l = smooth(range(u, 0.74, 0.92)); s *= 1 - l; sy *= 1 - l; }
        // Loosen the cluster like puzzle pieces: thalamus | capsule | pallidum | putamen, caudate above.
        const gap = smooth(range(u, 0.8, 1));
        if (p.key === 'putamen') dx = gap * (0.16 + 0.04 * fo);
        if (p.key === 'globus_pallidus') dx = gap * (0.09 + 0.02 * fo);
        if (p.key === 'caudate') { dy = gap * 0.2; dx = -gap * 0.03; }
        if (p.key === 'thalamus') { const q = 1 - 0.14 * gap; s *= q; sy *= q; dx = -gap * 0.035; }
        place(p, s, sy, p.dir * dx, dy);
      } else place(p, closed ? 1 : 0);
    }
    const o = u <= 0 ? 1 : lerp(1, stem(k), range(u, 0.6, 1));
    for (const n of ['midbrain', 'pons', 'medulla', 'diencephalon_other', 'spinal_cord_cervical']) if (nodes[n]) shared.setOpacity?.(n, o);
    const glass = u <= 0 ? 1 : lerp(1, 0.4, range(u, 0.6, 1));     // the bundle inside must show, so must the lesion
    for (const n of ['internal_capsule_L', 'internal_capsule_R']) shared.setOpacity?.(n, glass);
    burst.set(closing ? 0 : range(u, 0.2, 0.62), ctx.camera);
  }

  shared.open = 0;
  shared.openMatrix = (side) => hemi[side].matrix;
  shared.anchor = (name) => {
    const o = nodes[name], c = centre[name] ?? (name.startsWith('hemisphere_') ? centre['cortex_' + name.slice(-1)] : null);
    if (!o || !c) return null;
    o.updateWorldMatrix(true, false);
    return c.clone().applyMatrix4(o.matrixWorld);
  };
  pose(0);

  return {
    update(f) {
      const goal = f.k;
      if (m === null || f.reduced || Math.abs(goal - m) > 1.6) m = goal;
      else if (m !== goal) {
        const mid = (m + goal) / 2, slow = (mid > iOpen - 1 && mid < iOpen) || (mid > iLast && mid < iLast + 1);
        const gap = goal - m, step = f.dt / (!slow ? STEP_S : gap > 0 && mid < iOpen ? OPEN_S : CLOSE_S);
        m = Math.abs(gap) <= step ? goal : m + Math.sign(gap) * step;
      }
      pose(m);
      // The camera moves after this module: while the burst is on screen, look once more if it has turned.
      const turned = burst.group.visible && !eye.equals(ctx.camera.position); eye.copy(ctx.camera.position);
      return m !== goal || turned;
    },
  };
}
