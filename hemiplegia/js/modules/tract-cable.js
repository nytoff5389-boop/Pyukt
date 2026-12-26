// tract-cable.js - toy cables for the corticospinal tract: path clean-up, cable tubes, drawn signal dashes, the scribble lesion.
// Side keys 'L' / 'R' = hemisphere of ORIGIN. +X = patient's left. u runs 0 (cortex) .. 1 (cord); every cable shares the same u.
import * as THREE from 'three';
import { C, LIGHT } from '../toon.js';

export const UJ = 0.26;                 // u where the branches from the gyrus have become one trunk
export const R_TRUNK = 0.047, R_BRANCH = 0.027, R_THREAD = 0.009, R_CORD = 0.031;

const V = (p) => new THREE.Vector3(p[0], p[1], p[2]);
const ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// Resample a polyline to n points of equal arc length.
function even(pts, n) {
  const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const L = d[d.length - 1], out = []; let j = 0;
  for (let i = 0; i < n; i++) {
    const s = (i / (n - 1)) * L; while (j < pts.length - 2 && d[j + 1] < s) j++;
    out.push(pts[j].clone().lerp(pts[j + 1], (s - d[j]) / Math.max(1e-6, d[j + 1] - d[j])));
  }
  return out;
}
const relax = (pts, times) => { for (let t = 0; t < times; t++) for (let i = 1; i < pts.length - 1; i++) pts[i].lerp(pts[i - 1].clone().add(pts[i + 1]).multiplyScalar(.5), .5); return pts; };

// Data -> { trunk, branches, thread, u:{landmarks} } per side. Works from landmark names, so a reissued tract.json just drops in.
export function buildPaths(data) {
  const out = {};
  for (const [key, side] of [['left', 'L'], ['right', 'R']]) {
    const t = data.tracts[key], sg = side === 'L' ? 1 : -1;
    const mark = (re) => { const m = t.landmarks.find((l) => re.test(l.name)); return m ? V(m.position) : null; };
    const main = t.points.map(V);
    const yJ = (mark(/corona|top of internal/i) ?? main[Math.round(main.length * .22)]).y;
    const from = (pts) => Math.max(1, pts.findIndex((p) => p.y < yJ && p.y > yJ - .3));
    const trunk = relax(even(main.slice(from(main)), 240), 9);
    const mid = mark(/midline/i) ?? main.reduce((a, p) => (p.y < -.6 && Math.abs(p.x) < Math.abs(a.x) ? p : a), V([9, 0, 0]));
    // Make the crossing readable: keep the cables apart above and below, swap quickly, left one over the right one as seen from behind.
    const half = .13, slim = (y) => ss(mid.y - .13, mid.y - .34, y), radius = (y) => R_TRUNK + (R_CORD - R_TRUNK) * slim(y);
    for (const p of trunk) {
      const d = (mid.y - p.y) / half, near = ss(mid.y + .42, mid.y + .16, p.y);   // d: -1 above .. +1 below the crossing
      if (near > 0) {
        const s = Math.sin(Math.PI / 2 * Math.max(-1, Math.min(1, d)));
        p.x += (-sg * s * (Math.max(R_TRUNK * 1.4, Math.abs(p.x)) * (1 - slim(p.y)) + R_CORD * 1.16 * slim(p.y)) - p.x) * near;
        p.z -= sg * R_TRUNK * 1.3 * Math.exp(-(d * d) / .8) * near;
      }
    }
    const branches = t.strands.map((s) => { const pts = s.points.map(V), b = pts.slice(0, from(pts) + 1); b.push(trunk[0].clone(), trunk[3].clone()); return relax(even(b, 60), 4); });
    // The few fibres that do not cross: a thin thread that stays on its own side, close to the midline and in front (anterior tract).
    const i0 = trunk.findIndex((p) => p.y < mid.y + .2);
    const thread = relax(even([trunk[i0].clone(), ...trunk.slice(i0).filter((_, i) => i > 6 && i % 6 === 0).map((p) => {
      p = p.clone(); const k = ss(mid.y + .16, mid.y - .02, p.y); p.x = sg * R_TRUNK * (1.4 - k * 1.2); p.z = p.z + .05 * k; return p; })], 70), 5);
    const uAt = (y) => { let b = 0; trunk.forEach((p, i) => { if (Math.abs(p.y - y) < Math.abs(trunk[b].y - y)) b = i; }); return UJ + (1 - UJ) * b / (trunk.length - 1); };
    const yOf = (re, i) => (mark(re) ?? trunk[i]).y, endY = trunk[trunk.length - 1].y;
    let len = 0; trunk.forEach((p, i) => { if (i) len += p.distanceTo(trunk[i - 1]); });
    out[side] = { K: len / (1 - UJ), radii: trunk.map((p) => radius(p.y)), trunk, branches, thread, threadU: uAt(trunk[i0].y), u: {
      cortex: 0, corona: UJ, capsule: uAt(yOf(/posterior limb/i, 10)), peduncle: uAt(yOf(/peduncle/i, 40)), pons: uAt(yOf(/pontis|pons/i, 60)),
      pyramid: uAt(yOf(/pyramid$/i, 90)), decussation: uAt(mid.y), cord: uAt(Math.max(endY + .1, mid.y - .52)), end: 1 } };
  }
  return out;
}

