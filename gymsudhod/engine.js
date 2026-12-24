// GYMsudHOD engine: โครงกระดูก + IK + อุปกรณ์ + สีกล้ามเนื้อที่ทำงาน
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const VQ = window.GYM_V ? '?v=' + window.GYM_V : '', [{ createMats }, { createMask }] = await Promise.all([import('./mats.js' + VQ), import('./mask.js' + VQ)]);
import { createProps } from './props.js?v=1798134030';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), D2R = Math.PI / 180, X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const qa = (a, d) => new T.Quaternion().setFromAxisAngle(a, d * D2R);
const basis = (d, a) => { const z = d.clone().normalize(), x = a.clone().addScaledVector(z, -a.dot(z)); if (x.lengthSq() < 1e-8) x.set(z.y, -z.x, 0.001); x.normalize(); return new T.Matrix4().makeBasis(x, V().crossVectors(z, x), z); };
const align = (d0, a0, d, a) => new T.Quaternion().setFromRotationMatrix(basis(d, a).multiply(basis(d0, a0).transpose()));
const DIR = new Set(['u', 'f', 'th', 'el', 'fd', 't', 's', 'kn', 'td']);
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
  const n = F.length, i = Math.min(n - 2, Math.floor(t)), f = t - i, a = get(F[i]), b = get(F[i + 1]); if (a === undefined || b === undefined) return a ?? b;
  if (typeof a === 'number') { if (n < 3) return a + (b - a) * f; const z = get(F[Math.max(0, i - 1)]) ?? a, c = get(F[Math.min(n - 1, i + 2)]) ?? b; return .5 * (2 * a + (b - z) * f + (2 * z - 5 * a + 4 * b - c) * f * f + (3 * a - z - 3 * b + c) * f * f * f); }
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

