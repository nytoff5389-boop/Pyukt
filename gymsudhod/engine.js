// GYMsudHOD engine: โครงกระดูก + IK + อุปกรณ์ + สีกล้ามเนื้อที่ทำงาน
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const VQ = window.GYM_V ? '?v=' + window.GYM_V : '', { createMats } = await import('./mats.js' + VQ), { createReactor } = await import('./reactor.js' + VQ), { createShoulder } = await import('./shoulder.js' + VQ), { createContact } = await import('./contact.js' + VQ);
import { createProps } from './props.js?v=1798195750';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), D2R = Math.PI / 180, X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const qa = (a, d) => new T.Quaternion().setFromAxisAngle(a, d * D2R);
const basis = (d, a) => { const z = d.clone().normalize(), x = a.clone().addScaledVector(z, -a.dot(z)); if (x.lengthSq() < 1e-8) x.set(z.y, -z.x, 0.001); x.normalize(); return new T.Matrix4().makeBasis(x, V().crossVectors(z, x), z); };
const align = (d0, a0, d, a) => new T.Quaternion().setFromRotationMatrix(basis(d, a).multiply(basis(d0, a0).transpose()));
const SOFT = .008, DIR = new Set(['u', 'f', 'th', 'el', 'fd', 't', 's', 'kn', 'td']);
const clone = o => JSON.parse(JSON.stringify(o));

// ---- แทรกค่าระหว่างเฟรม ----
const GROUPS = ['aR', 'aL', 'lR', 'lL'];
function normFrames(spec) {
  const F = [], base = { p: [0, .824, 0], pr: 0, py: 0, pl: 0, sp: [0, 0, 0], nk: 0, nr: 0, ns: 0, wm: spec.wm || 0 };
  spec.k.forEach((k, i) => {
    const prev = F[i - 1] || base, o = {};
    for (const q of ['p', 'pr', 'py', 'pl', 'sp', 'nk', 'nr', 'ns', 'wm']) o[q] = k[q] ?? prev[q];
    for (const g of ['a', 'l']) for (const s of ['R', 'L']) o[g + s] = { ...(prev[g + s] || {}), ...(k[g] || {}), ...(k[g + s] || {}) };
    if (k.x) o.x = { ...(prev.x || {}), ...k.x }; else if (prev.x) o.x = prev.x;
    F.push(o);
  });
  return F;
}
const lerpA = (F, get, t, dir) => { // F เฟรม, t 0..n-1
  const n = F.length, i = Math.max(0, Math.min(n - 2, Math.floor(t))), f = t - i, a = get(F[i]), b = get(F[i + 1]); if (a === undefined || b === undefined) return a ?? b;
  if (typeof a === 'number') { if (n < 3) return a + (b - a) * f; const z = get(F[i ? i - 1 : F.loop ? n - 2 : 0]) ?? a, c = get(F[i + 2 < n ? i + 2 : F.loop ? 1 : n - 1]) ?? b; return .5 * (2 * a + (b - z) * f + (2 * z - 5 * a + 4 * b - c) * f * f + (3 * a - z - 3 * b + c) * f * f * f); }
  if (dir) { const A = V(...a).normalize(), B = V(...b).normalize(), w = Math.acos(T.MathUtils.clamp(A.dot(B), -1, 1)); if (w < 1e-3) return A.toArray(); const s = Math.sin(w); if (s < 1e-3) return (f < .5 ? A : B).toArray(); return A.multiplyScalar(Math.sin((1 - f) * w) / s).addScaledVector(B, Math.sin(f * w) / s).toArray(); }
  return a.map((_, k) => lerpA(F, q => get(q)?.[k], t));
};
function sample(F, t) {
  if (F.length === 1) return F[0]; const o = {};
  for (const q of ['p', 'pr', 'py', 'pl', 'sp', 'nk', 'nr', 'ns', 'wm']) o[q] = lerpA(F, k => k[q], t);
  for (const g of GROUPS) { o[g] = {}; for (const q of Object.keys(F[0][g])) o[g][q] = lerpA(F, k => k[g][q], t, DIR.has(q)); }
  if (F[0].x) { o.x = {}; for (const q of Object.keys(F[0].x)) o.x[q] = lerpA(F, k => k.x[q], t); }
  return o;
}

// ---- ทำให้เคลื่อนไหวเรียบ ----
// ทิศที่แทรกแบบ slerp หักมุมที่ทุกเฟรม: เกลี่ยด้วยเกาส์เซียน โดยค่าที่ปลายช่วงไม่เปลี่ยน
const wrapI = (i, M, loop) => loop ? ((i % M) + M) % M : i;
function smoothDirs(F, M) {
  const n = F.length, D = {}; if (n < 3) return D; const S = .38 * M / (n - 1), R = Math.ceil(S * 2.6), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-((i - R) ** 2) / (2 * S * S)));
  for (const g of GROUPS) for (const q of Object.keys(F[0][g])) { if (!DIR.has(q)) continue; const A = []; for (let i = 0; i <= M; i++) A.push(lerpA(F, k => k[g][q], i / M * (n - 1), true)); if (!A[0]) continue;
    const at = i => { if (F.loop) return A[wrapI(i, M, true)]; if (i < 0) { const m = A[Math.min(M, -i)]; return A[0].map((x, c) => 2 * x - m[c]); } if (i > M) { const m = A[Math.max(0, 2 * M - i)]; return A[M].map((x, c) => 2 * x - m[c]); } return A[i]; };
    D[g + q] = A.map((_, i) => { const v = [0, 0, 0]; w.forEach((k, j) => at(i + j - R).forEach((x, c) => { v[c] += k * x; })); const l = Math.hypot(...v); return l < 1e-4 ? A[i] : v.map(x => x / l); }); }
  return D;
}
// แกนพับศอก/เข่า: ตอนแขนขาเกือบเหยียดตรง แกนจะพลิกไปมา จึงหาเส้นที่เรียบที่สุดโดยเชื่อค่าตามมุมงอ
function smoothAxis(A, C, loop, lam) {
  const M = A.length, E = loop ? M : 0, N = M + 2 * E, id = i => loop ? i % M : i, c = new Float64Array(N), d = Array.from({ length: N }, () => [0, 0, 0]);
  for (let i = 0; i < N; i++) { const k = C[id(i)] ** 2 + 4e-4, a = A[id(i)], lo = i ? lam : 0, hi = i < N - 1 ? lam : 0, m = k + lo + hi - (i ? lo * c[i - 1] : 0); c[i] = hi / m; for (let x = 0; x < 3; x++) d[i][x] = (k * a[x] + (i ? lo * d[i - 1][x] : 0)) / m; }
  for (let i = N - 2; i >= 0; i--) for (let x = 0; x < 3; x++) d[i][x] += c[i] * d[i + 1][x];
  return Array.from({ length: M }, (_, i) => { const v = d[i + E], l = Math.hypot(...v); return l < 1e-5 ? A[i] : v.map(x => x / l); });
}
const track = (P, u, loop) => { const M = P.length - 1, f = u * M, i = Math.min(M - 1, Math.floor(f)), t = f - i, g = k => P[loop ? wrapI(k, M, true) : Math.max(0, Math.min(M, k))], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return b.map((x, k) => ((1 - t) ** 3 * a[k] + (3 * t ** 3 - 6 * t * t + 4) * x + (-3 * t ** 3 + 3 * t * t + 3 * t + 1) * c[k] + t ** 3 * d[k]) / 6); };