// Closed brain: branches start in the precentral gyrus. Opened like a book: they fan out over the page and end in its cortex band.
export function openBranch(P, tip, up, k) {
  if (k <= 0) return P;
  const n = P.length - 1, e = P[n], a = tip.distanceTo(e), c1 = tip.clone().addScaledVector(up, -a * .45), c2 = e.clone().add(new THREE.Vector3(Math.sign(e.x) * a * .12, a * .42, 0)), b = new THREE.CubicBezierCurve3(tip, c1, c2, e);
  return P.map((p, i) => p.clone().lerp(b.getPoint(i / n), k));
}

export function at3(path, u, target = new THREE.Vector3(), branches = path.branches) {
  const P = u < UJ ? branches[Math.floor(branches.length / 2)] : path.trunk;
  const x = (u < UJ ? u / UJ : (u - UJ) / (1 - UJ)) * (P.length - 1), i = Math.min(P.length - 2, Math.max(0, Math.floor(x)));
  return target.copy(P[i]).lerp(P[i + 1], x - i);
}

// ---------- shaders ----------
// Every state is a uniform, so scroll can scrub it both ways. Vector uniforms are per origin: x = left brain, y = right brain.
export const makeUniforms = () => ({
  uLift: { value: 0 },                                            // draws the cables in front of the deep parts around them, like layered paper
  uGrow: { value: 0 }, uThick: { value: new THREE.Vector2(1, 1) },
  uCutA: { value: new THREE.Vector4(2, 0, 0, 0) },                // capsule lesion, left brain: u, drain front, recovery front, recovered strength
  uCutB: { value: new THREE.Vector4(2, 0, 0, 0) },                // cord lesion, patient's right half
  uFat: { value: 1 },                                             // > 1 in the far body shots: thicker cables, wider apart, thinner ink
  uTime: { value: 0 }, uEmph: { value: 0 }, uCross: { value: .7 }, uK: { value: 2 },   // uK: world length of one unit of u
  uLight: LIGHT,
});
const COMMON = /* glsl */`
uniform vec2 uThick; uniform float uGrow, uEmph, uCross, uLift, uK, uFat; uniform vec4 uCutA, uCutB;
float cut(vec4 c, float u){                       // 1 = signal here, 0 = silent, between = partly recovered
  if (c.x > 1.5 || u < c.x || u > c.y) return 1.; // u > c.y: the last signal still draining away
  return u < c.z ? c.w : 0.;
}
float alive(float u, vec2 s){                     // s.x: 0 left / 1 right brain, s.y: +1 / -1 side of the cord
  float a = s.x < .5 ? cut(uCutA, u) : 1.;
  return s.y < 0. ? a * cut(uCutB, u) : a;
}
vec3 bend(vec3 c, float u, float a){
  c.x *= mix(1., uFat, smoothstep(.36, .45, u));
  float slack = (1. - a) * smoothstep(0., .15, (u - uCutA.x) * uK) * smoothstep(0., .15, (1. - u) * uK) * smoothstep(.05, .3, abs(u - uCross) * uK);
  c.x += slack * .016 * sin(u * uK * 22.); c.z -= slack * .02 * sin(u * uK * 15. + 1.);      // a silent cable hangs loose
  return c;
}
vec4 place(vec4 mv, float u, float side){                     // moves depth only, never the picture
  vec4 p = projectionMatrix * mv; float b = uLift + step(side, .5) * (uFat - 1.) * .3 * exp(-pow((u - uCross) * uK / .3, 2.));
  if (b > 0.) { mv.xyz -= normalize(mv.xyz) * b; vec4 q = projectionMatrix * mv; p.z = q.z / q.w * p.w; }
  return p;
}
float girth(float u, float side, float a){
  float t = side < .5 ? uThick.x : uThick.y;
  float e = 1. - clamp((uGrow - u) * uK / .05, 0., 1.);              // round growing tip
  return t * uFat * sqrt(1. - e * e) * mix(.8, 1., smoothstep(0., .5, a)) * (1. + .12 * uEmph * exp(-pow((u - uCross) * uK / .15, 2.)));
}`;
const TUBE_V = /* glsl */`
${COMMON}
attribute vec3 aC; attribute vec4 aD; attribute vec2 aS;   // aD: u, hemisphere weight, radius, arc
uniform float uW; varying vec3 vN; varying float vU; varying vec2 vS;
void main(){
  float a = alive(aD.x, aS), r = aD.z * girth(aD.x, aS.x, a);
  vec4 mv = modelViewMatrix * vec4(bend(aC, aD.x, a) + normal * r, 1.);
  vN = normalize(normalMatrix * normal);
  mv.xyz += vN * uW / uFat * clamp(-mv.z / 5., .35, 6.) * smoothstep(0., .004, r);
  vU = aD.x; vS = aS; gl_Position = place(mv, aD.x, aS.x);
}`;
const TUBE_F = /* glsl */`
${COMMON.replace(/vec4 place[^]*?\n}\n/, '')}
uniform vec3 uColL, uColR, uInk, uSilent, uLight; uniform float uHull; varying vec3 vN; varying float vU; varying vec2 vS;
void main(){
  if (vU > uGrow || (vS.x < .5 ? uThick.x : uThick.y) < .01) discard;
  vec3 col = uInk;
  if (uHull < .5) {
    float a = alive(vU, vS);
    vec3 base = mix(uSilent, vS.x < .5 ? uColL : uColR, min(1., a * 1.15));
    float d = dot(normalize(vN), uLight);
    float k = .55 * smoothstep(-.21, -.15, d) + .45 * smoothstep(.19, .25, d);
    col = mix(mix(base, uInk, .24), base, k);
    col = mix(col, vec3(1.), .6 * smoothstep(.93, .95, d));
  }
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`;
// Flat dashes: a camera-facing strip lying on the cable, so the signal always reads as a drawing on top of a toy.
const DASH_V = /* glsl */`
${COMMON}
attribute vec3 aC, aT; attribute vec4 aD; attribute vec2 aS; attribute float aE;
varying vec2 vP; varying float vU, vR, vA;
void main(){
  float a = alive(aD.x, aS), r = aD.z * girth(aD.x, aS.x, a);
  vec4 mv = modelViewMatrix * vec4(bend(aC, aD.x, a), 1.);
  vec3 t = normalize(normalMatrix * aT), v = normalize(-mv.xyz), s = cross(t, v);
  float l = length(s); s = l > .05 ? s / l : vec3(0.);
  mv.xyz += s * aE * r * .82 + v * r * 1.08 / max(l, .3);   // stay on the surface where the cable leans away
  vP = vec2(aD.w, aE * aD.z * .82); vU = aD.x; vR = aD.z; vA = a;
  gl_Position = place(mv, aD.x, aS.x);
}`;
const DASH_F = /* glsl */`
uniform float uTime, uGrow, uFat; uniform vec3 uSignal, uInk; varying vec2 vP; varying float vU, vR, vA;
void main(){
  if (vA < .02 || vU > uGrow) discard;
  float weak = 1. - smoothstep(.7, .95, vA), P = .17;
  float x = vP.x / uFat - uTime * .42, n = floor(x / P);
  if (weak > .5 && mod(n, 2.) > .5) discard;                         // recovering: every second dash only
  vec2 q = vec2(x - (n + .5) * P, vP.y);
  float R = vR * mix(.5, .36, weak), h = .042;
  float hh = clamp((q.x + h) / (2. * h), 0., 1.);                    // comet: round nose, slimmer tail
  float d = length(q - vec2(mix(-h, h, hh), 0.)) - R * mix(.45, 1., hh);
  float w = max(fwidth(d), 1e-5), o = vR * .2;
  float al = 1. - smoothstep(o - w, o, d);
  if (al < .01) discard;
  gl_FragColor = vec4(mix(uSignal, uInk, smoothstep(-w, 0., d)), al * smoothstep(0., .02, vU) * smoothstep(1., .985, vU));
  #include <colorspace_fragment>
}`;

