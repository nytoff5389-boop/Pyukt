// Sculpting kit for the toy figure: split toon material, rubber-hose tubes, head surface, flat drawn strokes.
import * as THREE from 'three';
import { C, LIGHT, outline } from '../toon.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const INK_W = 0.026;
const DUSK = new THREE.Color(C.dusk), INK = new THREE.Color(C.ink);

// Shared by every part. wipe: 0..1 how far dusk has swept from the outer right edge to the midline. dusk: 0..1 how deep.
export const weakU = { uWipe: { value: 0 }, uDusk: { value: 0 } };

// side: 'R' always on the weak side, 'L' never, 'split' decided per pixel by local x (right = -x)
export function skin(color, side = 'split', opts = {}) {
  const base = new THREE.Color(color), lum = base.r * .3 + base.g * .59 + base.b * .11;
  const shade = opts.warm ? base.clone().lerp(new THREE.Color(opts.warm), opts.k ?? .4) : base.clone().lerp(INK, .2).offsetHSL(-.02, .08, 0);
  const dusk = DUSK.clone().multiplyScalar(.72 + .42 * lum), duskSh = dusk.clone().lerp(INK, .2), hatch = dusk.clone().lerp(INK, .3);
  const m = new THREE.MeshBasicMaterial({ color: base, toneMapped: false });
  const u = { uShade: { value: shade }, uD: { value: dusk }, uDs: { value: duskSh }, uDh: { value: hatch }, uLight: LIGHT, uHalf: { value: opts.half ?? 1.25 }, ...weakU };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTn, vP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvTn = normalMatrix * normal; vP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vTn, vP; uniform vec3 uShade, uD, uDs, uDh, uLight; uniform float uWipe, uDusk, uHalf;`)
      .replace('#include <opaque_fragment>', `
        vec3 n = normalize(vTn) * (gl_FrontFacing ? 1. : -1.);
        float d = dot(n, uLight);
        float k = .55 * smoothstep(-.21, -.15, d) + .45 * smoothstep(.19, .25, d);
        ${side === 'split' ? `float ex = -uHalf * (1. - uWipe) - vP.x, aa = max(fwidth(vP.x), 1e-4);
        float w = smoothstep(-aa, aa, ex) * step(.001, uWipe);` : side === 'R' ? 'float w = smoothstep(0., .5, uWipe);' : 'float w = 0.;'}
        w *= uDusk;
        // drawn diagonal hatching, so the weak half reads from the back of a room without relying on hue
        float q = (vP.x * .8 + vP.y) / .15, fq = fwidth(q), tri = abs(fract(q) - .5) * 2.;
        float ha = smoothstep(.62 - fq * 2., .62 + fq * 2., tri) * (1. - smoothstep(.35, .7, fq));
        vec3 dl = mix(uD, uDh, ha * .55 * smoothstep(.3, 1., uDusk));
        outgoingLight = mix(mix(uShade, uDs, w), mix(outgoingLight, dl, w), k);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'skin-' + side;
  return m;
}

export function part(geo, mat, parent, ink = INK_W) {
  const m = new THREE.Mesh(geo, mat); parent.add(m);
  if (ink) outline(m, ink);
  m.frustumCulled = false; if (m.userData.ink) m.userData.ink.frustumCulled = false;
  return m;
}

