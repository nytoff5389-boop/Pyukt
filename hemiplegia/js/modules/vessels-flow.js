// Distance along the left arterial tree (for flow and growth) and the MCA territory on the cortex.

// Hand-set centre lines on brain.glb v2 (1 unit = 100 mm, +X = patient's left). Each path: start distance taken from its first
// point on an earlier path. Internal carotid -> M1 stem -> surface, then the three cortical branches and the small deep ones.
const A = [0.145, -0.28, 0.21], M = [0.32, -0.22, 0.22], S = [0.75, -0.25, 0.2], P = [0.71, -0.18, 0.04], Q = [0.69, -0.08, -0.1];
const PATHS = [
  [[0.2, -1.08, 0.03], [0.2, -0.82, 0.08], [0.21, -0.66, 0.16], [0.21, -0.55, 0.22], [0.2, -0.45, 0.22], [0.145, -0.36, 0.22], A, M, [0.45, -0.22, 0.22], [0.58, -0.15, 0.18], S],
  [S, P, Q, [0.7, -0.03, -0.2], [0.62, 0.04, -0.3], [0.55, 0.12, -0.4], [0.55, 0.17, -0.6]],
  [S, [0.7, -0.09, 0.17], [0.73, 0.09, 0.22], [0.7, 0.27, 0.18], [0.57, 0.38, 0.19], [0.46, 0.53, 0.13]],
  [Q, [0.73, 0.08, -0.12], [0.62, 0.26, -0.21], [0.5, 0.39, -0.32], [0.34, 0.45, -0.41]],
  [P, [0.7, -0.37, -0.03], [0.66, -0.42, -0.08], [0.62, -0.52, -0.16], [0.47, -0.55, -0.27]],
  [M, [0.3, -0.09, 0.17], [0.31, 0, 0.13]], [[0.39, -0.22, 0.22], [0.37, -0.09, 0.19], [0.36, 0.02, 0.13], [0.41, 0.05, 0.12]],
];
export const SURFACE = S, CLOT_POINT = [0.42, -0.22, 0.22];
const SEGS = []; let reach = 0;
const nearest = (x, y, z) => {
  let best = 1e9, d = 0;
  for (const [a, u, l, from] of SEGS) {
    const k = Math.min(1, Math.max(0, ((x - a[0]) * u[0] + (y - a[1]) * u[1] + (z - a[2]) * u[2]) / (l * l)));
    const e = (a[0] + u[0] * k - x) ** 2 + (a[1] + u[1] * k - y) ** 2 + (a[2] + u[2] * k - z) ** 2;
    if (e < best) { best = e; d = from + k * l; }
  }
  return d;
};
for (const path of PATHS) {
  let d = SEGS.length ? nearest(...path[0]) : 0;
  for (let i = 1; i < path.length; i++) { const a = path[i - 1], u = path[i].map((v, k) => v - a[k]), l = Math.hypot(...u); SEGS.push([a, u, l, d]); d += l; }
  reach = Math.max(reach, d);
}
export const REACH = reach, distanceAt = nearest;
export function pathDistance(mesh) {
  const p = mesh.geometry.attributes.position, v = mesh.position.clone(), out = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrix); out[i] = nearest(v.x, v.y, v.z); }
  return out;
}

// MCA territory: the lateral convexity, leaving the strips along the midline, frontal and occipital poles that ACA and PCA feed.
// Weight 0..1 per vertex and the triangles worth drawing.
export function territory(mesh) {
  const p = mesh.geometry.attributes.position, w = new Float32Array(p.count), v = mesh.position.clone();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrix);
    const edge = Math.hypot((v.y - 0.02) / 0.6, (v.z - 0.06) / 0.86) + 0.035 * Math.sin(v.z * 17 + v.y * 9) + 0.03 * Math.sin(v.y * 21 - v.z * 7);
    w[i] = Math.min(1, Math.max(0, (0.9 - edge) / 0.72)) * Math.min(1, Math.max(0, (v.x - 0.12) / 0.1));
  }
  const ix = mesh.geometry.index, n = ix ? ix.count : p.count, at = (t) => (ix ? ix.getX(t) : t), keep = [];
  for (let t = 0; t < n; t += 3) { const a = at(t), b = at(t + 1), c = at(t + 2); if (w[a] + w[b] + w[c] > 0) keep.push(a, b, c); }
  return { w, keep };
}