const lin = (h) => ({ value: new THREE.Color(h) });
export function makeCables(paths, U, { radial = 14 } = {}) {
  const pos = [], nor = [], dat = [], sid = [], idx = [], rc = [], rt = [], rd = [], rs = [], re = [], ri = [], cables = [];
  const add = (P, u0, u1, r0, side, cordSide, radii) => {
    const n = P.length - 1, b = nor.length / 3, rb = re.length, it = { n, b, rb, branch: u1 < .5 };
    for (let i = 0; i <= n; i++) {
      const u = u0 + (u1 - u0) * i / n, cap = r0 > .03 ? 5 : 3, e = Math.min(1, (u1 > .5 && u0 <= UJ ? n - i : u1 > .5 ? cap : i) / cap), r = (radii ? radii[i] : r0) * Math.sqrt(1 - (1 - e) ** 2);   // rounded free ends
      for (let j = 0; j <= radial; j++) {
        pos.push(0, 0, 0); nor.push(0, 1, 0); dat.push(u, 0, r, 0); sid.push(side, cordSide);
        if (i < n && j < radial) { const q = b + i * (radial + 1) + j; idx.push(q, q + 1, q + radial + 1, q + 1, q + radial + 2, q + radial + 1); }
      }
      for (const e of [-1, 1]) { rc.push(0, 0, 0); rt.push(0, 1, 0); rd.push(u, 0, r, 0); rs.push(side, cordSide); re.push(e); }
      if (i < n) { const q = rb + i * 2; ri.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    cables.push(it); return it;
  };
  const byBranch = { L: [], R: [] }, rest = [];
  for (const [k, s, sg] of [['L', 0, 1], ['R', 1, -1]]) for (const b of paths[k].branches) byBranch[k].push(add(b, 0, UJ + .012, R_BRANCH, s, -sg));
  const nb = nor.length / 3, nrb = re.length;               // everything before this is rewritten while the brain opens
  for (const [k, s, sg] of [['L', 0, 1], ['R', 1, -1]]) {
    const p = paths[k];
    rest.push([add(p.trunk, UJ, 1, R_TRUNK, s, -sg, p.radii), p.trunk], [add(p.thread, p.threadU, 1, R_THREAD, s, sg), p.thread]);
  }
  const geo = (o, i) => { const g = new THREE.BufferGeometry(); for (const [n, a, z] of o) g.setAttribute(n, new THREE.Float32BufferAttribute(a, z)); g.setIndex(i); return g; };
  const tube = geo([['position', pos, 3], ['normal', nor, 3], ['aC', pos, 3], ['aD', dat, 4], ['aS', sid, 2]], idx);
  const strip = geo([['position', rc, 3], ['aC', rc, 3], ['aT', rt, 3], ['aD', rd, 4], ['aS', rs, 2], ['aE', re, 1]], ri);
  const fill = (it, P) => {
    const F = new THREE.CatmullRomCurve3(P).computeFrenetFrames(it.n, false), A = tube.attributes, S = strip.attributes; let arc = 0;
    if (it.branch) for (let i = 1; i <= it.n; i++) arc -= P[i].distanceTo(P[i - 1]);   // branches end at arc 0, so their dashes meet
    for (let i = 0; i <= it.n; i++) {
      const c = P[i], N = F.normals[i], B = F.binormals[i], T = F.tangents[i]; if (i) arc += c.distanceTo(P[i - 1]);
      for (let j = 0; j <= radial; j++) {
        const q = it.b + i * (radial + 1) + j, a = j / radial * Math.PI * 2, x = Math.cos(a), y = Math.sin(a);
        A.aC.setXYZ(q, c.x, c.y, c.z); A.normal.setXYZ(q, N.x * x + B.x * y, N.y * x + B.y * y, N.z * x + B.z * y);
      }
      for (let e = 0; e < 2; e++) { const q = it.rb + i * 2 + e; S.aC.setXYZ(q, c.x, c.y, c.z); S.aT.setXYZ(q, T.x, T.y, T.z); S.aD.setW(q, arc); }
    }
  };
  for (const [it, P] of rest) fill(it, P);
  const cols = { uColL: lin(C.coral), uColR: lin(C.aqua), uInk: lin(C.ink), uSilent: lin(C.silent), uSignal: lin(C.signal) };
  const mat = (hull, w) => new THREE.ShaderMaterial({ vertexShader: TUBE_V, fragmentShader: TUBE_F, uniforms: { ...U, ...cols, uHull: { value: hull }, uW: { value: w } }, side: hull ? THREE.BackSide : THREE.FrontSide, transparent: true, toneMapped: false });
  const g = new THREE.Group();
  const dash = new THREE.ShaderMaterial({ vertexShader: DASH_V, fragmentShader: DASH_F, uniforms: { ...U, ...cols }, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  [[tube, mat(1, .015)], [tube, mat(0, 0)], [strip, dash]].forEach(([a, m], i) => { const o = new THREE.Mesh(a, m); o.frustumCulled = false; o.raycast = () => {}; o.userData.slot = i; g.add(o); });
  const setBranches = (sets) => {
    for (const k of ['L', 'R']) sets[k].forEach((P, i) => fill(byBranch[k][i], P));
    for (const [at, n] of [[tube.attributes.aC, nb * 3], [tube.attributes.normal, nb * 3], [strip.attributes.aC, nrb * 3], [strip.attributes.aT, nrb * 3], [strip.attributes.aD, nrb * 4]]) { at.setUsage(THREE.DynamicDrawUsage); if (at.version) { at.clearUpdateRanges(); at.addUpdateRange(0, n); } at.needsUpdate = true; }
  };
  return { object: g, setBranches };
}

// The lesion: a plum scribble that draws itself around the cable, with a paper-sticker edge.
export function makeKnot(size = .1, seed = 1, uLift = { value: 0 }) {
  let s = seed * 7919; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pts = [];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.05 + rnd() * .8, y = Math.sin(i * 1.27 + rnd()) * .95, r = Math.sqrt(1.12 - y * y) * (.8 + .35 * rnd());
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(size));
  }
  const seg = 420, rad = 8, geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), seg, size * .16, rad);
  const u = { uInk: lin(C.ink), uCol: lin(C.lesion), uEdge: lin(C.cream), uLight: LIGHT, uLift };
  const vs = `uniform float uW, uLift; varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.);
    mv.xyz += vN * uW * clamp(-mv.z / 5., .35, 6.); gl_Position = projectionMatrix * mv; mv.xyz -= normalize(mv.xyz) * (uLift - uW * 7.); vec4 q = projectionMatrix * mv; gl_Position.z = q.z / q.w * gl_Position.w; }`;
  const mk = (w, fs, side, slot) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: `uniform vec3 uInk, uCol, uEdge, uLight; varying vec3 vN; void main(){ ${fs}\n#include <colorspace_fragment>\n}`, uniforms: { ...u, uW: { value: w } }, side, transparent: true, toneMapped: false })); m.frustumCulled = false; m.raycast = () => {}; m.userData.slot = slot; return m; };
  const g = new THREE.Group();
  g.add(mk(.022, 'gl_FragColor = vec4(uEdge, 1.);', THREE.BackSide, 3),
    mk(.005, 'gl_FragColor = vec4(uInk, 1.);', THREE.BackSide, 4),
    mk(0, 'float d = dot(normalize(vN), uLight); vec3 c = mix(uCol, uInk, .55 * (1. - smoothstep(-.1, 0., d))); gl_FragColor = vec4(mix(c, uEdge, .25 * smoothstep(.6, .64, d)), 1.);', THREE.FrontSide, 5));
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(size * .86, 3), g.children[2].material.clone());   // a solid heart, so nothing shows through
  Object.assign(core.material.uniforms, { uLift, uLight: LIGHT, uCol: { value: new THREE.Color(C.lesion).lerp(new THREE.Color(C.ink), .3) } });
  core.raycast = () => {}; core.userData.slot = 5; g.add(core);
  let last = -1;
  return { object: g, set(level) { g.visible = level > .003; core.scale.setScalar(Math.max(.001, ss(.25, .9, level))); const n = Math.floor(level * seg) * rad * 6; if (n !== last) geo.setDrawRange(0, last = n); } };
}

