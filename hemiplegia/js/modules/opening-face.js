// The flat illustrated inside of a hemisphere: ink rim, pink cortex ribbon with folds, pale white matter, and the
// cut corpus callosum. Vector shapes on the medial plane, fitted to whatever silhouette the model has.
import { C } from '../toon.js';

const TAU = Math.PI * 2, N = 240;

// Radius of the medial silhouette around (z0, y0), read from the mesh so a new model needs no changes here.
function silhouette(THREE, meshes, z0, y0) {
  const r = new Float32Array(N).fill(0), v = new THREE.Vector3(), w = new THREE.Vector3();
  let edge = 0;
  for (const m of meshes) {
    const p = m.geometry.attributes.position, idx = m.geometry.index;
    m.updateMatrix();
    for (let i = 0, n = idx ? idx.count : p.count; i < n; i++) {
      const j = idx ? idx.getX(i) : i;
      v.fromBufferAttribute(p, j).applyMatrix4(m.matrix);
      if (Math.abs(v.x) > 0.02) continue;                // only the flat midline face
      edge = Math.max(edge, -Math.sign(m.userData.side) * v.x);
      const dz = v.z - z0, dy = v.y - y0, k = Math.round((Math.atan2(dy, dz) / TAU + 1) * N) % N;
      r[k] = Math.max(r[k], Math.hypot(dz, dy));
    }
  }
  const got = r.reduce((s, x) => s + (x > 0 ? 1 : 0), 0); if (got < N * 0.4) return null;
  for (let k = 0; k < N; k++) if (!r[k]) {               // bridge empty directions
    let a = 1, b = 1; while (!r[(k - a + N) % N]) a++; while (!r[(k + b) % N]) b++;
    r[k] = (r[(k - a + N) % N] * b + r[(k + b) % N] * a) / (a + b);
  }
  // Some directions only hit inner vertices: close those false dents (widest of 5, then narrowest of 5).
  const five = (q, f) => q.map((_, k) => f(...[-2, -1, 0, 1, 2].map((j) => q[(k + j + N) % N])));
  let s = five(five(r, Math.max), Math.min);
  for (let pass = 0; pass < 2; pass++) s = s.map((_, k) => (s[(k + N - 1) % N] + 2 * s[k] + s[(k + 1) % N]) / 4);
  return { r: s, edge };
}

