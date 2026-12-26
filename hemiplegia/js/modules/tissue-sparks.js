// Drawn spark lines standing off the lit gyrus: short tapered dashes with an ink edge, redrawn on twos.
import { C } from '../toon.js';
import { clamp } from '../context.js';

export function createSparks(ctx, gyrus, count = 8) {
  if (!gyrus) return null;
  const { THREE } = ctx, P = gyrus.geometry.attributes.position, Nn = gyrus.geometry.attributes.normal, parent = gyrus.parent;
  gyrus.updateMatrix(); const m = gyrus.matrix, nm = new THREE.Matrix3().getNormalMatrix(m);
  const cand = [], p = new THREE.Vector3(), n = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < P.count; i += 2) {
    p.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(Nn, i).applyMatrix3(nm).normalize();
    const out = p.clone().normalize(); if (n.dot(out) > .86 && p.y > .12) cand.push({ p: p.clone(), out: out.lerp(n, .35).normalize() });
  }
  if (!cand.length) return null;
  // Spread evenly: farthest-point picks, then order from the midline outwards.
  const pick = [cand.reduce((a, b) => (b.p.y > a.p.y ? b : a))];
  while (pick.length < Math.min(count, cand.length)) {
    let best = null, bd = -1;
    for (const c of cand) { let d = 9; for (const s of pick) d = Math.min(d, c.p.distanceToSquared(s.p)); if (d > bd) { bd = d; best = c; } }
    pick.push(best);
  }
  pick.sort((a, b) => Math.abs(a.p.x) - Math.abs(b.p.x));
  // A drop: thin at the brain, fat at the far end. Unit length, so stretching it keeps the ends round.
  const mesh = (pad, color, side) => {
    const g = new THREE.SphereGeometry(1, 14, 12), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const y = a.getY(i), r = .021 * (.68 + .32 * y) + pad; a.setXYZ(i, a.getX(i) * r, .5 + y * .5, a.getZ(i) * r); }
    const x = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color, side, toneMapped: false }), pick.length);
    x.frustumCulled = false; x.raycast = () => {}; x.visible = false; x.name = 'spark'; parent.add(x); return x;
  };
  const PAD = .011, ink = mesh(PAD, C.ink, THREE.BackSide), fill = mesh(0, C.signal, THREE.FrontSide);
  const q = new THREE.Quaternion(), s = new THREE.Vector3(), M = new THREE.Matrix4(), at = new THREE.Vector3(); let sig = '';
  return {
    update(level, time) {
      ink.visible = fill.visible = level > .02; if (!ink.visible) { sig = ''; return; }
      const step = Math.floor(time * 6), key = level.toFixed(3) + '|' + step; if (key === sig) return; sig = key;
      pick.forEach((c, i) => {
        const on = clamp(level * 1.6 - (i / pick.length) * .6), beat = (i + step) % 3, w = on > .02 ? 1 : 0;   // three drawings, passed along the row
        const len = Math.max([.2, .14, .08][beat] * on, .0001);
        at.copy(c.p).addScaledVector(c.out, .07 + [0, .02, .04][beat]);
        q.setFromUnitVectors(up, c.out); fill.setMatrixAt(i, M.compose(at, q, s.set(w, len, w)));
        at.addScaledVector(c.out, -PAD); ink.setMatrixAt(i, M.compose(at, q, s.set(w, w ? len + PAD * 2 : 0, w)));
      });
      fill.instanceMatrix.needsUpdate = ink.instanceMatrix.needsUpdate = true;
    },
  };
}