// Little drawn stars that pop where the signal bumps into the knot.
export function makeSparks(n = 5) {
  const sh = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? .38 : 1; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const geo = new THREE.ShapeGeometry(sh), g = new THREE.Group(), items = [];
  const flat = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true });
  const ink = flat(C.ink), sig = flat(C.signal);
  for (let i = 0; i < n; i++) {
    const s = new THREE.Group(), a = new THREE.Mesh(geo, ink), b = new THREE.Mesh(geo, sig);
    a.scale.setScalar(1.5); b.position.z = .1; a.userData.slot = 6; b.userData.slot = 7; s.add(a, b); g.add(s); items.push(s);
  }
  const q = new THREE.Quaternion();
  return { object: g, set(level, time, camera, parentQ, spread) {
    g.visible = level > .02; if (!g.visible) return;
    q.copy(parentQ).invert().multiply(camera.quaternion);
    items.forEach((s, i) => {
      const t = (time * .9 + i / n) % 1, a = -.6 + (i * 2.4) % 4.2, d = spread * (.7 + .6 * t);
      s.position.set(Math.cos(a) * d, Math.sin(a) * d, spread * .6).applyQuaternion(q);
      s.quaternion.copy(q); s.scale.setScalar(Math.max(.0001, level * spread * .24 * Math.sin(Math.PI * t)));
    });
  } };
}