// ---- โครงกระดูก ----
export function createRig(meta, bones) {
  const P = {}, par = {}, B = {}; for (const [n, p, v] of meta.seg) { P[n] = V(...v); par[n] = p; B[n] = bones[n]; }
  const J = {}; for (const s of ['R', 'L']) { const j = J[s] = {}; for (const [k, v] of Object.entries(meta.J[s])) j[k] = Array.isArray(v) ? V(...v) : typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, V(...b)])) : v; }
  const HAND = {}; for (const s of ['R', 'L']) { const j = J[s], c = V(); for (let k = 2; k <= 5; k++) c.addScaledVector(j.mcp[k], .25); const th = j.mcp[2].clone().sub(j.mcp[5]).normalize(), fd = c.clone().sub(j.W); fd.addScaledVector(th, -fd.dot(th)).normalize(); const n = s === 'R' ? V().crossVectors(th, fd) : V().crossVectors(fd, th); HAND[s] = { th, fd, n, grip: c.addScaledVector(fd, .013).addScaledVector(n, .027) }; }
  const FING = {}; for (const s of ['R', 'L']) FING[s] = wrap(J[s], HAND[s], s === 'R' ? 1 : -1);
  // ท่ากำ: หมุนแต่ละข้อนิ้วให้สัมผัสด้ามพอดี แล้วพับนิ้วโป้งทับอีกฝั่ง (คำนวณครั้งเดียวในกรอบของมือ)
  function wrap(j, H, sx) {
    const O = {}, R = .0225, ax = H.th.clone(), q0 = new T.Quaternion(), rot = d => qa(ax, d), ang = v => Math.atan2(v.dot(H.n), v.dot(H.fd)) / D2R; if (V().copy(H.fd).applyQuaternion(rot(20)).dot(H.n) < 0) ax.negate();
    for (let k = 2; k <= 5; k++) { let P = j.mcp[k].clone(); const pts = [j.mcp[k], j.pip[k], j.dip[k], j.tip[k]]; let last = 0; const s0 = pts[2].clone().sub(pts[0]), la = Math.atan2(s0.dot(H.th), s0.dot(H.fd)) / D2R; let qL = qa(H.n, la * .85); if (Math.abs(s0.clone().applyQuaternion(qL).dot(H.th)) > Math.abs(s0.dot(H.th))) qL = qa(H.n, -la * .85); ['p', 'm', 'd'].forEach((c, i) => { const seg = pts[i + 1].clone().sub(pts[i]).applyQuaternion(qL), rest = ang(seg), to = H.grip.clone().sub(P), d = Math.hypot(to.dot(H.n), to.dot(H.fd)); let th = ang(to); while (th < last - 60) th += 360; th -= Math.asin(Math.min(.985, R / d)) / D2R; const fl = Math.max(4, Math.min(th - rest, last + 105)); last = th; const r = rot(fl), q = r.clone().multiply(qL); O[`f${k}${c}`] = { grip: q, open: rot([-14, -22, -28][i]), rot }; P = P.clone().add(seg.applyQuaternion(r)); }); }
    const a0 = j.mcp[1].clone().sub(j.TP), b0 = j.tip[1].clone().sub(j.mcp[1]), goal = H.grip.clone().addScaledVector(H.th, .016).addScaledVector(H.fd, .027).addScaledVector(H.n, .021), r = ik(j.TP, goal, a0.length(), b0.length(), H.n.clone().addScaledVector(H.th, .9).addScaledVector(H.fd, -.2)), f = (x, y) => new T.Quaternion().setFromUnitVectors(x.clone().normalize(), y.clone().normalize());
    O.thumb = { grip: f(a0, r.u), open: q0 }; const q1 = O.thumb.grip; O.thumbd = { grip: f(b0.clone().applyQuaternion(q1), r.f).multiply(q1), open: q0 }; return O;
  }
  // มือยันพื้น: ฝ่ามือ โคนนิ้ว และปลายนิ้วแตะระนาบเดียวกัน (วัดจากผิวจริงของโมเดล) ; surf = ผิวแนวนอนในฉากที่มือวางได้
  const FL = { tilt: 11, roll: 1.3, up: -.0125, f: [[-27, -42, -56], [-24, -43, -57], [-22, -43, -57], [-19, -34, -45]], t: [26, 18], q: {} }, st = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }; let surf = [];
  function setFlat(o) { Object.assign(FL, o); for (const s of ['R', 'L']) { const H = HAND[s], sg = s === 'R' ? 1 : -1, N = FING[s]; FL.q[s] = qa(H.fd, FL.roll * sg).multiply(N.f3p.rot(FL.tilt)); for (let k = 2; k <= 5; k++) ['p', 'm', 'd'].forEach((c, i) => { N[`f${k}${c}`].flat = N.f3p.rot(FL.f[k - 2][i]); }); N.thumb.flat = qa(H.fd, FL.t[0] * sg); N.thumbd.flat = qa(H.fd, FL.t[1] * sg); } } setFlat({});
  function flat(a, sg) { if (!a.h || !a.fd || !a.th || !surf.length || (a.g ?? 1) > .3) return null; const [x, y, z] = a.fd, [p, q, r] = a.th, n = [y * r - z * q, z * p - x * r, x * q - y * p], pd = -n[1] / (Math.hypot(...n) || 1); if (pd < .93) return null; let top = -1; for (const f of surf) { const t = f(a.h[0] * sg, a.h[2]); if ((f === surf[0] || t <= a.h[1] + .03) && t > top) top = t; } const w = (1 - st(.12, .3, a.g ?? 1)) * st(.93, .985, pd) * (1 - st(.03, .13, a.h[1] - top)); return top < 0 || w < .002 ? null : { w, y: top }; }
  const Q = {}, W = {}, warn = [];
  const joint = n => { const p = par[n]; return P[n].clone().sub(P[p]).applyQuaternion(Q[p]).add(W[p]); };
  const put = (n, q) => { W[n] = par[n] ? joint(n) : W[n]; Q[n] = q; };
  function ik(from, to, l1, l2, pole) { // คืนทิศท่อนบน/ล่าง
    const d = to.clone().sub(from); let L = d.length(); const mx = (l1 + l2) * .9995, over = Math.max(0, L - mx); const sf = SOFT * (l1 + l2); if (L > mx - sf) L = mx - sf * Math.exp(-(L - mx + sf) / sf); L = Math.min(mx, Math.max(Math.abs(l1 - l2) + .01, L)); d.normalize(); // ผ่อนเข้าหาแขนตรง ศอก/เข่าไม่ดีด
    const p = pole.clone().addScaledVector(d, -pole.dot(d)); if (p.lengthSq() < 1e-6) p.set(.01, 0, 1); p.normalize(); const c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), s = Math.sqrt(Math.max(0, 1 - c * c));
    const u = d.clone().multiplyScalar(c).addScaledVector(p, s); return { u, f: d.multiplyScalar(L).addScaledVector(u, -l1).normalize(), over };
  }
  const HX = {}; let AX = null, WM = 0; // องศาข้อมือสูงสุดที่ท่านี้ยอม (0 = ค่าปกติ)
  function solve(o, opt = {}) {
    WM = o.wm || 0; AX = o.ax || null;    warn.length = 0; const sg = { R: -1, L: 1 }, S = (s, a) => V(a[0] * sg[s], a[1], a[2]);
    W.pelvis = V(...o.p); Q.pelvis = qa(Y, o.py).multiply(qa(X, o.pr)).multiply(qa(Z, o.pl));
    const [fl, si, ro] = o.sp, part = w => qa(Y, ro * w).multiply(qa(X, fl * w)).multiply(qa(Z, si * w));
    put('lum', Q.pelvis.clone().multiply(part(.35))); put('tho', Q.lum.clone().multiply(part(.35))); put('chest', Q.tho.clone().multiply(part(.3)));
    const nk = w => qa(Z, o.ns * w).multiply(qa(Y, o.nr * w)).multiply(qa(X, o.nk * w)); put('neck', Q.chest.clone().multiply(nk(.5))); put('head', Q.neck.clone().multiply(nk(.5)));
    const down = V(0, -1, 0).applyQuaternion(Q.chest), side = X.clone().applyQuaternion(Q.chest);
    for (const s of ['R', 'L']) { arm(s, o['a' + s], S, sg[s], down, side, opt); leg(s, o['l' + s], S, sg[s], o); }
    return { W, Q, warn, HX };
  }
  function arm(s, a, S, sg, down, side, opt) {
    const j = J[s], H = HAND[s], sh = [...(a.sh || [0, 0])], u0 = j.E.clone().sub(j.S), f0 = j.W.clone().sub(j.E), l1 = u0.length(), l2 = f0.length(); u0.normalize(); f0.normalize();
    const tx = j.uBot.clone().sub(j.rTop).normalize(), CQ = Q.chest; let u, f, k, over = 0;
    const pv = a.push && V(...a.push), pushed = pv && pv.lengthSq() > 1e-7; let target = a.h ? S(s, a.h) : null; const pl = flat(a, sg); if (pl) target.y -= (Math.min(.03, target.y - pl.y) - FL.up) * pl.w; if (target && pushed) target.add(pv); const th = a.th ? S(s, a.th).normalize() : null, hx = AX && AX['a' + s] && V(...AX['a' + s]), pole = S(s, a.el || [.4, -.6, -.6]);
    const shoulder = dir => { const e = Math.acos(T.MathUtils.clamp(dir.dot(down), -1, 1)) / D2R, lat = V().copy(dir).applyQuaternion(CQ.clone().invert());
      const el = Math.max(0, e - 25) * .16 + sh[0], pro = Math.max(-.6, lat.z) * 12 * Math.min(1, e / 60) + sh[1], up = Math.max(0, e - 30) * .33;
      put('clav' + s, CQ.clone().multiply(qa(Y, -sg * pro)).multiply(qa(Z, sg * el))); put('scap' + s, CQ.clone().multiply(qa(Y, -sg * pro * .8)).multiply(qa(Z, sg * (el * .2 + up)))); };
    if (!target) { u = a.u ? S(s, a.u).normalize() : down.clone(); f = a.f ? S(s, a.f).normalize() : u.clone(); if (a.fr) { u.applyQuaternion(CQ); f.applyQuaternion(CQ); } }
    const place = (u, f) => { // หมุนทุกท่อน
      shoulder(u); let ax = V().crossVectors(f, u); const cf = ax.length(); if (hx) ax = hx.clone(); else if (cf < .08) { const p = pole.clone(); if (!target && !a.el) p.set(-sg * 0, 0, -1).applyQuaternion(CQ); const q = V().crossVectors(u, p); ax = ax.length() > .02 ? ax.normalize().lerp(q.normalize(), .5) : q; }
      HX['a' + s] = [ax.clone().normalize().toArray(), cf]; const hu = align(u0, X, u, ax); put('hum' + s, hu); const fo = align(f0, X, f, ax); put('fore' + s, fo);
      const t = th ? th.clone() : H.th.clone().applyQuaternion(fo).applyQuaternion(qa(f, 0)); k = a.fd ? S(s, a.fd) : f.clone(); if (a.wx) { const n = V().crossVectors(t, k).multiplyScalar(-sg * -1).normalize(); k.applyAxisAngle(t, a.wx * D2R * sg); }
      const hq = a.fd ? align(H.fd, H.th, k, t) : (() => { const kk = k.clone().addScaledVector(t, -k.dot(t)); return kk.lengthSq() < .02 ? align(H.th, H.fd, t, X) : align(H.th, H.fd, t, kk); })(); if (pl) hq.multiply(new T.Quaternion().slerp(FL.q[s], pl.w));
      const rel = fo.clone().invert().multiply(hq), d = rel.x * tx.x + rel.y * tx.y + rel.z * tx.z; let tw = 2 * Math.atan2(d, rel.w) / D2R; tw = ((tw * sg - 80 + 900) % 360 - 180) + 80; tw *= sg; // 0 = หงายมือ, 180 = คว่ำมือ
      arm.tw = tw * sg; const R = w => fo.clone().multiply(qa(tx, tw * w)); put('twa' + s, R(1 / 3)); put('twb' + s, R(2 / 3)); put('rad' + s, R(1)); { const nt = R(1), an = nt.angleTo(hq) / D2R, lim = WM || (a.fd ? 180 : Math.max(36, an - 13)); if (an > lim) hq.copy(nt.slerp(hq, lim / an)); } // ด้ามพาดเฉียงในอุ้งมือได้เล็กน้อย ข้อมือจึงไม่งอเกิน
      put('hand' + s, hq);
      return H.grip.clone().sub(P['hand' + s]).applyQuaternion(hq).add(W['hand' + s]); };
    let pole1 = pole; const fk = !target; let g1 = null; if (fk && pushed) { // แขนที่กำหนดด้วยทิศ: หมุนทั้งแขนรอบไหล่ไปหาจุดที่ถูกดัน (ต่อเนื่องที่แรงดันศูนย์) แล้วค่อยงอศอกส่วนที่เหลือถ้าศอกงออยู่แล้ว
      let g = place(u, f); const to = g.clone().add(pv), sw = new T.Quaternion(), ca = V(), cb = V(); for (let i = 0; i < 3; i++) { ca.copy(g).sub(W['hum' + s]).normalize(); cb.copy(to).sub(W['hum' + s]).normalize(); sw.setFromUnitVectors(ca, cb); u.applyQuaternion(sw); f.applyQuaternion(sw); g = place(u, f); }
      const cf = V().crossVectors(u, f).length(), w = u.dot(f) < 0 ? 1 : st(.42, .7, cf); if (w > 0) { const d = u.clone().multiplyScalar(l1).addScaledVector(f, l2); target = g.clone().lerp(to, w); g1 = joint('hum' + s).add(d).add(target).sub(g); pole1 = u.clone().addScaledVector(d, -u.dot(d) / d.lengthSq()); } }
    let used = 0; if (target) for (let rr = 0; rr < 4; rr++) { u = target.clone().sub(joint('clav' + s)).normalize(); shoulder(u); let goal = g1 ? g1.clone() : target.clone(), g = null; for (let i = 0; i < 22; i++) { const from = joint('hum' + s), r = ik(from, goal, l1, l2 + (i || fk ? 0 : .08), hx && !fk ? V().crossVectors(hx, goal.clone().sub(from).normalize()) : pole1); u = r.u; f = r.f; over = r.over; g = place(u, f); const e = target.clone().sub(g); const ng = target.clone().sub(g).add(from).addScaledVector(u, l1).addScaledVector(f, l2); if (i || g1) goal.lerp(ng, i < 4 ? .85 : .55); else goal = ng; if (e.length() < .0008) break; }
      const er = target.distanceTo(g); const ex = Math.max(0, er - .002); if (pl && rr < 3 && ex > .0002) { const q = u.clone().applyQuaternion(CQ.clone().invert()), d = Math.min(10 - used, ex * ex / (ex + .004) * pl.w ** 8 / .0026); used += d; sh[0] += d * Math.max(0, q.y); sh[1] += d * Math.max(0, q.z); continue; } // มือยันพื้นแล้วแขนสั้นไป: ให้สะบักเลื่อนตามเหมือนคนจริง
      if (er > .012) warn.push(`arm${s}: มือไปไม่ถึงเป้า ${(er * 100).toFixed(1)} cm`); break; }
    else if (!pushed) place(u, f);
    const wr = Q['fore' + s].clone().multiply(qa(tx, arm.tw * sg)).invert().multiply(Q['hand' + s]), wa = 2 * Math.acos(Math.min(1, Math.abs(wr.w))) / D2R; if (wa > (a.fd ? 95 : 50)) warn.push(`arm${s}: ข้อมือบิด ${wa.toFixed(0)}°`);
    if (arm.tw < -25 || arm.tw > 190) warn.push(`arm${s}: ปลายแขนหมุนเกิน ${arm.tw.toFixed(0)}°`);
    const g = a.g ?? 1, HQ = Q['hand' + s], N = FING[s], I = new T.Quaternion(); // g: 1 กำรอบด้าม, 0 แบ
    for (const n in N) put(n + s, HQ.clone().multiply(I.clone().slerpQuaternions(N[n].open, N[n].grip, a.fg ? Math.min(g, a.fg[n] ?? 1) : g).slerp(N[n].flat, pl ? pl.w : 0)));
  }
  function leg(s, l, S, sg, o) {
    const j = J[s], t0 = j.K.clone().sub(j.H), s0 = j.A.clone().sub(j.K), l1 = t0.length(), l2 = s0.length(); t0.normalize(); s0.normalize(); const H = joint('femur' + s), hx = AX && AX['l' + s] && V(...AX['l' + s]); let t, k, FQ, ax;
    const to = l.to ?? 8, yaw = qa(Y, o.py + sg * to); FQ = yaw.clone().multiply(qa(X, -(l.fp ?? 0)));
    if (l.b || l.h) { const an = l.b ? S(s, l.b).add(j.A.clone().sub(cBall(j)).applyQuaternion(FQ)) : S(s, l.h).add(V(0, j.A.y - j.soleY, 0).applyQuaternion(FQ)); if (l.fr) an.applyQuaternion(Q.pelvis).add(W.pelvis);
      const pole = hx ? V().crossVectors(an.clone().sub(H).normalize(), hx) : l.kn ? S(s, l.kn) : V(0, 0, 1).applyQuaternion(yaw).addScaledVector(Y, .15), r = ik(H, an, l1, l2, pole); t = r.u; k = r.f; ax = V().crossVectors(pole, an.clone().sub(H)); if (r.over > .012) warn.push(`leg${s}: เท้าไปไม่ถึง ${(r.over * 100).toFixed(1)} cm`); }
    else { t = l.t ? S(s, l.t).normalize() : V(0, -1, 0).applyQuaternion(Q.pelvis); k = l.s ? S(s, l.s).normalize() : t.clone(); if (l.fr) { t.applyQuaternion(Q.pelvis); k.applyQuaternion(Q.pelvis); }
      ax = V().crossVectors(t, k); if (ax.length() < .1) { const kp = l.kn ? S(s, l.kn) : V(0, 0, 1).applyQuaternion(Q.pelvis); ax = V().crossVectors(kp, t); } }
    if (hx) ax = hx; else { const c = V().crossVectors(t, k).length(), px = X.clone().applyQuaternion(Q.pelvis); if (c < .22 && ax.dot(px) < 0) ax.negate(); } HX['l' + s] = [ax.clone().normalize().toArray(), V().crossVectors(t, k).length()]; put('femur' + s, align(t0, X, t, ax)); const SQ = align(s0, X, k, ax); put('shank' + s, SQ);
    const free = !(l.b || l.h) && !l.td; if (free) FQ = SQ.clone().multiply(qa(X, -(l.fp ?? 0))); else if (l.td) { FQ = align(V(0, 0, 1), X, S(s, l.td), ax); }
    put('foot' + s, FQ); const rel = SQ.clone().invert().multiply(FQ), an = 2 * Math.acos(Math.min(1, Math.abs(rel.w))) / D2R; if (an > 62) warn.push(`leg${s}: ข้อเท้างอ ${an.toFixed(0)}°`);
    put('toes' + s, l.b && (l.fp ?? 0) < 0 ? yaw.clone() : FQ.clone());
    const kf = Math.acos(T.MathUtils.clamp(t.dot(k), -1, 1)) / D2R; if (kf > 152) warn.push(`leg${s}: เข่างอ ${kf.toFixed(0)}°`);
  }
  const cBall = j => { const c = V(); for (let k = 1; k <= 5; k++) c.addScaledVector(j.mt[k], .2); c.y = 0; return c; };
  // ข้อช่วย: swing = ทิศแขนขาล้วนไม่รวมการบิด (อ้างอิงผ่านทิศ m ที่อยู่กลางช่วงการเคลื่อนไหว จุดเอกฐานจึงไปอยู่ทิศที่แขนไปไม่ถึง), half = ครึ่งมุม, twist = บิดเป็นขั้น
  const HF = Object.keys(bones).filter(n => /^(half|swing|twist)/.test(n)).map(n => { const s = n.slice(-1), k = n.replace(/^(half|swing|twist\d)/, ''), j = J[s], [a, b] = { hum: [j.S, j.E], fore: [j.E, j.W], femur: [j.H, j.K], shank: [j.K, j.A] }[k.slice(0, -1)], d = b.clone().sub(a).normalize(), m = k.startsWith('hum') ? V(s === 'R' ? -.55 : .55, -.05, .85).normalize() : null; return { h: bones[n], b: bones[k], d, m, sg: s === 'R' ? -1 : 1, r: m && new T.Quaternion().setFromUnitVectors(d, m), t: n[0] === 'h' ? 0 : n[0] === 's' ? 1 : 2, w: +(n.match(/^twist(\d)/)?.[1] || 0) / 3 }; }), qs = new T.Quaternion(), qt = new T.Quaternion(), vd = V(), pw = (q, w) => { const l = Math.hypot(q.x, q.y, q.z), a = Math.atan2(l, q.w) * w, k = l > 1e-9 ? Math.sin(a) / l : 0; return q.set(q.x * k, q.y * k, q.z * k, Math.cos(a)); };
  const write = () => { for (const [n, p] of meta.seg) { const b = B[n]; if (p) b.quaternion.copy(Q[p]).invert().multiply(Q[n]); else { b.position.copy(W[n]); b.quaternion.copy(Q[n]); } } for (const x of HF) { vd.copy(x.d).applyQuaternion(x.b.quaternion); if (x.m) qs.setFromUnitVectors(x.m, vd).multiply(x.r); else qs.setFromUnitVectors(x.d, vd); if (x.t === 0) pw(qs, .5); else if (x.t === 2) { qt.copy(qs).invert().multiply(x.b.quaternion); let a = 2 * Math.atan2(qt.x * x.d.x + qt.y * x.d.y + qt.z * x.d.z, qt.w) * x.sg / D2R; a = ((a + 220) % 360 + 360) % 360 - 220; /* ตัดรอบที่ +140° ซึ่งไม่มีท่าไหนผ่าน แขนจึงไม่พลิกกลางท่า */ qs.multiply(qa(x.d, a * x.sg * x.w)); } x.h.quaternion.copy(qs); } };
  const at = (n, p) => p.clone().sub(P[n]).applyQuaternion(Q[n]).add(W[n]);
  const anchor = n => { const s = n.slice(-1); // จุดยึดอุปกรณ์
    if (/^hand[RL]$/.test(n)) { const H = HAND[s], q = Q['hand' + s]; return { p: at('hand' + s, H.grip), x: H.th.clone().applyQuaternion(q), y: H.n.clone().applyQuaternion(q), z: H.fd.clone().applyQuaternion(q) }; }
    if (/^ankle[RL]$/.test(n)) return { p: at('shank' + s, J[s].A.clone().add(V(0, .05, 0))), q: Q['shank' + s] }; if (/^foot[RL]$/.test(n)) return { p: at('foot' + s, cBall(J[s])), q: Q['foot' + s] }; if (/^heel[RL]$/.test(n)) return { p: at('foot' + s, J[s].A.clone().setY(0)), q: Q['foot' + s] };
    if (/^knee[RL]$/.test(n)) return { p: at('shank' + s, J[s].K), q: Q['shank' + s] }; if (/^elbow[RL]$/.test(n)) return { p: at('fore' + s, J[s].E), q: Q['fore' + s] };
    if (n === 'traps') return { p: at('chest', V(0, 1.388, -.105)), q: Q.chest }; if (n === 'rearDelt') return { p: at('chest', V(0, 1.345, -.12)), q: Q.chest }; if (n === 'front') return { p: at('chest', V(0, 1.34, .085)), q: Q.chest };
    if (n === 'hips') return { p: at('pelvis', V(0, .80, .125)), q: Q.pelvis }; return { p: at(n, P[n]), q: Q[n] }; };
  return { solve, write, anchor, at, P, J, W, Q, FING, FL, setFlat, setSurf: f => { surf = f; } };
}