// ---------- grid surfaces: rows x cols, wrapped in cols without a seam, optional poles ----------
export function gridIndex(rows, cols, idx = [], start = 0) {
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols; c++) {
    const a = start + r * cols + c, b = start + r * cols + (c + 1) % cols, d = a + cols, e = b + cols;
    idx.push(a, b, d, b, e, d);
  }
  return idx;
}
export function surface(rows, cols, fn, flip = false) {
  const pos = new Float32Array(rows * cols * 3), v = V();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { fn(r / (rows - 1), c / cols * Math.PI * 2, v); v.toArray(pos, (r * cols + c) * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const idx = gridIndex(rows, cols); if (flip) idx.reverse();
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function ball(rx, ry, rz, p = 2, n = 20) {              // superellipsoid
  return surface(n, n * 2 - 8, (t, a, v) => {
    const e = (t - .5) * Math.PI * .998, x = Math.cos(e) * Math.sin(a), y = Math.sin(e), z = Math.cos(e) * Math.cos(a);
    const k = (Math.abs(x) ** p + Math.abs(y) ** p + Math.abs(z) ** p) ** (-1 / p);
    v.set(x * k * rx, y * k * ry, z * k * rz);
  });
}

// ---------- rubber-hose limb: a tube through S, E, H, rebuilt on the CPU whenever the pose changes ----------
export class Limb {
  constructor(rows = 24, cols = 18) { this.rows = rows; this.cols = cols; this.tubes = []; this.c = V(); this.S = V(); this.E = V(); this.H = V(); this.dir = V(); }
  tube(mat, parent, u0, u1, r0, r1, ink) {                    // covers u0..u1 of the limb, radius r0 -> r1, round ends
    const g = new THREE.BufferGeometry(), n = this.rows * this.cols;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(gridIndex(this.rows, this.cols));
    const t = { g, u0, u1, r0, r1, mesh: part(g, mat, parent, ink) }; this.tubes.push(t); return t;
  }
  at(u, out) { const a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; return out.set(0, 0, 0).addScaledVector(this.S, a).addScaledVector(this.c, b).addScaledVector(this.H, c); }
  tangent(u, out) { return out.set(0, 0, 0).addScaledVector(this.S, -2 * (1 - u)).addScaledVector(this.c, 2 - 4 * u).addScaledVector(this.H, 2 * u).normalize(); }
  set(S, E, H) {
    this.S.copy(S); this.E.copy(E); this.H.copy(H);
    this.c.copy(E).multiplyScalar(2).addScaledVector(S, -.5).addScaledVector(H, -.5);
    const p = V(), t = V(), x = V(), y = V(), ref = V();
    for (const tb of this.tubes) {
      const a = tb.g.attributes.position.array, R = this.rows, len = Math.max(.2, this.S.distanceTo(this.E) + this.E.distanceTo(this.H)) * (tb.u1 - tb.u0);
      ref.set(0, 0, 1);
      for (let r = 0; r < R; r++) {
        // rows bunch up at both ends so the caps are round
        const k = r / (R - 1), cap = 6 / (R - 1);
        let s, rad; const r0 = tb.r0, r1 = tb.r1;
        if (k < cap) { const q = k / cap * Math.PI / 2; s = r0 * .8 * (1 - Math.cos(q)) / len; rad = Math.max(.002, Math.sin(q)) * r0; }
        else if (k > 1 - cap) { const q = (1 - k) / cap * Math.PI / 2; s = 1 - r1 * .45 * (1 - Math.cos(q)) / len; rad = Math.max(.002, Math.sin(q) ** .7) * r1; }
        else { const q = (k - cap) / (1 - 2 * cap); s = THREE.MathUtils.lerp(r0 * .8 / len, 1 - r1 * .45 / len, q); rad = THREE.MathUtils.lerp(r0, r1, q); }
        const u = tb.u0 + (tb.u1 - tb.u0) * s;
        this.at(u, p); this.tangent(u, t);
        x.crossVectors(ref, t).normalize(); y.crossVectors(t, x).normalize(); ref.copy(y);
        for (let c = 0; c < this.cols; c++) {
          const an = c / this.cols * Math.PI * 2, cs = Math.cos(an) * rad, sn = Math.sin(an) * rad, i = (r * this.cols + c) * 3;
          a[i] = p.x + x.x * cs + y.x * sn; a[i + 1] = p.y + x.y * cs + y.y * sn; a[i + 2] = p.z + x.z * cs + y.z * sn;
        }
      }
      tb.g.attributes.position.needsUpdate = true; tb.g.computeVertexNormals();
    }
    this.tangent(1, this.dir);
  }
}

// ---------- head ----------
export const HC = V(0, .05, 0);                                // head centre
const A = 1.17, B = 1.2, D = 1.13, P = 2.3;
export function headR(x, y, z) {                               // distance to the skin along a unit direction
  const k = (Math.abs(x / A) ** P + Math.abs(y / B) ** P + Math.abs(z / D) ** P) ** (-1 / P);
  return k * (1 + .045 * Math.exp(-((y + .32) ** 2) / .12) * (1 - Math.abs(y)));     // soft cheeks
}
export function headPoint(az, el, out, k = 1) {
  const x = Math.cos(el) * Math.sin(az), y = Math.sin(el), z = Math.cos(el) * Math.cos(az), r = headR(x, y, z) * k;
  return out.set(x * r, y * r, z * r);
}
// elevation where the head meets the tilted opening: high on the forehead, low at the nape
export function cutEl(az, a, b) {
  let lo = -1.3, hi = 1.4; const v = V();
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; headPoint(az, m, v); if (v.y > a + b * v.z) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
// point on the face from flat drawing coordinates (u: +x = patient's left, v: up), both in world units
export function facePoint(u, v, off, out) {
  headPoint(u / A, v / B, out); const l = out.length(); return out.multiplyScalar((l + off) / l);
}

// ---------- flat ink drawing ----------
export class Drawing {                                         // collects triangles; map(x, y, off, out) places them
  constructor(map) { this.map = map || ((x, y, o, v) => v.set(x, y, o)); this.pos = []; this.idx = []; this.v = V(); }
  clear() { this.pos.length = this.idx.length = 0; return this; }
  p(x, y, o) { this.map(x, y, o, this.v); this.pos.push(this.v.x, this.v.y, this.v.z); return this.pos.length / 3 - 1; }
  tri(a, b, c) { this.idx.push(a, b, c); }
  ellipse(cx, cy, rx, ry, off = .012, rot = 0, n = 28) {
    const cs = Math.cos(rot), sn = Math.sin(rot), c0 = this.p(cx, cy, off); let prev = null;
    for (const k of [.5, 1]) {
      const ring = [];
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; ring.push(this.p(cx + x * cs - y * sn, cy + x * sn + y * cs, off)); }
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (!prev) this.tri(c0, ring[i], ring[j]); else { this.tri(prev[i], ring[i], ring[j]); this.tri(prev[i], ring[j], prev[j]); } }
      prev = ring;
    }
  }
  stroke(pts, w, off = .014, closed = false) {                 // w: number or fn(0..1), round caps
    const W = typeof w === 'function' ? w : () => w, n = pts.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = W(i / (n - 1)) / 2;
      L.push(this.p(pts[i][0] - dy / l * h, pts[i][1] + dx / l * h, off)); R.push(this.p(pts[i][0] + dy / l * h, pts[i][1] - dx / l * h, off));
    }
    for (let i = 0; i < (closed ? n : n - 1); i++) { const j = (i + 1) % n; this.tri(L[i], R[i], L[j]); this.tri(R[i], R[j], L[j]); }
    if (!closed) { this.ellipse(...pts[0], W(0) / 2, W(0) / 2, off, 0, 12); this.ellipse(...pts[n - 1], W(1) / 2, W(1) / 2, off, 0, 12); }
  }
  band(top, bot, off = .012) {                                 // fill between two polylines of equal length
    const a = top.map((q) => this.p(...q, off)), b = bot.map((q) => this.p(...q, off));
    for (let i = 0; i < a.length - 1; i++) { this.tri(a[i], b[i], a[i + 1]); this.tri(b[i], b[i + 1], a[i + 1]); }
  }
  into(g) {
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setIndex(this.idx.slice()); return g;
  }
}
export const flat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false, ...o });