// ---- โครงกระดูก ----
export function createRig(meta, bones) {
  const P = {}, par = {}, B = {}; for (const [n, p, v] of meta.seg) { P[n] = V(...v); par[n] = p; B[n] = bones[n]; }
  const J = {}; for (const s of ['R', 'L']) { const j = J[s] = {}; for (const [k, v] of Object.entries(meta.J[s])) j[k] = Array.isArray(v) ? V(...v) : typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, V(...b)])) : v; }
  const HAND = {}; for (const s of ['R', 'L']) { const j = J[s], c = V(); for (let k = 2; k <= 5; k++) c.addScaledVector(j.mcp[k], .25); const th = j.mcp[2].clone().sub(j.mcp[5]).normalize(), fd = c.clone().sub(j.W); fd.addScaledVector(th, -fd.dot(th)).normalize(); const n = s === 'R' ? V().crossVectors(th, fd) : V().crossVectors(fd, th); HAND[s] = { th, fd, n, grip: c.addScaledVector(fd, .013).addScaledVector(n, .027) }; }
  const FING = {}; for (const s of ['R', 'L']) FING[s] = wrap(J[s], HAND[s], s === 'R' ? 1 : -1);
  // ท่ากำ: หมุนแต่ละข้อนิ้วให้สัมผัสด้ามพอดี แล้วพับนิ้วโป้งทับอีกฝั่ง (คำนวณครั้งเดียวในกรอบของมือ)
  function wrap(j, H, sx) {
    const O = {}, R = .0225, ax = H.th.clone(), q0 = new T.Quaternion(), rot = d => qa(ax, d), ang = v => Math.atan2(v.dot(H.n), v.dot(H.fd)) / D2R; if (V().copy(H.fd).applyQuaternion(rot(20)).dot(H.n) < 0) ax.negate();
    for (let k = 2; k <= 5; k++) { let P = j.mcp[k].clone(); const pts = [j.mcp[k], j.pip[k], j.dip[k], j.tip[k]]; let last = 0; const s0 = pts[2].clone().sub(pts[0]), la = Math.atan2(s0.dot(H.th), s0.dot(H.fd)) / D2R; let qL = qa(H.n, la * .85); if (Math.abs(s0.clone().applyQuaternion(qL).dot(H.th)) > Math.abs(s0.dot(H.th))) qL = qa(H.n, -la * .85); ['p', 'm', 'd'].forEach((c, i) => { const seg = pts[i + 1].clone().sub(pts[i]).applyQuaternion(qL), rest = ang(seg), to = H.grip.clone().sub(P), d = Math.hypot(to.dot(H.n), to.dot(H.fd)); let th = ang(to); while (th < last - 60) th += 360; th -= Math.asin(Math.min(.985, R / d)) / D2R; const fl = Math.max(4, Math.min(th - rest, last + 105)); last = th; const r = rot(fl), q = r.clone().multiply(qL); O[`f${k}${c}`] = { grip: q, open: rot([-14, -22, -28][i]) }; P = P.clone().add(seg.applyQuaternion(r)); }); }
    const a0 = j.mcp[1].clone().sub(j.TP), b0 = j.tip[1].clone().sub(j.mcp[1]), goal = H.grip.clone().addScaledVector(H.th, .016).addScaledVector(H.fd, .027).addScaledVector(H.n, .021), r = ik(j.TP, goal, a0.length(), b0.length(), H.n.clone().addScaledVector(H.th, .9).addScaledVector(H.fd, -.2)), f = (x, y) => new T.Quaternion().setFromUnitVectors(x.clone().normalize(), y.clone().normalize());
    O.thumb = { grip: f(a0, r.u), open: q0 }; const q1 = O.thumb.grip; O.thumbd = { grip: f(b0.clone().applyQuaternion(q1), r.f).multiply(q1), open: q0 }; return O;
  }
  const Q = {}, W = {}, warn = [];
  const joint = n => { const p = par[n]; return P[n].clone().sub(P[p]).applyQuaternion(Q[p]).add(W[p]); };
  const put = (n, q) => { W[n] = par[n] ? joint(n) : W[n]; Q[n] = q; };
  function ik(from, to, l1, l2, pole) { // คืนทิศท่อนบน/ล่าง
    const d = to.clone().sub(from); let L = d.length(); const mx = (l1 + l2) * .9995, over = Math.max(0, L - mx); L = Math.min(mx, Math.max(Math.abs(l1 - l2) + .01, L)); d.normalize();
    const p = pole.clone().addScaledVector(d, -pole.dot(d)); if (p.lengthSq() < 1e-6) p.set(.01, 0, 1); p.normalize(); const c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), s = Math.sqrt(Math.max(0, 1 - c * c));
    const u = d.clone().multiplyScalar(c).addScaledVector(p, s); return { u, f: d.multiplyScalar(L).addScaledVector(u, -l1).normalize(), over };
  }
  let WM = 0; // องศาข้อมือสูงสุดที่ท่านี้ยอม (0 = ค่าปกติ)
  function solve(o, opt = {}) {
    WM = o.wm || 0;    warn.length = 0; const sg = { R: -1, L: 1 }, S = (s, a) => V(a[0] * sg[s], a[1], a[2]);
    W.pelvis = V(...o.p); Q.pelvis = qa(Y, o.py).multiply(qa(X, o.pr)).multiply(qa(Z, o.pl));
    const [fl, si, ro] = o.sp, part = w => qa(Y, ro * w).multiply(qa(X, fl * w)).multiply(qa(Z, si * w));
    put('lum', Q.pelvis.clone().multiply(part(.35))); put('tho', Q.lum.clone().multiply(part(.35))); put('chest', Q.tho.clone().multiply(part(.3)));
    const nk = w => qa(Z, o.ns * w).multiply(qa(Y, o.nr * w)).multiply(qa(X, o.nk * w)); put('neck', Q.chest.clone().multiply(nk(.5))); put('head', Q.neck.clone().multiply(nk(.5)));
    const down = V(0, -1, 0).applyQuaternion(Q.chest), side = X.clone().applyQuaternion(Q.chest);
    for (const s of ['R', 'L']) { arm(s, o['a' + s], S, sg[s], down, side, opt); leg(s, o['l' + s], S, sg[s], o); }
    return { W, Q, warn };
  }
  function arm(s, a, S, sg, down, side, opt) {
    const j = J[s], H = HAND[s], sh = a.sh || [0, 0], u0 = j.E.clone().sub(j.S), f0 = j.W.clone().sub(j.E), l1 = u0.length(), l2 = f0.length(); u0.normalize(); f0.normalize();
    const tx = j.uBot.clone().sub(j.rTop).normalize(), CQ = Q.chest; let u, f, k, over = 0;
    const target = a.h ? S(s, a.h) : null, th = a.th ? S(s, a.th).normalize() : null, pole = S(s, a.el || [.4, -.6, -.6]);
    const shoulder = dir => { const e = Math.acos(T.MathUtils.clamp(dir.dot(down), -1, 1)) / D2R, lat = V().copy(dir).applyQuaternion(CQ.clone().invert());
      const el = Math.max(0, e - 25) * .16 + sh[0], pro = Math.max(-.6, lat.z) * 12 * Math.min(1, e / 60) + sh[1], up = Math.max(0, e - 30) * .33;
      put('clav' + s, CQ.clone().multiply(qa(Y, -sg * pro)).multiply(qa(Z, sg * el))); put('scap' + s, CQ.clone().multiply(qa(Y, -sg * pro * .8)).multiply(qa(Z, sg * (el * .2 + up)))); };
    if (!target) { u = a.u ? S(s, a.u).normalize() : down.clone(); f = a.f ? S(s, a.f).normalize() : u.clone(); if (a.fr) { u.applyQuaternion(CQ); f.applyQuaternion(CQ); } }
    const place = (u, f) => { // หมุนทุกท่อน
      shoulder(u); let ax = V().crossVectors(f, u); if (ax.length() < .08) { const p = pole.clone(); if (!target && !a.el) p.set(-sg * 0, 0, -1).applyQuaternion(CQ); const q = V().crossVectors(u, p); ax = ax.length() > .02 ? ax.normalize().lerp(q.normalize(), .5) : q; }
      const hu = align(u0, X, u, ax); put('hum' + s, hu); const fo = align(f0, X, f, ax); put('fore' + s, fo);
      const t = th ? th.clone() : H.th.clone().applyQuaternion(fo).applyQuaternion(qa(f, 0)); k = a.fd ? S(s, a.fd) : f.clone(); if (a.wx) { const n = V().crossVectors(t, k).multiplyScalar(-sg * -1).normalize(); k.applyAxisAngle(t, a.wx * D2R * sg); }
      const hq = a.fd ? align(H.fd, H.th, k, t) : (() => { const kk = k.clone().addScaledVector(t, -k.dot(t)); return kk.lengthSq() < .02 ? align(H.th, H.fd, t, X) : align(H.th, H.fd, t, kk); })();
      const rel = fo.clone().invert().multiply(hq), d = rel.x * tx.x + rel.y * tx.y + rel.z * tx.z; let tw = 2 * Math.atan2(d, rel.w) / D2R; tw = ((tw * sg - 80 + 900) % 360 - 180) + 80; tw *= sg; // 0 = หงายมือ, 180 = คว่ำมือ
      arm.tw = tw * sg; const R = w => fo.clone().multiply(qa(tx, tw * w)); put('twa' + s, R(1 / 3)); put('twb' + s, R(2 / 3)); put('rad' + s, R(1)); { const nt = R(1), an = nt.angleTo(hq) / D2R, lim = WM || (a.fd ? 180 : Math.max(36, an - 13)); if (an > lim) hq.copy(nt.slerp(hq, lim / an)); } // ด้ามพาดเฉียงในอุ้งมือได้เล็กน้อย ข้อมือจึงไม่งอเกิน
      put('hand' + s, hq);
      return H.grip.clone().sub(P['hand' + s]).applyQuaternion(hq).add(W['hand' + s]); };
    if (target) { u = target.clone().sub(joint('clav' + s)).normalize(); shoulder(u); let goal = target.clone(), g = null; for (let i = 0; i < 14; i++) { const from = joint('hum' + s), r = ik(from, goal, l1, l2 + (i ? 0 : .08), pole); u = r.u; f = r.f; over = r.over; g = place(u, f); const e = target.clone().sub(g); if (i === 0) goal = W['hand' + s].clone().add(e); else goal.addScaledVector(e, .9); if (e.length() < .0008) break; }
      const er = target.distanceTo(g); if (er > .012) warn.push(`arm${s}: มือไปไม่ถึงเป้า ${(er * 100).toFixed(1)} cm`); }
    else place(u, f);
    const wr = Q['fore' + s].clone().multiply(qa(tx, arm.tw * sg)).invert().multiply(Q['hand' + s]), wa = 2 * Math.acos(Math.min(1, Math.abs(wr.w))) / D2R; if (wa > (a.fd ? 95 : 50)) warn.push(`arm${s}: ข้อมือบิด ${wa.toFixed(0)}°`);
    if (arm.tw < -25 || arm.tw > 190) warn.push(`arm${s}: ปลายแขนหมุนเกิน ${arm.tw.toFixed(0)}°`);
    const g = a.g ?? 1, HQ = Q['hand' + s], N = FING[s], I = new T.Quaternion(); // g: 1 กำรอบด้าม, 0 แบ
    for (const n in N) put(n + s, HQ.clone().multiply(I.clone().slerpQuaternions(N[n].open, N[n].grip, g)));
  }
  function leg(s, l, S, sg, o) {
    const j = J[s], t0 = j.K.clone().sub(j.H), s0 = j.A.clone().sub(j.K), l1 = t0.length(), l2 = s0.length(); t0.normalize(); s0.normalize(); const H = joint('femur' + s); let t, k, FQ, ax;
    const to = l.to ?? 8, yaw = qa(Y, o.py + sg * to); FQ = yaw.clone().multiply(qa(X, -(l.fp ?? 0)));
    if (l.b || l.h) { const an = l.b ? S(s, l.b).add(j.A.clone().sub(cBall(j)).applyQuaternion(FQ)) : S(s, l.h).add(V(0, j.A.y - j.soleY, 0).applyQuaternion(FQ)); if (l.fr) an.applyQuaternion(Q.pelvis).add(W.pelvis);
      const pole = l.kn ? S(s, l.kn) : V(0, 0, 1).applyQuaternion(yaw).addScaledVector(Y, .15), r = ik(H, an, l1, l2, pole); t = r.u; k = r.f; ax = V().crossVectors(pole, an.clone().sub(H)); if (r.over > .012) warn.push(`leg${s}: เท้าไปไม่ถึง ${(r.over * 100).toFixed(1)} cm`); }
    else { t = l.t ? S(s, l.t).normalize() : V(0, -1, 0).applyQuaternion(Q.pelvis); k = l.s ? S(s, l.s).normalize() : t.clone(); if (l.fr) { t.applyQuaternion(Q.pelvis); k.applyQuaternion(Q.pelvis); }
      ax = V().crossVectors(t, k); if (ax.length() < .1) { const kp = l.kn ? S(s, l.kn) : V(0, 0, 1).applyQuaternion(Q.pelvis); ax = V().crossVectors(kp, t); } }
    put('femur' + s, align(t0, X, t, ax)); const SQ = align(s0, X, k, ax); put('shank' + s, SQ);
    const free = !(l.b || l.h) && !l.td; if (free) FQ = SQ.clone().multiply(qa(X, -(l.fp ?? 0))); else if (l.td) { FQ = align(V(0, 0, 1), X, S(s, l.td), ax); }
    put('foot' + s, FQ); const rel = SQ.clone().invert().multiply(FQ), an = 2 * Math.acos(Math.min(1, Math.abs(rel.w))) / D2R; if (an > 62) warn.push(`leg${s}: ข้อเท้างอ ${an.toFixed(0)}°`);
    put('toes' + s, l.b && (l.fp ?? 0) < 0 ? yaw.clone() : FQ.clone());
    const kf = Math.acos(T.MathUtils.clamp(t.dot(k), -1, 1)) / D2R; if (kf > 152) warn.push(`leg${s}: เข่างอ ${kf.toFixed(0)}°`);
  }
  const cBall = j => { const c = V(); for (let k = 1; k <= 5; k++) c.addScaledVector(j.mt[k], .2); c.y = 0; return c; };
  const write = () => { for (const [n, p] of meta.seg) { const b = B[n]; if (p) b.quaternion.copy(Q[p]).invert().multiply(Q[n]); else { b.position.copy(W[n]); b.quaternion.copy(Q[n]); } } };
  const at = (n, p) => p.clone().sub(P[n]).applyQuaternion(Q[n]).add(W[n]);
  const anchor = n => { const s = n.slice(-1); // จุดยึดอุปกรณ์
    if (/^hand[RL]$/.test(n)) { const H = HAND[s], q = Q['hand' + s]; return { p: at('hand' + s, H.grip), x: H.th.clone().applyQuaternion(q), y: H.n.clone().applyQuaternion(q), z: H.fd.clone().applyQuaternion(q) }; }
    if (/^ankle[RL]$/.test(n)) return { p: at('shank' + s, J[s].A.clone().add(V(0, .05, 0))), q: Q['shank' + s] }; if (/^foot[RL]$/.test(n)) return { p: at('foot' + s, cBall(J[s])), q: Q['foot' + s] }; if (/^heel[RL]$/.test(n)) return { p: at('foot' + s, J[s].A.clone().setY(0)), q: Q['foot' + s] };
    if (/^knee[RL]$/.test(n)) return { p: at('shank' + s, J[s].K), q: Q['shank' + s] }; if (/^elbow[RL]$/.test(n)) return { p: at('fore' + s, J[s].E), q: Q['fore' + s] };
    if (n === 'traps') return { p: at('chest', V(0, 1.388, -.105)), q: Q.chest }; if (n === 'rearDelt') return { p: at('chest', V(0, 1.345, -.12)), q: Q.chest }; if (n === 'front') return { p: at('chest', V(0, 1.34, .085)), q: Q.chest };
    if (n === 'hips') return { p: at('pelvis', V(0, .80, .125)), q: Q.pelvis }; return { p: at(n, P[n]), q: Q[n] }; };
  return { solve, write, anchor, at, P, J, W, Q };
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
  scene.add(new T.HemisphereLight(0xffffff, 0x1c1c20, .18)); const key = new T.DirectionalLight(0xfff4e8, 2.1), KP = V(-1.7, 3.5, 2.1); key.position.copy(KP); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 2.2, bottom: -1.6, near: .5, far: 8 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02; scene.add(key);
  const fill = new T.DirectionalLight(0xffffff, .35); fill.position.set(2.4, 1.4, 1.4); const rim = new T.DirectionalLight(0xcfe2ff, 1.1); rim.position.set(.6, 2.4, -3); scene.add(fill, rim);
  const MT = createMats(T); // พื้นยางยิม: เม็ดยาง EPDM จางหายที่ขอบ + เงาสัมผัส (อุปกรณ์จากกล้องใต้พื้น, เท้าจากตำแหน่งกระดูก)
  const CS = 2.4, rt = () => new T.WebGLRenderTarget(320, 320, { depthBuffer: true }), cA = rt(), cB = rt(), cCam = new T.OrthographicCamera(-CS, CS, CS, -CS, 0, .2), cU = { uC: { value: cA.texture }, uF: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 9, 0, .05)) } };
  cCam.position.set(0, -.03, 0); cCam.up.set(0, 0, 1); cCam.lookAt(0, 1, 0); cCam.updateMatrixWorld();
  const cMat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying float h; void main(){ vec4 w = modelMatrix * vec4(position, 1.); h = w.y; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying float h; void main(){ gl_FragColor = vec4(vec3(clamp(1. - h / .15, 0., 1.)), 1.); }' });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qS = new T.Scene(), qC = new T.Camera(); quad.frustumCulled = false; qS.add(quad); const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const blur = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, d: { value: new T.Vector2() } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 u; void main(){ float s = 0., w = 0.; for (int i = -4; i <= 4; i++) { float k = exp(-float(i * i) / 7.); s += texture2D(t, u + d * float(i)).r * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.); }' });
  const full = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(qS, qC); };
  const fm = new T.MeshStandardMaterial({ color: 0x26272a, roughness: .9, transparent: true }); fm.envMapIntensity = .32; fm.userData.unit = 1;
  fm.userData.glsl = `float d = length(q.xy), g1 = nf(q * 150.), g2 = nf(q * 420. + 5.), sp = nf(q * 190. + 40.), lo = nf(q * 2.2); c *= .7 + .35 * g1 + .25 * lo; c = mix(c, vec3(.2, .21, .235), smoothstep(.72, .8, sp) * .9); rg = .74 + .16 * g1 + .1 * lo; H = g1 * 5e-4 + g2 * 2.5e-4; { vec2 e = abs(fract(q.xy + .5) - .5); float s = min(e.x, e.y), fw = max(fwidth(s), .0005), sm = 1. - smoothstep(.0015, .0015 + fw * 1.5, s); c *= 1. - .75 * sm; H -= sm * 1e-3; }
    vec2 w = vec2(q.x, -q.y); vec2 uvc = w / ${(CS * 2).toFixed(2)} + .5; float o = 0.; if (max(abs(w.x), abs(w.y)) < ${CS.toFixed(2)}) o = texture2D(uC, uvc).r;
    for (int i = 0; i < 4; i++) { vec4 a = uF[i * 2], b = uF[i * 2 + 1]; vec2 ab = b.xz - a.xz, ap = w - a.xz; float t = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-6), 0., 1.), y = max(0., mix(a.y, b.y, t)), r = mix(a.w, b.w, t), e = max(0., length(ap - ab * t) - r * .55); float f = exp(-e * e / (.0011 + y * y * .8)) * exp(-y * 14.); o = 1. - (1. - o) * (1. - f * .85); }
    AO = 1. - .86 * clamp(o, 0., 1.); c *= AO; diffuseColor.a = 1. - smoothstep(1.7, 3.7, d);`;
  MT.wrap(fm, 'floor', sh => { Object.assign(sh.uniforms, cU); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uC; uniform vec4 uF[8]; float AO = 1.;').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= AO; reflectedLight.indirectSpecular *= AO; reflectedLight.directSpecular *= AO;'); });
  const floor = new T.Mesh(new T.CircleGeometry(3.7, 64), fm); floor.rotation.x = -Math.PI / 2; floor.position.y = -.002; floor.receiveShadow = true; scene.add(floor);
  function contact() { // เงาเข้มใต้ฐาน: วาดเฉพาะชิ้นที่อยู่ใกล้พื้น (กล้องสูง 17 ซม. ตัดชิ้นอื่นทิ้งเอง)
    for (const [i, s] of [[0, 'R'], [1, 'L']]) { const h = rig.anchor('heel' + s).p, b = rig.anchor('foot' + s).p, a = rig.anchor('hand' + s).p; cU.uF.value[i * 4].set(h.x, h.y, h.z, .035); cU.uF.value[i * 4 + 1].set(b.x, b.y, b.z, .048); const e = rig.anchor('elbow' + s).p; cU.uF.value[i * 4 + 2].set(a.x, a.y - .02, a.z, .04); cU.uF.value[i * 4 + 3].set(e.x, e.y - .03, e.z, .035); }
    const au = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; g.scene.visible = floor.visible = false; scene.overrideMaterial = cMat; const cc = R.getClearColor(new T.Color()), ca = R.getClearAlpha(); R.setClearColor(0, 1); R.setRenderTarget(cA); R.clear(); R.render(scene, cCam); scene.overrideMaterial = null; g.scene.visible = floor.visible = true; R.setClearColor(cc, ca);
    for (const k of [1, 2.2]) { blur.uniforms.t.value = cA.texture; blur.uniforms.d.value.set(k / 320, 0); full(blur, cB); blur.uniforms.t.value = cB.texture; blur.uniforms.d.value.set(0, k / 320); full(blur, cA); } R.setRenderTarget(null); R.shadowMap.autoUpdate = au; }
  const ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder); const v = window.GYM_V ? '?v=' + window.GYM_V : '';
  const [g, meta] = await Promise.all([ld.loadAsync(base + 'body.glb' + v, e => onProgress && onProgress(e.total ? e.loaded / e.total : Math.min(1, e.loaded / 2.8e6))), fetch(base + 'body.json' + v).then(r => r.json())]);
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
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA; varying vec3 vAx;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.10,.0,.0) * vA * vA;'); });
  const bm = new T.MeshStandardMaterial({ color: 0xd3c4a2, roughness: .6 }); bm.envMapIntensity = .75; bm.userData.unit = unit(sk.bones); sk.muscles.material = mm; sk.bones.material = MT.wrap(bm, 'bone'); for (const m of Object.values(sk)) { m.castShadow = true; m.receiveShadow = true; } scene.add(g.scene);
  const rig = createRig(meta, bones), props = createProps(T, scene, rig), pre = meta.names.map(n => n.replace(/_[LR]$/, ''));
  // หยุดนิ่ง: เฉลี่ย 64 ภาพที่ขยับกล้องเศษพิกเซลและขยับไฟในแผ่น softbox ให้เงานุ่มและขอบเนียน ขยับเมื่อไรเลิกทันที
  const AN_ = 64, acc = { n: 0, still: 0, a: null, b: null, k: '' }, hal = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, KX = V().crossVectors(Y, KP).normalize(), KYv = V().crossVectors(KP, KX).normalize();
  const mixM = new T.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.ConstantAlphaFactor, blendDst: T.OneMinusConstantAlphaFactor, uniforms: { t: { value: null } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; varying vec2 u; void main(){ gl_FragColor = min(texture2D(t, u), vec4(24.)); }' });
  const outM = new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.NoBlending, uniforms: { t: { value: null } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; varying vec2 u; void main(){ vec4 c = texture2D(t, u); gl_FragColor = vec4(c.rgb / max(c.a, 1e-4), c.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb *= gl_FragColor.a; }' });
  const camKey = () => { let k = ''; for (const e of cam.matrixWorld.elements) k += e.toFixed(5) + ','; return k + clock + cam.aspect + sk.bones.visible + mask.visible; }, wake = () => { if (acc.n) { cam.clearViewOffset(); key.position.copy(KP); key.shadow.radius = 1; } acc.n = acc.still = 0; };
  function refine() { const sz = R.getDrawingBufferSize(new T.Vector2()); if (!acc.a || acc.a.width !== sz.x || acc.a.height !== sz.y) { acc.a?.dispose(); acc.b?.dispose(); const o = { type: T.HalfFloatType, depthBuffer: true }; acc.a = new T.WebGLRenderTarget(sz.x, sz.y, { ...o, samples: 2 }); acc.b = new T.WebGLRenderTarget(sz.x, sz.y, { ...o, depthBuffer: false }); }
    const i = acc.n++, r = .42 * Math.sqrt(hal(i, 2)), w = 2 * Math.PI * hal(i, 3); key.position.copy(KP).addScaledVector(KX, r * Math.cos(w)).addScaledVector(KYv, r * Math.sin(w)); if (i) cam.setViewOffset(sz.x, sz.y, hal(i, 5) - .5, hal(i, 7) - .5, sz.x, sz.y);
    R.setRenderTarget(acc.a); R.clear(); R.render(scene, cam); mixM.uniforms.t.value = acc.a.texture; mixM.blendAlpha = 1 / (i + 1); const ac = R.autoClear; R.autoClear = false; full(mixM, acc.b); R.autoClear = ac; outM.uniforms.t.value = acc.b.texture; full(outM, null); if (acc.n === AN_) { cam.clearViewOffset(); key.position.copy(KP); } }
  document.addEventListener('visibilitychange', wake);
  const mask = createMask(T, MT); scene.add(mask); // หน้ากากตามกระดูกศีรษะ
  let spec = null, F = null, weights = act, playing = true, speed = 1, clock = 0, info = null, last = 0, mus = {};
  // จังหวะ: tempo [ผ่อนลง, ค้าง, ออกแรง, ค้าง] / first 'con' = เฟรมแรกไปเฟรมท้ายคือช่วงออกแรง
  const segs = () => { const [e, p1, c, p2] = spec.tempo || [2, .5, 1, .5]; if (spec.mode === 'cycle') return [[spec.dur || 2.4, 0, 1, 'con']]; if (spec.mode === 'hold') return [[3, 0, 1, 'hold'], [3, 1, 0, 'hold']]; return spec.first === 'ecc' ? [[p2, 0, 0, 'rest'], [e, 0, 1, 'ecc'], [p1, 1, 1, 'str'], [c, 1, 0, 'con']] : [[p1, 0, 0, 'rest'], [c, 0, 1, 'con'], [p2, 1, 1, 'peak'], [e, 1, 0, 'ecc']]; };
  const ease = f => f * f * f * (f * (6 * f - 15) + 10), smooth = f => (f + ease(f)) / 2;
  function phase(t) { const S = segs().map(s => [Math.max(.12, s[0]), s[1], s[2], s[3]]), tot = S.reduce((a, s) => a + s[0], 0); let q = ((t % tot) + tot) % tot; for (const s of S) { if (q <= s[0]) { const f = q / s[0]; return { t: spec.mode === 'cycle' ? f : s[1] + (s[2] - s[1]) * smooth(f), name: s[3], f, tot, sec: q }; } q -= s[0]; } return { t: 0, name: 'rest', f: 0, tot }; }
  const LV = { con: f => .62 + .38 * Math.sin(Math.PI * Math.min(1, f * 1.15 + .12)), ecc: f => .78 - .3 * f, peak: () => .95, str: () => .5, rest: () => .3, hold: () => .92 };
  function pose(t, lv = 1) { const n = F.length, o = sample(F, t * (n - 1)); info = rig.solve(o); rig.write(); g.scene.updateMatrixWorld(true); mask.quaternion.copy(rig.Q.head); mask.position.copy(rig.P.head).negate().applyQuaternion(rig.Q.head).add(rig.W.head); props.update(o, t);
    for (let i = 0; i < N; i++) { const a = (weights[i] || 0) * lv; act[i] += (a - act[i]) * .25; aT.image.data[i * 4] = window.__shot ? a : act[i]; } aT.needsUpdate = true; return info; }
  function set(sp, m) { spec = sp; mus = m || {}; F = normFrames(sp); if (sp.mode === 'cycle' && F.length > 1) F.push(F[0]); weights = new Float32Array(N); const only = sp.side; // กล้ามเนื้อข้างเดียว
    meta.names.forEach((nm, i) => { const w = mus[pre[i]] ?? mus[pre[i].split('__')[0]] ?? 0; weights[i] = only && nm.endsWith('_' + (only === 'R' ? 'L' : 'R')) && !(sp.both || []).some(b => pre[i].startsWith(b)) ? w * .15 : w; }); props.build(sp.props || []); if ((sp.props || []).some(x => x.t === 'band')) for (let i = 0; i <= 10; i++) { rig.solve(sample(F, i / 10 * (F.length - 1))); props.measure(); } clock = 0; pose(0); view(sp.view); wake(); }
  function view(vw = {}) { const y = (vw.yaw ?? 35) * D2R, p = (vw.pitch ?? 8) * D2R, c = V(...(vw.at || [0, .85, 0])), asp = cam.aspect || 1, d = (vw.d ?? 4) * (asp < .8 ? Math.min(1.7, .8 / asp) : 1); ctl.target.copy(c); cam.position.set(c.x + Math.sin(y) * Math.cos(p) * d, c.y + Math.sin(p) * d, c.z + Math.cos(y) * Math.cos(p) * d); ctl.update(); }
  function size() { wake(); const w = el.clientWidth || 1, h = el.clientHeight || 1; R.setSize(w, h, false); R.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none'; cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(el); size(); const cb = new Set();
  function tick(now) { requestAnimationFrame(tick); if (document.hidden || window.__shot) return; const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; ctl.update(); if (spec && !playing) { const k = camKey(); if (k === acc.k) { if (++acc.still > 24) { if (acc.n < AN_) refine(); return; } } else { wake(); acc.k = k; } } else wake(); if (spec) { if (playing) clock += dt * speed; const ph = phase(clock); pose(ph.t, playing || ph.name !== 'rest' ? LV[ph.name](ph.f) : .5); cb.forEach(f => f(ph)); contact(); } R.render(scene, cam); }
  requestAnimationFrame(tick);
  return { set, view, pose, phase, rig, scene, cam, ctl, R, sk, meta, names: pre, get spec() { return spec; }, get info() { return info; }, play(v = true) { playing = v; }, get playing() { return playing; }, setSpeed(v) { speed = v; }, mask(v) { mask.visible = v; }, get speed() { return speed; }, seek(f) { const tot = phase(0).tot; clock = f * tot * .9999; }, on(f) { cb.add(f); return () => cb.delete(f); }, bones(v) { sk.bones.visible = v; }, resetView() { view(spec?.view); }, shot(t, lv, vw) { pose(t, lv); if (vw) view(vw); contact(); R.render(scene, cam); return R.domElement.toDataURL('image/png'); }, bands: () => props.root.children.filter(o => o.pts), warnings: () => [...info.warn] };
}