export function createFace(ctx, hemi, side) {
  const { THREE, brain: { nodes } } = ctx, d = side === 'L' ? 1 : -1, y0 = 0.02, z0 = 0;
  const skin = ['cortex_', 'precentral_', 'postcentral_'].map((n) => nodes[n + side]).filter((m) => m?.isMesh);
  skin.forEach((m) => { m.userData.side = d; });
  const fit = skin.length && silhouette(THREE, skin, z0, y0); if (!fit) return null;
  const { r } = fit, rad = (a) => { const x = ((a / TAU) % 1 + 1) % 1 * N, i = Math.floor(x); return r[i % N] + (r[(i + 1) % N] - r[i % N]) * (x - i); };

  let soft = r; for (let i = 0; i < 14; i++) soft = soft.map((_, k) => (soft[(k + N - 1) % N] + soft[k] + soft[(k + 1) % N]) / 3);
  const calm = (a) => { const x = ((a / TAU) % 1 + 1) % 1 * N, i = Math.floor(x); return soft[i % N] + (soft[(i + 1) % N] - soft[i % N]) * (x - i); };

  const page = new THREE.Group(); page.name = 'opening_face_' + side; page.visible = false;
  // local drawing plane: X = anterior, Y = up. It sits just past the midline and faces the other hemisphere.
  page.rotation.y = -Math.PI / 2; page.position.set(-d * (Math.max(0, fit.edge) + 0.004), y0, z0);
  let layer = 0;
  const add = (shape, color, detail = 12) => {
    const g = shape.isBufferGeometry ? shape : new THREE.ShapeGeometry(shape, detail);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, toneMapped: false, side: THREE.DoubleSide }));
    m.position.z = d * 0.0035 * layer++; page.add(m); return m;
  };
  const ring = (fn, n = 360) => { const s = new THREE.Shape(); for (let i = 0; i < n; i++) { const a = i / n * TAU, q = fn(a); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; };
  // a hand-inked line: width follows w(t)
  const line = (pts, w) => {
    const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))), n = 28, a = [], b = [];
    for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPoint(t), q = c.getTangent(t), h = w(t) / 2; a.push([p.x - q.y * h, p.y + q.x * h]); b.push([p.x + q.y * h, p.y - q.x * h]); }
    return new THREE.Shape([...a, ...b.reverse()].map(([x, y]) => new THREE.Vector2(x, y)));
  };

  const wob = (i) => Math.sin(i * 7.13 + 1) * 0.5;
  add(ring((a) => rad(a) + 0.004), C.ink);
  add(ring((a) => rad(a) - 0.014), C.brainShade);
  // One fold per notch in the rim, plus extra ones where the rim runs smooth for long.
  const cuts = [];
  for (let k = 0; k < N; k++) {
    let low = true; const dip = (i) => r[(i + N) % N] - soft[(i + N) % N];
    for (let j = 1; j <= 9; j++) if (dip(k) >= dip(k + j) || dip(k) > dip(k - j)) { low = false; break; }
    if (low) cuts.push(k / N * TAU);
  }
  if (!cuts.length) cuts.push(0);
  for (let i = 0; i < cuts.length; i++) {
    const next = i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + TAU, n = Math.round((next - cuts[i]) / 0.42), from = cuts[i];
    for (let j = 1; j < n; j++) cuts.splice(++i, 0, from + (next - from) * j / n);
  }
  // white matter: a scalloped edge, one scallop between each pair of folds
  const inset = (a) => Math.min(0.15, calm(a) * 0.3);
  const inner = (q) => {
    const a = (q % TAU + TAU) % TAU; let i = cuts.length - 1; while (i >= 0 && cuts[i] > a) i--;
    const lo = i < 0 ? cuts.at(-1) - TAU : cuts[i], hi = i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + TAU;
    return (calm(a) - inset(a) * (1 - 0.42 * Math.sqrt(Math.max(0, Math.sin(Math.PI * (a - lo) / (hi - lo))))));
  };
  add(ring((a) => inner(a) + 0.011), C.ink); add(ring(inner), C.inside);
  cuts.forEach((a, i) => {                               // sulci: ink lines running in to each notch
    const o = rad(a) - 0.004, len = inset(a) * (0.62 + 0.25 * wob(i + 3)), P = (q, ang) => [Math.cos(ang) * q, Math.sin(ang) * q];
    add(line([P(o, a), P(o - len * 0.5, a + 0.04 * wob(i + 1)), P(o - len, a + 0.05 * wob(i))], (t) => 0.02 * (1 - 0.75 * t)), C.ink);
  });
  // corpus callosum in section: the C-shaped arch, open below and in front of the thalamus
  const arch = [[0.3, -0.03], [0.36, 0.07], [0.27, 0.16], [0.02, 0.2], [-0.24, 0.14], [-0.35, 0.02], [-0.31, -0.05]];
  const body = (k) => (t) => k + 0.075 + 0.05 * Math.pow(Math.abs(2 * t - 1), 2) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 8)));
  const cap = (w) => (t) => w(t) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 14)));
  add(line(arch, cap(body(0.026))), C.ink); add(line(arch, cap(body(0))), C.cream);
  // halftone dots, the printed-book touch
  const dots = [], dot = new THREE.CircleGeometry(1, 10);
  for (let y = -0.5; y < 0.6; y += 0.062) for (let x = -0.8; x < 0.8; x += 0.062) {
    const X = x + (Math.round(y / 0.062) % 2 ? 0.031 : 0), a = Math.atan2(y, X), q = Math.hypot(X, y), f = (inner(a) - q) / 0.17;
    if (f > 0.16 && f < 1) dots.push([X, y, 0.0135 * (1 - f)]);
  }
  const hm = new THREE.InstancedMesh(dot, new THREE.MeshBasicMaterial({ color: C.brain, toneMapped: false, side: THREE.DoubleSide }), dots.length), M = new THREE.Matrix4();
  dots.forEach(([x, y, s], i) => hm.setMatrixAt(i, M.makeScale(s, s, 1).setPosition(x, y, 0)));
  hm.position.z = d * 0.0035 * layer; page.add(hm);
  hemi.add(page);
  const plain = nodes['cut_face_' + side];               // the model's own simple drawing: never stack both
  return { show(on) { page.visible = on; if (plain) plain.visible = !on; } };
}