// ---- เวที ----
export async function createStage(el, { base = './', pixelRatio = Math.min(2, devicePixelRatio), onProgress, bg = null } = {}) {
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!window.__shot }); R.setPixelRatio(pixelRatio); R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; el.appendChild(R.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .05, 40), ctl = new OrbitControls(cam, R.domElement); ctl.enableDamping = true; ctl.dampingFactor = .1; ctl.minDistance = 1; ctl.maxDistance = 7; ctl.maxPolarAngle = Math.PI * .56;
  // แสงสตูดิโอ: softbox ซ้ายบน + แถบไฟหลัง + ห้องมืด อบเป็น environment map ครั้งเดียว
  { const S = new T.Scene(), lit = (w, h, k, p, c = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, .9, 0); S.add(m); };
    const wall = k => new T.MeshBasicMaterial({ color: new T.Color(k, k, k * 1.08), side: T.BackSide }), room = new T.Mesh(new T.BoxGeometry(10, 5, 10), [wall(.05), wall(.035), wall(.09), wall(.03), wall(.05), wall(.04)]); room.position.y = 2; S.add(room);
    lit(2.6, 1.7, 13, [-2.8, 3.4, 2.4], 0xfff6ea); lit(5, .28, 10, [0, 3, -4], 0xdfeaff); lit(.3, 2.6, 6, [3.9, 1.8, -2.2], 0xdfeaff); lit(1.4, 1.8, 1.1, [4.2, 1.6, 2.4]);
    const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(S, .025).texture; pm.dispose(); S.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => m?.dispose()); }); }
  scene.add(new T.HemisphereLight(0xffffff, 0x1c1c20, .18)); const key = new T.DirectionalLight(0xfff4e8, 2.1), KP = V(-1.7, 3.5, 2.1); key.position.copy(KP); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 2.2, bottom: -1.6, near: .5, far: 8 }); key.shadow.bias = -.0006; key.shadow.normalBias = .008; scene.add(key);
  const fill = new T.DirectionalLight(0xffffff, .35); fill.position.set(2.4, 1.4, 1.4); const rim = new T.DirectionalLight(0xcfe2ff, 1.1); rim.position.set(.6, 2.4, -3); scene.add(fill, rim);
  const MT = createMats(T); // พื้นยางยิม: เม็ดยาง EPDM จางหายที่ขอบ + เงาสัมผัส (อุปกรณ์จากกล้องใต้พื้น, เท้าจากตำแหน่งกระดูก)
  const CS = 2.4, rt = () => new T.WebGLRenderTarget(320, 320, { depthBuffer: true }), cA = rt(), cB = rt(), cCam = new T.OrthographicCamera(-CS, CS, CS, -CS, 0, .2), cU = { uC: { value: cA.texture }, uF: { value: Array.from({ length: 12 }, () => new T.Vector4(0, 9, 0, .05)) } };
  cCam.position.set(0, -.03, 0); cCam.up.set(0, 0, 1); cCam.lookAt(0, 1, 0); cCam.updateMatrixWorld();
  const cMat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying float h; void main(){ vec4 w = modelMatrix * vec4(position, 1.); h = w.y; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying float h; void main(){ gl_FragColor = vec4(vec3(clamp(1. - h / .15, 0., 1.)), 1.); }' });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qS = new T.Scene(), qC = new T.Camera(); quad.frustumCulled = false; qS.add(quad); const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const blur = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, d: { value: new T.Vector2() } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 u; void main(){ float s = 0., w = 0.; for (int i = -4; i <= 4; i++) { float k = exp(-float(i * i) / 7.); s += texture2D(t, u + d * float(i)).r * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.); }' });
  const full = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(qS, qC); };
  const fm = new T.MeshStandardMaterial({ color: 0x26272a, roughness: .9, transparent: true }); fm.envMapIntensity = .32; fm.userData.unit = 1;
  fm.userData.glsl = `float d = length(q.xy), g1 = nf(q * 150.), g2 = nf(q * 420. + 5.), sp = nf(q * 190. + 40.), lo = nf(q * 2.2); c *= .7 + .35 * g1 + .25 * lo; c = mix(c, vec3(.2, .21, .235), smoothstep(.72, .8, sp) * .9); rg = .74 + .16 * g1 + .1 * lo; H = g1 * 5e-4 + g2 * 2.5e-4; { vec2 e = abs(fract(q.xy + .5) - .5); float s = min(e.x, e.y), fw = max(fwidth(s), .0005), sm = 1. - smoothstep(.0015, .0015 + fw * 1.5, s); c *= 1. - .75 * sm; H -= sm * 1e-3; }
    vec2 w = vec2(q.x, -q.y); vec2 uvc = w / ${(CS * 2).toFixed(2)} + .5; float o = 0.; if (max(abs(w.x), abs(w.y)) < ${CS.toFixed(2)}) o = texture2D(uC, uvc).r;
    for (int i = 0; i < 6; i++) { vec4 a = uF[i * 2], b = uF[i * 2 + 1]; vec2 ab = b.xz - a.xz, ap = w - a.xz; float t = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-6), 0., 1.), y = max(0., mix(a.y, b.y, t)), r = mix(a.w, b.w, t), e = max(0., length(ap - ab * t) - r * .55); float f = exp(-e * e / (.0011 + y * y * .8)) * exp(-y * 14.); o = 1. - (1. - o) * (1. - f * .85); }
    AO = 1. - .86 * clamp(o, 0., 1.); c *= AO; diffuseColor.a = 1. - smoothstep(1.7, 3.7, d);`;
  MT.wrap(fm, 'floor', sh => { Object.assign(sh.uniforms, cU); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uC; uniform vec4 uF[12]; float AO = 1.;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= AO; reflectedLight.indirectSpecular *= AO; reflectedLight.directSpecular *= AO;'); });
  const floor = new T.Mesh(new T.CircleGeometry(3.7, 64), fm); floor.rotation.x = -Math.PI / 2; floor.position.y = -.002; floor.receiveShadow = true; scene.add(floor);
  function contact() { // เงาเข้มใต้ฐาน: วาดเฉพาะชิ้นที่อยู่ใกล้พื้น (กล้องสูง 17 ซม. ตัดชิ้นอื่นทิ้งเอง)
    for (const [i, s] of [[0, 'R'], [1, 'L']]) { const h = rig.anchor('heel' + s).p, b = rig.anchor('foot' + s).p, a = rig.anchor('hand' + s).p; cU.uF.value[i * 4].set(h.x, h.y, h.z, .035); cU.uF.value[i * 4 + 1].set(b.x, b.y, b.z, .048); const e = rig.anchor('elbow' + s).p; cU.uF.value[i * 4 + 2].set(a.x, a.y - .02, a.z, .04); cU.uF.value[i * 4 + 3].set(e.x, e.y - .03, e.z, .035); const w = rig.W['hand' + s], z = rig.anchor('hand' + s).z; cU.uF.value[8 + i * 2].set(w.x, w.y - .045, w.z, .04); cU.uF.value[9 + i * 2].set(a.x + z.x * .06, a.y + z.y * .06 - .012, a.z + z.z * .06, .045); }
    const au = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; g.scene.visible = floor.visible = false; scene.overrideMaterial = cMat; const cc = R.getClearColor(new T.Color()), ca = R.getClearAlpha(); R.setClearColor(0, 1); R.setRenderTarget(cA); R.clear(); R.render(scene, cCam); scene.overrideMaterial = null; g.scene.visible = floor.visible = true; R.setClearColor(cc, ca);
    for (const k of [1, 2.2]) { blur.uniforms.t.value = cA.texture; blur.uniforms.d.value.set(k / 320, 0); full(blur, cB); blur.uniforms.t.value = cB.texture; blur.uniforms.d.value.set(0, k / 320); full(blur, cA); } R.setRenderTarget(null); R.shadowMap.autoUpdate = au; }
  const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder); const v = window.GYM_V ? '?v=' + window.GYM_V : '';
  const [g, gh, meta] = await Promise.all([ld.loadAsync(base + 'body.glb' + v, e => onProgress && onProgress(e.total ? e.loaded / e.total : Math.min(1, e.loaded / 2.8e6))), ld.loadAsync(base + 'head.glb' + v), fetch(base + 'body.json' + v).then(r => r.json())]);
  const bones = {}, sk = {}; g.scene.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) sk[o.name] = o; o.frustumCulled = false; });
  const N = meta.names.length, act = new Float32Array(N), aT = new T.DataTexture(new Float32Array(N * 4), N, 1, T.RGBAFormat, T.FloatType); aT.needsUpdate = true;
  // ทิศเส้นใยของแต่ละมัด: แกนยาวสุดของมัด (คำนวณจากจุดผิวในท่ายืนตรง ครั้งเดียวตอนโหลด)
  const dT = new T.DataTexture(new Float32Array(N * 4), N, 1, T.RGBAFormat, T.FloatType); { const p = sk.muscles.geometry.attributes.position, md = sk.muscles.geometry.attributes._mid, S = Array.from({ length: N }, () => new Float64Array(10)); for (let i = 0; i < p.count; i++) { const s = S[md.getX(i)], x = p.getX(i), y = p.getY(i), z = p.getZ(i); s[0]++; s[1] += x; s[2] += y; s[3] += z; s[4] += x * x; s[5] += y * y; s[6] += z * z; s[7] += x * y; s[8] += x * z; s[9] += y * z; }
    S.forEach((s, i) => { const n = s[0] || 1, [mx, my, mz] = [s[1] / n, s[2] / n, s[3] / n], xx = s[4] / n - mx * mx, yy = s[5] / n - my * my, zz = s[6] / n - mz * mz, xy = s[7] / n - mx * my, xz = s[8] / n - mx * mz, yz = s[9] / n - my * mz; let v = [.3, 1, .2]; for (let k = 0; k < 40; k++) { const w = [xx * v[0] + xy * v[1] + xz * v[2], xy * v[0] + yy * v[1] + yz * v[2], xz * v[0] + yz * v[1] + zz * v[2]], l = Math.hypot(...w) || 1; v = w.map(q => q / l); } dT.image.data.set([...v, 0], i * 4); }); dT.needsUpdate = true; }
  const unit = m => m.skeleton.boneInverses[0].elements[0], mm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5, metalness: 0 }); mm.envMapIntensity = .8; mm.userData.unit = unit(sk.muscles);
  mm.userData.glsl = `vec3 ax = normalize(vAx), f = q - ax * dot(q, ax) * .965; float s1 = nf(f * 620.), s2 = nf(f * 1500. + 9.), lo = nf(q * 38.), fib = s1 * .65 + s2 * .35;
    float on = smoothstep(.03, .4, vA), hot = smoothstep(.25, .85, vA); vec3 cG = mix(vec3(.17, .145, .14), vec3(.33, .30, .285), fib) * (.85 + .3 * lo), cR = mix(vec3(.30, .035, .03), mix(vec3(.46, .006, .006), vec3(.80, .014, .012), fib), hot); c = mix(cG, cR, on);
    rg = mix(.42, .36, on) + .2 * (1. - fib) + .1 * lo; H = fib * 3.2e-4 + lo * 2e-4;`;
  MT.wrap(mm, 'muscle', sh => { sh.uniforms.uA = { value: aT }; sh.uniforms.uD = { value: dT }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float _mid; uniform sampler2D uA, uD; varying float vA; varying vec3 vAx;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvA = texelFetch(uA, ivec2(int(_mid + .5), 0), 0).r; vAx = texelFetch(uD, ivec2(int(_mid + .5), 0), 0).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA; varying vec3 vAx;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.10,.0,.0) * vA * vA;'); if (sk.skin) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n{ float w = .04 + .96 * smoothstep(.05, .6, normal.z); gl_FragColor = vec4(normal.xy, smoothstep(.05, .5, vA), 1.) * w; }'); });
  const bm = new T.MeshStandardMaterial({ color: 0xd3c4a2, roughness: .6 }); bm.envMapIntensity = .75; bm.userData.unit = unit(sk.bones); sk.muscles.material = mm; sk.bones.material = MT.wrap(bm, 'bone'); for (const m of Object.values(sk)) { m.castShadow = true; m.receiveShadow = true; } scene.add(g.scene);
  // ผิวหนัง: วาดกล้ามเนื้อแยกลงภาพก่อน แล้วให้ผิวนูนตามลอนกล้ามเนื้อจากภาพนั้น สีและแสงเงาเป็นของผิวเอง จึงไม่มีกล้ามเนื้อโผล่ทะลุ และไม่เห็นกระดูก
  const mRT = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 2 }), mA = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }), mB = mA.clone(), sU = { uM: { value: mB.texture }, uS: { value: new T.Vector2(1, 1) }, uI: { value: new T.Matrix4() }, uC: { value: new T.Vector3() }, uN: { value: new T.Vector3(0, 0, 1) } }, RCR = .039, RCY = 1.272;
  if (sk.skin) { const P0 = meta.seg.find(x => x[0] === 'pelvis')[2], hy = meta.J.R.H[1], hd = meta.seg.find(x => x[0] === 'head')[2]; sU.uI.value.makeTranslation(...P0).multiply(sk.skin.skeleton.boneInverses[0]);
    // เตาปฏิกรณ์: วางบนระนาบที่พอดีกับผิวหน้าอกรอบวง แล้วเจาะผิวใต้ตัวเรือน
    { const pa = sk.skin.geometry.attributes.position, p = V(), pts = []; for (let i = 0; i < pa.count; i++) { p.fromBufferAttribute(pa, i).applyMatrix4(sU.uI.value); if (p.z > .02 && Math.hypot(p.x, p.y - RCY) < RCR * 1.25) pts.push([p.y - RCY, p.z]); }
      const n = pts.length, my = pts.reduce((a, q) => a + q[0], 0) / n, mz = pts.reduce((a, q) => a + q[1], 0) / n, k = pts.reduce((a, q) => a + (q[0] - my) * (q[1] - mz), 0) / pts.reduce((a, q) => a + (q[0] - my) ** 2, 0), top = Math.max(...pts.map(q => q[1] - mz - k * (q[0] - my))), nz = V(0, -k, 1).normalize(), C = V(0, RCY, mz - k * my + top * .7);
      const rc = sk.reactor = createReactor(T, RCR); rc.quaternion.setFromUnitVectors(V(0, 0, 1), nz); rc.position.copy(C).sub(V(...meta.seg.find(x => x[0] === 'chest')[2])); bones.chest.add(rc); sU.uC.value.copy(C); sU.uN.value.copy(nz); }
    for (const k of ['muscles', 'bones']) { sk[k].castShadow = sk[k].receiveShadow = false; } sk.bones.visible = false;
    const sm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5 }); sm.envMapIntensity = .7; sm.userData.unit = 1;
    sm.userData.glsl = `q = vR; { vec3 e = q - uC; RD = q.z > 0. ? length(e - uN * dot(e, uN)) : 9.; if (RD < ${(RCR * .94).toFixed(4)}) discard; } float arm = vK.y, hd = vK.z; float m1 = nf(q * 26.), m2 = nf(q * 95. + 3.), po = nf(q * 900.), wr = nf(vec3(q.x * 420., q.y * 260., q.z * 420.));
      c = mix(vec3(.545, .262, .160), vec3(.665, .345, .222), m1 * .55 + m2 * .45); c = mix(c, vec3(.56, .20, .14), vK.w * .28); c = mix(c, vec3(.60, .23, .16), smoothstep(.62, .85, nf(q * 14. + 5.)) * .22); c *= .92 + .14 * po; { float sp = smoothstep(.80, .90, nf(q * 260. + 11.)); c = mix(c, vec3(.30, .13, .075), sp * .22); }
      MU = texture2D(uM, gl_FragCoord.xy * uS); ON = MU.b / max(MU.a, .02) * vK.x * smoothstep(.02, .35, MU.a); HAS = smoothstep(.03, .5, MU.a) * vK.x; rg = .43 + .10 * m2 + .12 * po; H = po * 9e-5 + wr * 7e-5;
      float ed = smoothstep(${(hy + .118).toFixed(4)}, ${(hy + .1165).toFixed(4)}, q.y) * smoothstep(${(hy - .2215).toFixed(4)}, ${(hy - .220).toFixed(4)}, q.y) * step(arm, .5); SH = ed;
      if (ed > 0.) { float wv = nf(vec3(q.x * 700., q.y * 700., q.z * 700.)), bd = smoothstep(${(hy + .088).toFixed(4)}, ${(hy + .0895).toFixed(4)}, q.y), hm = 1. - smoothstep(.0008, .0016, abs(q.y - ${(hy - .208).toFixed(4)})), sd = 1. - smoothstep(.0012, .002, abs(abs(q.x) - .004) ); vec3 f = mix(vec3(.020, .021, .025), vec3(.038, .039, .045), wv); f = mix(f, vec3(.72, .24, .0), bd * .0); f = mix(f, vec3(.012), max(hm, (1. - smoothstep(.0006, .0014, abs(q.y - ${(hy + .0885).toFixed(4)}))))); c = mix(c, f, ed); rg = mix(rg, .72 + .15 * wv, ed); H = mix(H, wv * 1.6e-4, ed); }`;
    MT.wrap(sm, 'skin', sh => { Object.assign(sh.uniforms, sU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 _skn; uniform mat4 uI; varying vec4 vK; varying vec3 vR;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvK = _skn; vR = (uI * vec4(position, 1.)).xyz; { float w = smoothstep(${(hy + .124).toFixed(4)}, ${(hy + .112).toFixed(4)}, vR.y) * smoothstep(${(hy - .228).toFixed(4)}, ${(hy - .214).toFixed(4)}, vR.y) * step(vK.y, .5); transformed += objectNormal * w * .0035 / length(uI[0].xyz); }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uM; uniform vec2 uS; uniform vec3 uC, uN; varying vec4 vK; varying vec3 vR; float RD = 9., SH = 0., ON = 0., HAS = 0.; vec4 MU = vec4(0.);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          if (HAS > .01) { // MU: xy = ทิศผิวกล้ามเนื้อ, b = ระดับออกแรง, a = น้ำหนัก
            vec2 mx = MU.xy / max(MU.a, .02); vec3 mn = normalize(vec3(mx, sqrt(max(.02, 1. - dot(mx, mx))))); float fc = smoothstep(.05, .45, normal.z), cr = 1. - clamp(dot(mn, normal), 0., 1.), k = HAS * fc; // ลอนกล้ามเนื้อ + ร่องระหว่างมัด
            diffuseColor.rgb *= mix(vec3(1.), vec3(.76, .60, .54), smoothstep(.04, .85, cr) * k * mix(1., .4, SH));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.66, .030, .022) * (1. - .45 * min(cr * 1.6, 1.)), ON * fc * mix(.86, .72, SH));
            normal = normalize(mix(normal, mn, k * mix(.70, .30, SH))); }
          diffuseColor.rgb *= mix(vec3(.30, .22, .20), vec3(1.), smoothstep(${(RCR * .98).toFixed(4)}, ${(RCR * 1.16).toFixed(4)}, RD));`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.085, .0, .0) * ON * ON; { float e = max(0., RD - ${RCR.toFixed(4)}); totalEmissiveRadiance += vec3(.006, .060, .080) * exp(-e * 120.) * step(RD, 1.); }`); });
    sk.skin.material = sm;
    // หัว: โมเดลแยก (head.glb) ผูกกับข้อต่อชุดเดียวกัน ขอบคอจางเข้าหาผิว
    let f; gh.scene.updateMatrixWorld(true); gh.scene.traverse(o => { if (o.isMesh) f = o; }); const fm = new T.MeshStandardMaterial({ map: f.material.map, roughness: .58, transparent: true }); fm.map.anisotropy = 8; fm.envMapIntensity = .7;
    fm.userData.unit = 1; fm.userData.glsl = `q = vR; diffuseColor.a = vAl; if (vAl < .01) discard; float lu = dot(c, vec3(.3, .6, .1)), hr = smoothstep(.10, .035, lu) * smoothstep(1.50, 1.54, q.y + max(0., .02 - q.z) * .8), po = nf(q * 1100.), st = nf(vec3(q.x * 1500., q.y * 1100., q.z * 130.)) * .65 + nf(vec3(q.x * 520., q.y * 380., q.z * 50.)) * .35;
      c = mix(c * vec3(1.22, 1.08, 1.02) * (.95 + .1 * po), (c * .8 + vec3(.010, .007, .005)) * (.35 + 1.5 * st * st), hr); rg = mix(.50 + .14 * po, .62 + .2 * st, hr); H = mix(po * 7e-5, st * 9e-4, hr);`;
    const uF = { value: f.matrixWorld.clone() }; MT.wrap(fm, 'face', sh => { sh.uniforms.uF = uF; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float _al; uniform mat4 uF; varying float vAl; varying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAl = _al; vR = (uF * vec4(position, 1.)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAl; varying vec3 vR;'); });
    const m = new T.SkinnedMesh(f.geometry, fm); m.name = 'head'; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.position.copy(sk.skin.position); m.quaternion.copy(sk.skin.quaternion); m.scale.copy(sk.skin.scale); sk.skin.parent.add(m); m.bind(sk.skin.skeleton, sU.uI.value.clone().invert().multiply(f.matrixWorld)); sk.head = m; }
  const soft = new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.NoBlending, uniforms: { t: { value: null }, d: { value: new T.Vector2() } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 u; void main(){ vec4 s = vec4(0.); float n = 0.; for (int i = -5; i <= 5; i++) { float x = float(i) / 2.5, g = exp(-.5 * x * x); s += texture2D(t, u + d * x) * g; n += g; } gl_FragColor = s / n; }' });
  const under = () => { if (!sk.skin || !sk.skin.visible) return; const sz = R.getDrawingBufferSize(new T.Vector2()), w = Math.ceil(sz.x * .75), h = Math.ceil(sz.y * .75); if (mRT.width !== w || mRT.height !== h) { mRT.setSize(w, h); mA.setSize(w, h); mB.setSize(w, h); } const rt = R.getRenderTarget(), tw = rt ? rt.width : sz.x, th = rt ? rt.height : sz.y; sU.uS.value.set(1 / tw, 1 / th);
    const hid = scene.children.filter(o => o !== g.scene && !o.isLight && o.visible), au = R.shadowMap.autoUpdate, cc = R.getClearColor(new T.Color()), ca = R.getClearAlpha(); hid.forEach(o => { o.visible = false; }); R.shadowMap.autoUpdate = false; sk.skin.visible = sk.head.visible = sk.reactor.visible = false; sk.muscles.visible = true; R.setClearColor(0, 0); R.setRenderTarget(mRT); R.clear(); R.render(scene, cam); { const px = Math.min(9, .0040 * h / 2 / Math.tan(cam.fov * Math.PI / 360) / Math.max(.3, cam.position.distanceTo(sk.skin.skeleton.bones[0].getWorldPosition(new T.Vector3()))) / cam.zoom); // เกลี่ย ~4 มม. ให้ผิวคลุมร่องเรียบ
      soft.uniforms.t.value = mRT.texture; soft.uniforms.d.value.set(px / w, 0); full(soft, mA); soft.uniforms.t.value = mA.texture; soft.uniforms.d.value.set(0, px / h); full(soft, mB); } R.setRenderTarget(rt); R.setClearColor(cc, ca); R.shadowMap.autoUpdate = au; hid.forEach(o => { o.visible = true; }); sk.skin.visible = sk.head.visible = sk.reactor.visible = true; sk.muscles.visible = false; };
  const draw = () => { under(); R.render(scene, cam); };
  const rig = createRig(meta, bones), props = createProps(T, scene, rig), touch = createContact(T, { rig, props }), pre = meta.names.map(n => n.replace(/_[LR]$/, ''));
  const cor = sk.skin && await createShoulder(T, base + 'shoulder.bin' + v, { skin: sk.skin, muscles: sk.muscles, rig });
  // หยุดนิ่ง: เฉลี่ย 64 ภาพที่ขยับกล้องเศษพิกเซลและขยับไฟในแผ่น softbox ให้เงานุ่มและขอบเนียน ขยับเมื่อไรเลิกทันที
  const AN_ = 64, acc = { n: 0, still: 0, a: null, b: null, k: '' }, hal = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, KX = V().crossVectors(Y, KP).normalize(), KYv = V().crossVectors(KP, KX).normalize();
  const mixM = new T.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.ConstantAlphaFactor, blendDst: T.OneMinusConstantAlphaFactor, uniforms: { t: { value: null } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; varying vec2 u; void main(){ gl_FragColor = min(texture2D(t, u), vec4(24.)); }' });
  const outM = new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.NoBlending, uniforms: { t: { value: null } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; varying vec2 u; void main(){ vec4 c = texture2D(t, u); gl_FragColor = vec4(c.rgb / max(c.a, 1e-4), c.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb *= gl_FragColor.a; }' });
  // เครื่องที่วาดไม่ทัน: ลดความละเอียดเฉพาะตอนเคลื่อนไหว หยุดเมื่อไรกลับมาคมเต็มที่
  let dpr = matchMedia('(pointer: coarse)').matches ? Math.min(pixelRatio, 1.6) : pixelRatio, prNow = pixelRatio, slow = 0, fast = 0, hv = 0, odd = 0; const setPR = v => { if (v !== prNow) { prNow = v; R.setPixelRatio(v); } };
  const pace = dt => { if (dt > .09) return; if (dt > 1 / 48) { slow++; fast = 0; } else { fast++; if (slow && fast % 3 === 0) slow--; } if (slow > 24) { slow = 0; if (dpr > 1) dpr = Math.max(1, dpr * .82); else hv = 1; } };
  const camKey = () => { let k = ''; for (const e of cam.matrixWorld.elements) k += e.toFixed(5) + ','; return k + clock + cam.aspect + sk.bones.visible; }, wake = () => { setPR(dpr); if (acc.n) { cam.clearViewOffset(); key.position.copy(KP); key.shadow.radius = 1; } acc.n = acc.still = 0; };
  function refine() { const sz = R.getDrawingBufferSize(new T.Vector2()); if (!acc.a || acc.a.width !== sz.x || acc.a.height !== sz.y) { acc.a?.dispose(); acc.b?.dispose(); const o = { type: T.HalfFloatType, depthBuffer: true }; acc.a = new T.WebGLRenderTarget(sz.x, sz.y, { ...o, samples: 2 }); acc.b = new T.WebGLRenderTarget(sz.x, sz.y, { ...o, depthBuffer: false }); }
    const i = acc.n++, r = .42 * Math.sqrt(hal(i, 2)), w = 2 * Math.PI * hal(i, 3); key.position.copy(KP).addScaledVector(KX, r * Math.cos(w)).addScaledVector(KYv, r * Math.sin(w)); if (i) cam.setViewOffset(sz.x, sz.y, hal(i, 5) - .5, hal(i, 7) - .5, sz.x, sz.y);
    R.setRenderTarget(acc.a); R.clear(); draw(); mixM.uniforms.t.value = acc.a.texture; mixM.blendAlpha = 1 / (i + 1); const ac = R.autoClear; R.autoClear = false; full(mixM, acc.b); R.autoClear = ac; outM.uniforms.t.value = acc.b.texture; full(outM, null); if (acc.n === AN_) { cam.clearViewOffset(); key.position.copy(KP); } }
  document.addEventListener('visibilitychange', wake);
  let spec = null, F = null, weights = act, playing = true, speed = 1, clock = 0, info = null, last = 0, mus = {};
  // จังหวะ: tempo [ผ่อนลง, ค้าง, ออกแรง, ค้าง] / first 'con' = เฟรมแรกไปเฟรมท้ายคือช่วงออกแรง
  const segs = () => { const [e, p1, c, p2] = spec.tempo || [2, .5, 1, .5]; if (spec.mode === 'cycle') return [[spec.dur || 2.4, 0, 1, 'con']]; if (spec.mode === 'hold') return [[3, 0, 1, 'hold'], [3, 1, 0, 'hold']]; return spec.first === 'ecc' ? [[p2, 0, 0, 'rest'], [e, 0, 1, 'ecc'], [p1, 1, 1, 'str'], [c, 1, 0, 'con']] : [[p1, 0, 0, 'rest'], [c, 0, 1, 'con'], [p2, 1, 1, 'peak'], [e, 1, 0, 'ecc']]; };
  const RP = .34, smooth = f => { const g = x => (x - RP / Math.PI * Math.sin(Math.PI * x / RP)) / 2 / (1 - RP); return f < RP ? g(f) : f > 1 - RP ? 1 - g(1 - f) : (f - RP / 2) / (1 - RP); }; // เร่ง-คงที่-ผ่อน ความเร็วและความเร่งเป็นศูนย์ที่ปลายช่วง
  function phase(t) { const S = segs().map(s => [Math.max(.12, s[0]), s[1], s[2], s[3]]), tot = S.reduce((a, s) => a + s[0], 0); let q = ((t % tot) + tot) % tot; for (const s of S) { if (q <= s[0]) { const f = q / s[0]; return { t: spec.mode === 'cycle' ? f : s[1] + (s[2] - s[1]) * smooth(f), name: s[3], f, tot, sec: q }; } q -= s[0]; } return { t: 0, name: 'rest', f: 0, tot }; }
  const LV = { con: f => .62 + .38 * Math.sin(Math.PI * Math.min(1, f * 1.15 + .12)), ecc: f => .78 - .3 * f, peak: () => .95, str: () => .5, rest: () => .3, hold: () => .92 };
  const CK = meta.seg.filter(x => x[1] === 'chest').map(x => x[0]); let DT = {}, AXT = null, PT = null, FT = null, sdt = 1 / 60;
  const smp = t => { const o = sample(F, t * (F.length - 1)); for (const g of GROUPS) for (const q in o[g]) if (DT[g + q]) o[g][q] = track(DT[g + q], t, F.loop); if (PT) for (const g in PT) o[g] = { ...o[g], push: track(PT[g], t, F.loop) }; if (FT) for (const s in FT) { const v = track(FT[s].v, t, F.loop), fg = {}; FT[s].ks.forEach((k, i) => { fg[k] = v[i]; }); o['a' + s] = { ...o['a' + s], fg }; } if (AXT) { o.ax = {}; for (const g in AXT) o.ax[g] = track(AXT[g], t, F.loop); } return o; };
  // ผิวแนวนอนที่มือวางยันได้: พื้น เสื่อ ม้าราบ กล่อง (คืนความสูงผิวบนที่ตำแหน่ง x, z)
  const surfs = P => [() => 0, ...P.flatMap(d => { const p = d.p || [0, 0, 0], ry = (d.r?.[1] || 0) * D2R, c = Math.cos(ry), n = Math.sin(ry); if (d.t === 'mat') { const e = (v, h) => Math.max(0, Math.min(1, (h + .02 - Math.abs(v)) / .04)); return [(x, z) => { x -= p[0]; z -= p[2]; return (.0075 + (d.p ? p[1] : .004)) * e(x * c - z * n, .31) * e(x * n + z * c, .85); }]; } const y = d.t === 'bench' && !d.inc ? p[1] + (d.h || .43) : d.t === 'step' ? p[1] + (d.s ? d.s[1] : .3) : (d.t === 'box' || d.t === 'pad') && d.s && !d.r?.[0] && !d.r?.[2] ? p[1] + d.s[1] / 2 : 0; return y > .02 ? [() => y] : []; })];
  function bake() { DT = {}; AXT = PT = FT = null; if (F.length > 1) DT = smoothDirs(F, Math.max(120, 8 * (F.length - 1))); touch.push(smp, { ...spec, k: F }, P => { PT = P; }); axes(); FT = touch.fingers(smp, { ...spec, k: F }); }
  function axes() { FP = {}; const rr = (spec.props || []).reduce((m, d) => Math.max(m, { db: .17, dbv: .17, kb: .17, plate: .2 }[d.t] || 0), .11); if (F.length < 2) { rig.solve(smp(0)); return seen(rr); } const M = Math.max(120, 8 * (F.length - 1)), S = segs(), sec = spec.mode === 'cycle' ? S[0][0] : Math.min(...S.filter(s => s[1] !== s[2]).map(s => s[0]));
    const A = {}, C = {}; for (let i = 0; i <= M; i++) { const { HX } = rig.solve(smp(i / M)); if (i % 6 === 0) seen(rr); for (const g of GROUPS) { (A[g] ||= []).push(HX[g][0]); (C[g] ||= []).push(HX[g][1]); } }
    const lam = (.055 * M / sec) ** 2; AXT = {}; for (const g of GROUPS) { if (F.loop) { A[g].pop(); C[g].pop(); } AXT[g] = smoothAxis(A[g], C[g], F.loop, lam); if (F.loop) AXT[g].push(AXT[g][0]); } }
  // จุดบนร่างที่กล้องต้องเห็นตลอดท่า: ศีรษะ มือ (รวมน้ำหนักในมือ) ศอก เข่า เท้า
  let FP = {}, pad = () => [0, 0], moved = false, vLast; const see = (k, p, r) => (FP[k] ||= []).push([p.x, p.y, p.z, r]);
  function seen(rr) { const W = rig.W; see('head', V(0, .1, .02).applyQuaternion(rig.Q.head).add(W.head), .15); for (const s of 'RL') { see('hand' + s, rig.anchor('hand' + s).p, rr); see('fore' + s, W['fore' + s], .05); see('shank' + s, W['shank' + s], .07); see('foot' + s, rig.anchor('heel' + s).p, .05); see('foot' + s, rig.anchor('foot' + s).p, .09); } }
  // ชีวิตของร่าง: หายใจตามจังหวะยก ลำตัวส่ายเล็กน้อย ศีรษะไม่นิ่งสนิท (มิลลิเมตร/ไม่กี่องศา มือเท้าที่ยึดไว้ไม่เลื่อน)
  const wob = (c, k) => Math.sin(c * .83 + k) * .5 + Math.sin(c * 1.37 + k * 2.1) * .3 + Math.sin(c * 2.21 + k * 3.7) * .2;
  function life(o, ph, c) { const cs = f => .5 - .5 * Math.cos(Math.PI * f), n = ph.name, st = spec.mode === 'cycle' || spec.mode === 'hold', b = st ? .5 - .5 * Math.cos(c * 2 * Math.PI / (spec.mode === 'cycle' ? 2.6 : 3.6)) : n === 'con' ? cs(1 - ph.f) : n === 'ecc' ? cs(ph.f) : n === 'peak' || (n === 'rest' && spec.first === 'ecc') ? 0 : 1;
    const e = { ...o, sp: [o.sp[0] - 1.1 * b, o.sp[1] + .35 * wob(c, 1), o.sp[2] + .4 * wob(c, 2)], nk: o.nk + .9 * b + .7 * wob(c, 3), nr: o.nr + 1.1 * wob(c * .8, 4), ns: o.ns + .5 * wob(c, 5) };
    if (Math.abs(o.pr) < 60 && ['lR', 'lL'].some(g => o[g].h || o[g].b)) e.p = [o.p[0] + .0022 * wob(c, 6), o.p[1], o.p[2] + .0018 * wob(c, 7)];
    for (const g of ['aR', 'aL']) { const h = o[g].sh || [0, 0]; e[g] = { ...o[g], sh: [h[0] + 1.3 * b, h[1]] }; } e.br = b; return e; }
  function play1(c) { const ph = phase(c); pose(ph.t, LV[ph.name](ph.f), life(smp(ph.t), ph, c)); return ph; }
  function pose(t, lv = 1, o = smp(t)) { info = rig.solve(o); rig.write(); cor?.update(); const br = 1 + .013 * (o.br ?? 0); bones.chest.scale.setScalar(br); for (const n of CK) bones[n].scale.setScalar(1 / br); g.scene.updateMatrixWorld(true); props.update(o, t);
    for (let i = 0; i < N; i++) { const a = (weights[i] || 0) * lv; act[i] += (a - act[i]) * (1 - Math.exp(-sdt * 11)); aT.image.data[i * 4] = window.__shot ? a : act[i]; } aT.needsUpdate = true; return info; }
  function set(sp, m) { spec = sp; mus = m || {}; F = normFrames(sp); if (sp.mode === 'cycle' && F.length > 1) { F.push(F[0]); F.loop = true; } props.build(sp.props || []); rig.setSurf(surfs(sp.props || [])); bake(); weights = new Float32Array(N); const only = sp.side; // กล้ามเนื้อข้างเดียว
    meta.names.forEach((nm, i) => { const w = mus[pre[i]] ?? mus[pre[i].split('__')[0]] ?? 0; const op = (sp.opp || []).some(b => pre[i].startsWith(b)); weights[i] = only && nm.endsWith('_' + ((only === 'R') !== op ? 'L' : 'R')) && !(sp.both || []).some(b => pre[i].startsWith(b)) ? w * .15 : w; }); if ((sp.props || []).some(x => x.t === 'band')) for (let i = 0; i <= 10; i++) { rig.solve(smp(i / 10)); props.measure(); } clock = 0; pose(0); view(sp.view); wake(); }
  // จัดเฟรม: ใช้มุมที่ตั้งไว้ในท่า แล้วถอยหรือเลื่อนกล้องเท่าที่จำเป็นให้เห็นร่างครบ ไม่โดนขอบจอและปุ่มบัง
  function view(vw = {}) { vLast = vw; moved = false; const y = (vw.yaw ?? 35) * D2R, p = (vw.pitch ?? 8) * D2R, c = V(...(vw.at || [0, .85, 0])), asp = cam.aspect || 1, d0 = vw.d ?? 4, sy = Math.sin(y), cy = Math.cos(y), sp = Math.sin(p), cp = Math.cos(p), ex = V(cy, 0, -sy), ez = V(sy * cp, sp, cy * cp), ey = V(-sy * sp, cp, -cy * sp);
    const tv = Math.tan(cam.fov * D2R / 2), h = el.clientHeight || 1, [pt, pb] = pad(), tx = tv * asp * .97, tt = tv * (.98 - 2 * pt / h), tb = tv * (.98 - 2 * pb / h), Q = [], q = V();
    if (vw.fit !== false) for (const k in FP) { const L = FP[k].map(e => { q.set(e[0], e[1], e[2]).sub(c); return [q.dot(ex), q.dot(ey), q.dot(ez), e[3]]; }), sp3 = [0, 1, 2].map(i => Math.max(...FP[k].map(e => e[i])) - Math.min(...FP[k].map(e => e[i])));
      if (/hand/.test(k) || Math.max(...sp3) > .06 || L.some(e => Math.max(Math.abs(e[0]) / 1.35, Math.abs(e[1])) < tv * (d0 - e[2]))) Q.push(...L); } // ท่าที่ตั้งใจซูมใกล้ ไม่บังคับให้เห็นส่วนที่อยู่นิ่งนอกเฟรม
    let d = d0 * (asp < .8 ? Math.min(1.7, .8 / asp) : 1), u0, u1, v0, v1; for (; ; d *= 1.015) { u0 = v0 = -9; u1 = v1 = 9; for (const [u, v, w, r] of Q) { const z = d - w; u0 = Math.max(u0, u + r - z * tx); u1 = Math.min(u1, u - r + z * tx); v0 = Math.max(v0, v + r - z * tt); v1 = Math.min(v1, v - r + z * tb); } if ((u0 <= u1 && v0 <= v1) || d > 9) break; }
    const mid = (a, b) => a > b ? (a + b) / 2 : Math.min(b, Math.max(a, 0)); c.addScaledVector(ex, mid(u0, u1)).addScaledVector(ey, mid(v0, v1)); ctl.maxDistance = Math.max(7, d * 1.25); ctl.target.copy(c); cam.position.copy(c).addScaledVector(ez, d); ctl.update(); }
  function size() { wake(); const w = el.clientWidth || 1, h = el.clientHeight || 1; R.setSize(w, h, false); R.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none'; cam.aspect = w / h; cam.updateProjectionMatrix(); if (spec && !moved) view(vLast); }
  ctl.addEventListener('start', () => { moved = true; }); new ResizeObserver(size).observe(el); size(); const cb = new Set();
  function tick(now) { requestAnimationFrame(tick); if (document.hidden || window.__shot) return; const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; ctl.update(); if (spec && !playing) { const k = camKey(); if (k === acc.k) { if (++acc.still > 24) { if (acc.n < AN_) { setPR(pixelRatio); refine(); } return; } } else { wake(); acc.k = k; } } else wake(); if (spec) { sdt += (dt - sdt) * .2; let ph; if (playing) { pace(dt); clock += sdt * speed; ph = play1(clock); } else { ph = phase(clock); pose(ph.t, ph.name !== 'rest' ? LV[ph.name](ph.f) : .5); } cb.forEach(f => f(ph)); if (!hv || !playing || (odd ^= 1)) contact(); } draw(); }
  requestAnimationFrame(tick);
  return { set, view, setPad(f) { pad = f; }, pose, phase, at: t => smp(t), life: play1, get dpr() { return prNow; }, rig, scene, cam, ctl, R, sk, meta, names: pre, get spec() { return spec; }, get info() { return info; }, play(v = true) { playing = v; }, get playing() { return playing; }, setSpeed(v) { speed = v; }, get speed() { return speed; }, seek(f) { const tot = phase(0).tot; clock = f * tot * .9999; }, on(f) { cb.add(f); return () => cb.delete(f); }, bones(v) { sk.bones.visible = v; }, resetView() { view(spec?.view); }, shot(t, lv, vw) { pose(t, lv); if (vw) view(vw); contact(); draw(); return R.domElement.toDataURL('image/png'); }, bands: () => props.root.children.filter(o => o.pts), warnings: () => [...info.warn] };
}
