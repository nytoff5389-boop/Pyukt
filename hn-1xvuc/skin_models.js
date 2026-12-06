// HUMnoi · โมเดล 3D ผิวหนังและเนื้อเยื่อ (สร้างจากโครงสร้างในสไลด์บทที่ 2)
// แต่ละโมเดลคืนค่า { root, parts: { key: { meshes: [], pin: [จุด, ทิศ] } } }
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + (b - a) * rnd();
const MAT = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: 0, side: THREE.DoubleSide, ...o });
const XR = (c, op, o = {}) => { const m = MAT(c, { transparent: true, opacity: op, depthWrite: false, ...o }); m.userData.xr = op; return m; };

// ---------- เครื่องมือสร้างรูปทรง ----------
function slab(fb, ft, x0, x1, z0, z1, N = 44) {   // แผ่นหนาระหว่างผิวล่าง fb(x,z) และผิวบน ft(x,z)
  const P = [], I = []; let n = 0;
  const grid = (f, flip) => { const b = n; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, z = z0 + (z1 - z0) * j / N; P.push(x, f(x, z), z); n++; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = b + j * (N + 1) + i, c = a + N + 1; flip ? I.push(a, a + 1, c, a + 1, c + 1, c) : I.push(a, c, a + 1, a + 1, c, c + 1); } };
  grid(ft, false); grid(fb, true);
  const wall = (pts) => { const b = n; pts.forEach(([x, z]) => { P.push(x, fb(x, z), z, x, ft(x, z), z); n += 2; }); for (let k = 0; k < pts.length - 1; k++) { const a = b + k * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } };
  const L = k => Array.from({ length: N + 1 }, (_, i) => k(i / N));
  wall(L(t => [x0 + (x1 - x0) * t, z1])); wall(L(t => [x1, z1 - (z1 - z0) * t])); wall(L(t => [x1 - (x1 - x0) * t, z0])); wall(L(t => [x0, z0 + (z1 - z0) * t]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function cylBetween(a, b, r0, r1, mat, seg = 16, open = false) {
  const d = b.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, seg, 1, open), m = new THREE.Mesh(g, mat);
  m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return m;
}
const tube = (pts, r, mat, seg = 120, closed = false) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, 10, closed), mat);
function coil(c, R, turns = 9, n = 220) {   // ขดเหมือนกลุ่มด้าย (ต่อมเหงื่อ)
  const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, a = t * Math.PI * 2 * turns, b = Math.sin(t * Math.PI * 2 * 3.3) * 1.15, r = R * (0.75 + 0.25 * Math.sin(t * 17));
    pts.push(V3(c.x + r * Math.cos(a) * Math.cos(b), c.y + r * .8 * Math.sin(b), c.z + r * Math.sin(a) * Math.cos(b))); } return pts;
}
function ell(c, s, mat, seg = 20) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.max(8, seg * .7 | 0)), mat); m.position.copy(c); m.scale.set(...s); return m; }
function inst(geo, mat, list) {   // list: [{p, s:[x,y,z], r:[x,y,z]}]
  const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D();
  list.forEach((q, i) => { o.position.copy(q.p); o.rotation.set(...(q.r || [0, 0, 0])); o.scale.set(...(q.s || [1, 1, 1])); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); return m;
}
const wavy = (a, b, amp, n = 8, ax = V3(0, 1, 0), ph = rr(0, 6)) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, p = a.clone().lerp(b, t); p.addScaledVector(ax, Math.sin(t * Math.PI * 3 + ph) * amp); pts.push(p); } return pts; };

function model() {
  const root = new THREE.Group(), parts = {};
  const add = (k, m, pin) => { (parts[k] ||= { meshes: [] }).meshes.push(m); m.userData.part = k; root.add(m); if (pin) parts[k].pin = pin; return m; };
  const pin = (k, p, d, len) => { (parts[k] ||= { meshes: [] }).pin = p ? [p, V3(...d).normalize(), len] : [null]; };
  return { root, parts, add, pin };
}

// ================= ผิวหนัง 3 ชั้น =================
function skinBlock() {
  seed = 11; const M = model(), X0 = -2, X1 = 2, Z0 = -1.3, Z1 = 1.3, E = -0.45, PB = -0.8, RB = -2.0, HB = -3.2;
  const f = (x, z) => 0.13 * Math.pow(0.5 + 0.5 * Math.sin(3.1 * x + .4), 2) * (0.5 + 0.5 * Math.cos(3.1 * z)) - 0.03;
  const lerp = (a, b, t) => a + (b - a) * t, Q = [0, .13, .5, .66, .74, 1];
  const B = k => (x, z) => lerp(E + f(x, z), 0, Q[k]);
  const strata = [['basale', 0xa66a4c], ['spinosum', 0xe8b89a], ['granulosum', 0xd69a72], ['lucidum', 0xf6efe0], ['corneum', 0xeadbc6]];
  strata.forEach(([k, c], i) => M.add('epidermis', new THREE.Mesh(slab(B(i), B(i + 1), X0, X1, Z0, Z1), k === 'lucidum' ? XR(c, .6) : MAT(c, { roughness: .7 }))));
  M.add('papillary', new THREE.Mesh(slab((x, z) => PB + 0.02 * Math.sin(2 * x), (x, z) => E + f(x, z), X0, X1, Z0, Z1), XR(0xf2a3a0, .42)));
  M.add('reticular', new THREE.Mesh(slab(() => RB, (x, z) => PB + 0.02 * Math.sin(2 * x), X0, X1, Z0, Z1, 8), XR(0xd9837e, .32)));
  M.add('hypodermis', new THREE.Mesh(slab(() => HB, () => RB, X0, X1, Z0, Z1, 4), XR(0xf6e6b4, .22)));
  // ปุ่มหนังแท้ (จุดยอดใกล้ผิวหน้า)
  let bx = 0, bv = -9; for (let x = 0.4; x < 1.8; x += 0.01) { const v = f(x, Z1); if (v > bv) { bv = v; bx = x; } }
  M.pin('dpapilla', V3(bx, E + bv - 0.02, Z1), [-0.3, 0.6, 1]);
  // ไขมันใต้ผิวหนัง
  const fat = []; for (let i = 0; i < 95; i++) { const r = rr(.16, .23); fat.push({ p: V3(rr(X0 + .2, X1 - .2), rr(HB + .2, RB - .15), rr(Z0 + .2, Z1 - .2)), s: [r, r * .9, r] }); }
  const fatM = M.add('adipocyte', inst(new THREE.SphereGeometry(1, 16, 12), MAT(0xf3cc5c, { roughness: .4 }), fat));
  const ff = fat.reduce((b, q) => (q.p.z > b.p.z && q.p.x < -0.4 ? q : b), fat[0]); M.pin('adipocyte', ff.p.clone().add(V3(0, 0, ff.s[2])), [-0.5, -0.2, 1]);
  // ขน
  const u = V3(0.32, 1, 0).normalize(), Bp = V3(-0.95, -2.35, 0.15), at = t => Bp.clone().addScaledVector(u, t), L = -Bp.y / u.y, nrm = V3(u.y, -u.x, 0);
  M.add('follicle', cylBetween(at(0.16), at(L), .15, .15, XR(0xcda27a, .5), 20, true));
  M.add('root', cylBetween(at(0.22), at(L), .065, .06, MAT(0x3d2618)));
  M.add('shaft', cylBetween(at(L), at(L + 1.45), .06, .045, MAT(0x2c1b10)));
  const bulb = M.add('bulb', ell(at(0.2), [.2, .25, .2], XR(0x7a5238, .75)));
  bulb.quaternion.setFromUnitVectors(V3(0, 1, 0), u);
  M.add('hpapilla', ell(at(0.06), [.1, .12, .1], MAT(0xe3747f)));
  M.pin('shaft', at(L + 0.95), [-1, 0.25, 0.35]); M.pin('root', at(L - 0.75).addScaledVector(nrm, -0.06), [-1, 0.1, 0.5]); M.pin('follicle', at(1.15).addScaledVector(nrm, -0.15), [-1, -0.2, 0.6]);
  M.pin('bulb', at(0.25).addScaledVector(nrm, -0.2), [-1, -0.4, 0.5]); M.pin('hpapilla', at(-0.05), [-0.5, -1, 0.6]);
  // กล้ามเนื้อโคนขน
  const ap0 = at(0.95).addScaledVector(nrm, 0.14), ap1 = V3(ap0.x + 0.85, -0.6, 0.2);
  M.add('arrector', tube([ap0, ap0.clone().lerp(ap1, .5).add(V3(0, -0.12, 0.02)), ap1], .045, MAT(0xc24f4c)));
  M.pin('arrector', ap0.clone().lerp(ap1, .5).add(V3(0, -0.12, 0.06)), [0.3, -0.5, 1]);
  // ต่อมไขมัน
  const sc = at(1.55).addScaledVector(nrm, 0.3), sm = MAT(0xf2d46b, { roughness: .45 });
  [[0, 0, 0, .15], [.12, .1, .06, .12], [.1, -.13, -.05, .12], [-.04, .04, .14, .11], [.02, -.02, -.14, .11]].forEach(([x, y, z, r]) => M.add('sebaceous', ell(sc.clone().add(V3(x, y, z)), [r, r, r], sm)));
  M.add('sebaceous', tube([sc, at(1.72).addScaledVector(nrm, 0.1), at(1.78)], .04, sm, 20)); M.pin('sebaceous', sc.clone().add(V3(0.05, 0.1, 0.15)), [0.5, 0.5, 1]);
  // ต่อมเหงื่อ apocrine (เปิดเข้าโคนขน)
  const am = MAT(0xa58cdb), ac = V3(-1.55, -2.55, -0.35);
  M.add('apocrine', tube(coil(ac, .26), .05, am, 420)); M.add('apocrine', tube([ac.clone().add(V3(0.1, 0.2, 0)), V3(-1.25, -1.6, -0.1), at(1.98).addScaledVector(nrm, -0.05)], .04, am, 40));
  M.pin('apocrine', ac.clone().add(V3(-0.2, 0, 0.2)), [-0.8, -0.3, 0.8]);
  // ต่อมเหงื่อ eccrine (ท่อเปิดออกสู่ผิวหนังโดยตรง)
  const em = MAT(0x5fb2e6), ec = V3(1.05, -1.95, -0.45);
  M.add('eccrine', tube(coil(ec, .2, 8), .042, em, 380));
  const duct = [ec.clone().add(V3(0, 0.15, 0))]; for (let i = 1; i <= 40; i++) { const t = i / 40, y = lerp(ec.y + .15, 0, t), tw = y > E + .05 ? 1 : 0.25; duct.push(V3(ec.x + Math.cos(t * 30) * .05 * (1 - tw) + Math.sin(t * 4) * .06 * tw, y, ec.z + Math.sin(t * 30) * .05 * (1 - tw))); }
  M.add('pore', tube(duct, .03, em, 160)); const pore = new THREE.Mesh(new THREE.TorusGeometry(.055, .018, 8, 20), MAT(0x3a2a24)); pore.rotation.x = Math.PI / 2; pore.position.copy(duct[duct.length - 1]).add(V3(0, .005, 0)); M.add('pore', pore);
  M.pin('eccrine', ec.clone().add(V3(0.2, 0, 0.15)), [0.8, -0.3, 0.8]); M.pin('pore', duct[duct.length - 1].clone(), [0.25, 1, 0.3]);
  // หลอดเลือด
  const red = MAT(0xd8333f), blue = MAT(0x3c63c9);
  M.add('vessel', tube([V3(X0, -2.05, -0.95), V3(0, -2.1, -0.95), V3(X1, -2.05, -0.95)], .07, red, 30)); M.add('vessel', tube([V3(X0, -2.0, -0.75), V3(X1, -2.0, -0.75)], .075, blue, 10));
  M.add('vessel', tube([V3(0.4, -2.08, -0.95), V3(0.45, -1.4, -0.95), V3(0.42, -0.75, -0.95)], .045, red, 20)); M.add('vessel', tube([V3(0.6, -2.0, -0.75), V3(0.6, -1.3, -0.8), V3(0.62, -0.78, -0.8)], .045, blue, 20));
  M.add('vessel', tube([V3(X0, -0.75, -0.95), V3(X1, -0.75, -0.95)], .035, red, 10)); M.add('vessel', tube([V3(X0, -0.8, -0.8), V3(X1, -0.8, -0.8)], .035, blue, 10));
  for (const x of [-1.6, -0.6, 1.4]) M.add('vessel', tube([V3(x, -0.75, -0.95), V3(x, E + f(x, -0.9) - 0.03, -0.92), V3(x + .05, -0.8, -0.82)], .018, red, 20));
  M.pin('vessel', V3(-1.1, -0.75, -0.9), [0.2, 0.5, 1]);
  // เส้นประสาท
  const ym = MAT(0xf1d14b); M.add('nerve', tube([V3(1.75, -2.9, 0.75), V3(1.65, -2.0, 0.7), V3(1.6, -1.1, 0.62), V3(1.45, -0.6, 0.55)], .04, ym, 40)); M.add('nerve', tube([V3(1.62, -1.6, 0.66), V3(1.2, -1.2, 0.5), V3(1.0, -0.7, 0.45)], .025, ym, 30));
  M.pin('nerve', V3(1.62, -1.5, 0.68), [1, 0, 0.5]);
  M.pin('epidermis', V3(1.55, -0.22, Z1), [0.6, 0.7, 1]); M.pin('papillary', V3(1.6, -0.66, Z1), [1, 0.15, 0.7]); M.pin('reticular', V3(1.6, -1.45, Z1), [1, 0, 0.6]); M.pin('hypodermis', V3(1.6, -2.75, Z1), [1, -0.25, 0.6]);
  return M;
}

// ================= หนังกำพร้า 5 ชั้น + เซลล์ =================
function epidermisBlock() {
  seed = 5; const M = model(), X0 = -1.5, X1 = 1.5, Z0 = -0.6, Z1 = 0.6;
  M.add('dermis', new THREE.Mesh(slab(() => -1.2, () => -0.56, X0, X1, Z0, Z1, 4), XR(0xf0a0a0, .55)));
  M.add('basement', new THREE.Mesh(slab(() => -0.56, () => -0.53, X0, X1, Z0, Z1, 2), MAT(0x9c4357)));
  const rb = new RoundedBoxGeometry(1, 1, 1, 2, .18), nuc = new THREE.SphereGeometry(1, 12, 9), cellsB = [], nucB = [];
  for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) { const x = X0 + .1 + i * .18, z = Z0 + .1 + j * .2; if (Math.abs(x - 0.35) < .1 && j === 5 || Math.abs(x + 0.2) < .1 && j === 5) continue; cellsB.push({ p: V3(x, -0.4, z), s: [.16, .25, .18] }); nucB.push({ p: V3(x, -0.43, z + .0), s: [.05, .07, .05] }); }
  M.add('basale', inst(rb, MAT(0xa86b4e), cellsB));
  const sp = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) for (let j = 0; j < 5; j++) sp.push({ p: V3(X0 + .12 + i * .23 + (r % 2) * .1 + rr(-.02, .02), -0.17 + r * .17, Z0 + .12 + j * .24 + rr(-.02, .02)), s: [.14, .1, .14], r: [rr(0, 1), rr(0, 1), 0] });
  M.add('spinosum', inst(new THREE.IcosahedronGeometry(1, 0), MAT(0xe9b9a0, { flatShading: true }), sp));
  const gr = [], gg = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) { const p = V3(X0 + .15 + i * .27 + r * .12, 0.48 + r * .08, Z0 + .15 + j * .3); gr.push({ p, s: [.17, .05, .16] }); for (let k = 0; k < 5; k++) gg.push({ p: p.clone().add(V3(rr(-.1, .1), .04, rr(-.1, .1))), s: [.018, .018, .018] }); }
  M.add('granulosum', inst(rb, MAT(0xd2956e), gr)); M.add('granulosum', inst(nuc, MAT(0x4a2a5a), gg));
  M.add('lucidum', new THREE.Mesh(slab(() => 0.6, () => 0.66, X0, X1, Z0, Z1, 2), XR(0xf7f1e4, .65)));
  const co = []; for (let l = 0; l < 8; l++) for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) co.push({ p: V3(X0 + .15 + i * .3 + (l % 2) * .15, 0.69 + l * .035 + (l === 7 && i % 3 === 0 ? .03 : 0), Z0 + .15 + j * .3 + (l % 2) * .07), s: [.3, .022, .3], r: [l === 7 && i % 3 === 0 ? .15 : 0, 0, 0] });
  M.add('corneum', inst(new THREE.BoxGeometry(1, 1, 1), MAT(0xeee2cf, { roughness: .8 }), co));
  // เซลล์พิเศษ (วางที่ผิวหน้าให้มองเห็น)
  const kc = M.add('keratinocyte', ell(V3(-0.85, 0.04, Z1 - .02), [.15, .11, .14], MAT(0xf4c9ae, { flatShading: true })));
  M.add('keratinocyte', ell(V3(-0.85, 0.04, Z1 + .08), [.05, .045, .04], MAT(0x6b3f8c)));
  const mel = V3(0.35, -0.42, Z1 - .05), mm = MAT(0x3e2415);
  M.add('melanocyte', ell(mel, [.085, .1, .085], mm)); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; M.add('melanocyte', cylBetween(mel, mel.clone().add(V3(Math.cos(a) * .28, .18 + rr(0, .15), Math.sin(a) * .12 + .05)), .025, .008, mm, 8)); }
  for (let k = 0; k < 14; k++) M.add('melanocyte', ell(mel.clone().add(V3(rr(-.3, .3), rr(.05, .3), rr(0, .1))), [.012, .012, .012], mm, 8));
  const lg = V3(0.95, 0.15, Z1 + .02), lm = MAT(0x9b6bd3);
  M.add('langerhans', ell(lg, [.08, .08, .08], lm)); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; M.add('langerhans', cylBetween(lg, lg.clone().add(V3(Math.cos(a) * .24, Math.sin(a) * .2, .03)), .022, .006, lm, 8)); }
  const mk = V3(-0.2, -0.45, Z1 - .02); M.add('merkel', ell(mk, [.09, .07, .08], MAT(0xf4eec4))); M.add('merkel', ell(mk.clone().add(V3(0, -.09, 0)), [.08, .02, .07], MAT(0xf1c33b)));
  M.add('merkel', tube([mk.clone().add(V3(0, -.1, 0)), V3(-0.25, -0.75, Z1 - .05), V3(-0.4, -1.15, Z1 - .1)], .02, MAT(0xf1c33b), 20));
  const R = X1, z = Z1; M.pin('corneum', V3(R - .1, 0.84, z), [1, 0.5, 0.7]); M.pin('lucidum', V3(R - .1, 0.63, z), [1, 0.2, 0.7]); M.pin('granulosum', V3(R - .1, 0.52, z), [1, 0, 0.7]);
  M.pin('spinosum', V3(R - .15, 0.1, z), [1, -0.1, 0.7]); M.pin('basale', V3(R - .15, -0.4, z), [1, -0.2, 0.7]); M.pin('basement', V3(R - .1, -0.545, z), [1, -0.5, 0.7]); M.pin('dermis', V3(R - .2, -0.9, z), [1, -0.4, 0.6]);
  M.pin('keratinocyte', V3(-0.85, 0.08, Z1 + .12), [-0.6, 0.6, 1]); M.pin('melanocyte', mel.clone().add(V3(0, 0, .09)), [0.1, -0.7, 1]); M.pin('langerhans', lg.clone().add(V3(0, 0, .08)), [0.3, 0.6, 1]); M.pin('merkel', mk.clone().add(V3(0, 0, .09)), [-0.6, -0.6, 1]);
  return M;
}

// ================= ขน (ภาพตัดตามยาว) =================
function hairModel() {
  seed = 9; const M = model(), X0 = -1.4, X1 = 1.4, Z0 = -0.9, Z1 = 0.9;
  M.add('epidermis', new THREE.Mesh(slab((x, z) => -0.28 + 0.03 * Math.sin(5 * x) * Math.cos(4 * z), () => 0, X0, X1, Z0, Z1, 30), MAT(0xdfb08e)));
  M.add('dermis', new THREE.Mesh(slab(() => -2.7, (x, z) => -0.28 + 0.03 * Math.sin(5 * x) * Math.cos(4 * z), X0, X1, Z0, Z1, 30), XR(0xeea09c, .26)));
  M.add('hypodermis', new THREE.Mesh(slab(() => -3.4, () => -2.7, X0, X1, Z0, Z1, 4), XR(0xf6e6b4, .2)));
  const u = V3(0.18, 1, 0).normalize(), Bp = V3(-0.3, -2.9, 0), at = t => Bp.clone().addScaledVector(u, t), L = -Bp.y / u.y, nrm = V3(u.y, -u.x, 0);
  const fol = cylBetween(at(0.3), at(L), .26, .22, XR(0xcda27a, .42), 28, true); M.add('follicle', fol);
  M.add('root', cylBetween(at(0.35), at(L), .1, .095, MAT(0x3d2618))); M.add('shaft', cylBetween(at(L), at(L + 1.6), .095, .07, MAT(0x2c1b10)));
  const bulb = M.add('bulb', ell(at(0.32), [.34, .4, .34], XR(0x8a5c3d, .6))); bulb.quaternion.setFromUnitVectors(V3(0, 1, 0), u);
  M.add('hpapilla', ell(at(0.18), [.16, .2, .16], MAT(0xe3747f))); M.add('hpapilla', tube([at(-0.5).add(V3(.1, 0, .1)), at(0.05).add(V3(.04, 0, .05)), at(0.25), at(0.05).add(V3(-.04, 0, -.05)), at(-0.5).add(V3(-.1, 0, -.1))], .022, MAT(0xd8333f), 40));
  const ap0 = at(1.05).addScaledVector(nrm, 0.25), ap1 = V3(ap0.x + 1.0, -0.42, 0.25); M.add('arrector', tube([ap0, ap0.clone().lerp(ap1, .5).add(V3(0, -0.15, 0.03)), ap1], .07, MAT(0xc24f4c)));
  const sc = at(1.8).addScaledVector(nrm, 0.45), sm = MAT(0xf2d46b, { roughness: .45 });
  [[0, 0, 0, .22], [.17, .14, .08, .17], [.14, -.18, -.06, .17], [-.05, .05, .2, .15], [.04, -.03, -.2, .15]].forEach(([x, y, z, r]) => M.add('sebaceous', ell(sc.clone().add(V3(x, y, z)), [r, r, r], sm)));
  M.add('sebaceous', tube([sc, at(2.05).addScaledVector(nrm, 0.15), at(2.1)], .06, sm, 20));
  M.pin('shaft', at(L + 1.1), [-1, 0.3, 0.4]); M.pin('root', at(L - 0.9).addScaledVector(nrm, -0.1), [-1, 0.1, 0.6]); M.pin('follicle', at(0.9).addScaledVector(nrm, -0.26), [-1, -0.1, 0.6]);
  M.pin('bulb', at(0.45).addScaledVector(nrm, -0.32), [-1, -0.3, 0.5]); M.pin('hpapilla', at(0.12).add(V3(0, 0, .16)), [-0.4, -1, 0.8]); M.pin('arrector', ap0.clone().lerp(ap1, .5).add(V3(0, -0.15, 0.1)), [0.4, -0.6, 1]);
  M.pin('sebaceous', sc.clone().add(V3(0.1, 0.15, 0.2)), [0.6, 0.6, 1]); M.pin('epidermis', V3(1.2, -0.14, Z1), [1, 0.5, 0.6]); M.pin('dermis', V3(1.2, -1.6, Z1), [1, 0, 0.6]); M.pin('hypodermis', V3(1.2, -3.05, Z1), [1, -0.2, 0.6]);
  return M;
}

// ================= เล็บ (ปลายนิ้ว) =================
function nailModel() {
  const M = model(), skinM = XR(0xe8b394, .33);
  const fin = new THREE.Mesh(new THREE.CapsuleGeometry(0.72, 2.6, 12, 32), skinM); fin.rotation.x = Math.PI / 2; fin.scale.set(1, 1, .72); fin.position.set(0, -0.22, -0.95); M.add('finger', fin);
  const ph = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 1.3, 8, 20), MAT(0xefe6d2)); ph.rotation.x = Math.PI / 2; ph.position.set(0, -0.3, -0.75); M.add('phalanx', ph);
  const seg = (r, z0, z1, th, mat, y0 = -0.22) => { const g = new THREE.CylinderGeometry(r, r, z1 - z0, 40, 1, true, Math.PI - th / 2, th); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.set(0, y0, (z0 + z1) / 2); return m; };
  M.add('nailbed', seg(0.62, -1.05, 0.95, 1.9, MAT(0xe2707a)));
  M.add('nailroot', seg(0.6, -1.5, -1.05, 1.7, MAT(0xf0bcbc)));
  M.add('nailplate', seg(0.665, -1.05, 0.95, 1.95, XR(0xf6dcdc, .5, { roughness: .2 })));
  M.add('freeedge', seg(0.665, 0.95, 1.22, 1.95, MAT(0xf8f1ea, { roughness: .3 })));
  const lu = seg(0.668, -1.05, -0.72, 1.3, MAT(0xfaf6f1, { roughness: .4 })); M.add('lunula', lu);
  const arc = []; for (let i = 0; i <= 30; i++) { const a = -1.05 + 2.1 * i / 30; arc.push(V3(Math.sin(a) * 0.69, -0.22 + Math.cos(a) * 0.69, -1.1)); } M.add('cuticle', tube(arc, .075, MAT(0xdca486), 40));
  M.pin('nailplate', V3(0.1, 0.45, 0.25), [0.3, 1, 0.3]); M.pin('lunula', V3(-0.15, 0.448, -0.88), [-0.6, 1, 0.1]); M.pin('nailbed', V3(0.58, 0.02, 0.2), [1, 0.2, 0.4]);
  M.pin('freeedge', V3(0, 0.45, 1.15), [0, 0.6, 1]); M.pin('cuticle', V3(0.3, 0.45, -1.12), [0.7, 1, -0.4]); M.pin('nailroot', V3(-0.25, 0.37, -1.3), [-0.6, 1, -0.6]); M.pin('phalanx', V3(0.27, -0.35, -0.4), [1, -0.6, 0.2]);
  return M;
}

// ================= เนื้อเยื่อบุผิว =================
function epithelium(type) {
  seed = 3; const M = model(), X0 = -1.4, X1 = 1.4, Z0 = -0.7, Z1 = 0.7, top = { v: 0 };
  M.add('lamina', new THREE.Mesh(slab(() => -0.8, () => -0.06, X0, X1, Z0, Z1, 4), XR(0xf2b7c1, .5)));
  M.add('lamina', tube([V3(X0, -0.45, -0.2), V3(0, -0.4, 0.1), V3(X1, -0.5, -0.1)], .06, MAT(0xd8333f), 30));
  M.add('basement', new THREE.Mesh(slab(() => -0.06, () => -0.02, X0, X1, Z0, Z1, 2), MAT(0x8e3a55)));
  const rb = new RoundedBoxGeometry(1, 1, 1, 2, .16), sph = new THREE.SphereGeometry(1, 14, 10), CM = MAT(0xf3c6d3), NM = MAT(0x5e3796);
  const grid = (w, d, fn) => { const out = []; for (let x = X0 + w / 2; x < X1 - 1e-3; x += w) for (let z = Z0 + d / 2; z < Z1 - 1e-3; z += d) fn(x, z, out); return out; };
  const layer = (k, w, h, d, y0, nucS, nucY = .5, geo = rb, mat = CM, skip) => { const cells = [], nucs = [];
    grid(w, d, (x, z) => { if (skip && skip(x, z)) return; cells.push({ p: V3(x, y0 + h / 2, z), s: [w * .96, h, d * .96] }); if (nucS) nucs.push({ p: V3(x, y0 + h * nucY, z + (Math.abs(z - (Z1 - d / 2)) < 1e-3 ? d * .38 : 0)), s: nucS }); });
    M.add(k, inst(geo, mat, cells)); if (nucs.length) M.add('nucleus', inst(sph, NM, nucs)); top.v = Math.max(top.v, y0 + h); return cells; };
  const fz = Z1 - 0.07;   // แถวหน้าสุด
  if (type === 'e-ssq') {
    const hex = new THREE.CylinderGeometry(1, 1, 1, 6), cells = [], nucs = [];
    for (let r = 0; r < 6; r++) for (let i = 0; i < 6; i++) { const x = X0 + .22 + i * .47 + (r % 2) * .235, z = Z0 + .2 + r * .2; if (x > X1 - .15) continue; cells.push({ p: V3(x, 0.015, z), s: [.27, .05, .27] }); nucs.push({ p: V3(x, .045, z), s: [.1, .035, .07] }); }
    M.add('cell', inst(hex, CM, cells)); M.add('nucleus', inst(sph, NM, nucs)); top.v = .06;
    M.pin('cell', V3(0.6, .045, Z1 - .15), [0.5, 1, 0.8]); M.pin('nucleus', nucs[Math.floor(nucs.length / 2)].p.clone().add(V3(0, .03, 0)), [-0.3, 1, 0.6]);
  } else if (type === 'e-scu') {
    layer('cell', .31, .31, .35, -0.02, [.09, .09, .08], .5);
    M.pin('cell', V3(1.0, .25, Z1 - .02), [0.6, 0.8, 1]); M.pin('nucleus', V3(-0.38, .14, fz + .08), [-0.4, 0.8, 1]);
  } else if (type === 'e-sco' || type === 'e-gland') {
    const gx = 0.25; layer('cell', .21, .78, .35, -0.02, [.06, .13, .06], .3, rb, CM, (x, z) => Math.abs(x - gx) < .1 && Math.abs(z - fz) < .2);
    const gb = V3(gx, -0.02, fz); M.add('goblet', cylBetween(gb, gb.clone().add(V3(0, .4, 0)), .05, .07, MAT(0xc9d6f2))); M.add('goblet', ell(gb.clone().add(V3(0, .55, 0)), [.1, .2, .12], MAT(0xeef3ff, { roughness: .3 })));
    const mv = []; grid(.21, .35, (x, z) => { if (Math.abs(x - gx) < .1 && Math.abs(z - fz) < .2) return; for (let k = 0; k < 4; k++) mv.push({ p: V3(x - .06 + k * .04, .8, z + rr(-.08, .08)), s: [.012, .05, .012] }); });
    M.add('microvilli', inst(new THREE.CylinderGeometry(1, 1, 1, 6), MAT(0xf7e3ea), mv));
    M.pin('cell', V3(-0.8, .45, Z1 - .01), [-0.6, 0.2, 1]); M.pin('nucleus', V3(-0.38, .21, fz + .1), [-0.5, -0.3, 1]); M.pin('microvilli', V3(0.9, .84, fz), [0.6, 1, 0.6]); M.pin('goblet', gb.clone().add(V3(0, .6, .1)), [0.2, 0.8, 1]);
  } else if (type === 'e-pseudo') {
    const cells = [], nucs = [], cil = []; let i = 0;
    for (let x = X0 + .1; x < X1 - .05; x += .2) { let j = 0; for (let z = Z0 + .12; z < Z1 - .05; z += .24) { const tall = (i + j) % 3 !== 1, h = tall ? .92 : .32 + .12 * ((i * 7 + j) % 3) / 2;
      cells.push({ p: V3(x, -0.02 + h / 2, z), s: [tall ? .17 : .2, h, .21] }); nucs.push({ p: V3(x, -0.02 + (tall ? .3 + .25 * ((i + j) % 2) : h * .5), z + (j === 5 ? .09 : 0)), s: [.055, .1, .055] });
      if (tall && !(Math.abs(x - 0.3) < .1 && z > Z1 - .25)) for (let k = 0; k < 8; k++) cil.push({ p: V3(x + rr(-.07, .07), .97, z + rr(-.08, .08)), s: [.008, .12, .008], r: [rr(-.3, .3), 0, rr(-.3, .3)] }); j++; } i++; }
    M.add('cell', inst(rb, CM, cells)); M.add('nucleus', inst(sph, NM, nucs)); M.add('cilia', inst(new THREE.CylinderGeometry(1, 1, 1, 5), MAT(0xfaf0d2), cil)); top.v = 1.05;
    const gb = V3(0.3, 0.35, Z1 - .1); M.add('goblet', ell(gb.clone().add(V3(0, .35, 0)), [.1, .22, .12], MAT(0xeef3ff, { roughness: .3 })));
    M.pin('cell', V3(-0.9, .6, Z1 - .02), [-0.6, 0.3, 1]); M.pin('nucleus', V3(-0.5, .35, Z1), [-0.5, -0.4, 1]); M.pin('cilia', V3(0.9, 1.0, Z1 - .1), [0.6, 1, 0.6]); M.pin('goblet', gb.clone().add(V3(0, .4, .12)), [0.3, 0.7, 1]); M.pin('basal', V3(0.0, .15, Z1 - .02), [0.2, -0.9, 1]);
    M.add('basal', inst(rb, CM, [])); // ป้ายชี้เซลล์ฐาน (ใช้ร่วมกับ cell)
  } else {
    // stratified: เซลล์ฐานลูกบาศก์ + ชั้นกลาง + ชั้นบนตามชนิด
    let y = -0.02;
    const basal = (h = .2) => { layer('basal', .22, h, .24, y, [.06, .06, .06]); y += h; };
    const poly = (rows) => { const cells = []; for (let r = 0; r < rows; r++) grid(.26, .26, (x, z) => cells.push({ p: V3(x + (r % 2) * .06, y + .11 + r * .19, z), s: [.15, .11, .15], r: [rr(0, 1), rr(0, 1), 0] })); M.add('cell', inst(new THREE.IcosahedronGeometry(1, 0), MAT(0xf0bfcd, { flatShading: true }), cells)); y += rows * .19 + .04; };
    const flat = (k, rows, nuc = true, mat = MAT(0xf6d3dc)) => { const cells = [], nucs = []; for (let r = 0; r < rows; r++) grid(.36, .34, (x, z) => { const p = V3(x + (r % 2) * .1, y + .035 + r * .07, z + (r % 2) * .05); cells.push({ p, s: [.34, .055, .32] }); if (nuc) nucs.push({ p: p.clone().add(V3(0, .025, 0)), s: [.09, .025, .06] }); });
      M.add(k, inst(rb, mat, cells)); if (nucs.length) M.add('nucleus', inst(sph, NM, nucs)); y += rows * .07; };
    if (type === 'e-sqnk') { basal(); poly(3); flat('topcell', 2); }
    else if (type === 'e-sqk') { basal(); poly(3); flat('topcell', 2); flat('keratin', 3, false, MAT(0xf3e6c7, { roughness: .85 })); }
    else if (type === 'e-scub') { basal(.24); layer('topcell', .3, .3, .3, y, [.08, .08, .08]); y += .3; }
    else if (type === 'e-scol') { basal(.2); layer('topcell', .19, .55, .3, y, [.055, .11, .055], .45); y += .55; }
    else if (type === 'e-trans') { basal(.2); poly(2);
      const um = [], un = []; grid(.4, .36, (x, z) => { um.push({ p: V3(x, y + .1, z), s: [.2, .14, .18] }); un.push({ p: V3(x - .06, y + .14, z + (z > Z1 - .2 ? .12 : 0)), s: [.05, .05, .05] }); un.push({ p: V3(x + .07, y + .14, z + (z > Z1 - .2 ? .12 : 0)), s: [.05, .05, .05] }); });
      M.add('umbrella', inst(sph, MAT(0xf7d2de), um)); M.add('nucleus', inst(sph, NM, un)); y += .26; }
    top.v = y;
    const tk = type === 'e-sqk' ? 'keratin' : type === 'e-trans' ? 'umbrella' : 'topcell';
    M.pin(tk, V3(0.95, y - .03, Z1 - .02), [0.7, 0.9, 1]); M.pin('basal', V3(-0.95, .09, Z1 - .02), [-0.8, -0.4, 1]);
    if (type !== 'e-scub' && type !== 'e-scol') M.pin('cell', V3(-0.2, .35, Z1 - .02), [-0.4, 0.4, 1]);
    if (type === 'e-sqk') M.pin('topcell', V3(-0.9, y - .26, Z1 - .02), [-1, 0.3, 0.8]);
    M.pin('nucleus', V3(0.35, type === 'e-scol' ? .45 : .1, Z1 + .03), [0.5, -0.6, 1]);
  }
  M.pin('basement', V3(1.2, -0.04, Z1), [1, -0.3, 0.7]); M.pin('lamina', V3(0.4, -0.55, Z1), [0.6, -0.8, 0.8]);
  M.top = top.v; return M;
}

// ================= เนื้อเยื่อเกี่ยวพัน =================
function connective(type) {
  seed = 13; const M = model(), S = 1.4, H = .85, D = .85;
  const box = new THREE.Mesh(new THREE.BoxGeometry(2 * S, 2 * H, 2 * D), XR(0x9fd0e6, .1)); M.add('ground', box);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: 0x6aa9c4 })); box.add(edge);
  const rp = () => V3(rr(-S, S), rr(-H, H), rr(-D, D)), inside = p => V3(THREE.MathUtils.clamp(p.x, -S, S), THREE.MathUtils.clamp(p.y, -H, H), THREE.MathUtils.clamp(p.z, -D, D));
  const fiber = (k, r, mat, amp, n = 1) => { for (let i = 0; i < n; i++) { const a = rp(), d = V3(rr(-1, 1), rr(-.5, .5), rr(-1, 1)).normalize(), b = a.clone().addScaledVector(d, rr(1.6, 2.8)); M.add(k, tube(wavy(inside(a), inside(b), amp, 10, V3(rr(-1, 1), 1, rr(-1, 1)).normalize()), r, mat, 60)); } };
  const star = (k, c, s, mat, arms = 4, len = .28, nucMat) => { M.add(k, ell(c, s, mat)); for (let i = 0; i < arms; i++) { const a = i / arms * Math.PI * 2 + rr(0, .5); M.add(k, cylBetween(c, c.clone().add(V3(Math.cos(a) * len, rr(-.08, .08), Math.sin(a) * len * .7)), s[1] * .55, .006, mat, 8)); } if (nucMat) M.add(k, ell(c.clone().add(V3(0, 0, s[2] * .6)), [s[0] * .5, s[1] * .6, s[2] * .45], nucMat)); };
  const NM = MAT(0x4a2a7a), coll = MAT(0xef8ea4, { roughness: .6 });
  if (type === 'c-loose') {
    fiber('collagen', .045, coll, .1, 12); fiber('elastic', .014, MAT(0x3f2466), .15, 9);
    for (let i = 0; i < 26; i++) { const a = V3(rr(.4, S), rr(-H, H * .2), rr(-D, D)); M.add('reticfiber', cylBetween(a, a.clone().add(V3(rr(-.25, .25), rr(-.25, .25), rr(-.25, .25))), .007, .007, MAT(0x1d1d1d), 5)); }
    [[-0.7, .3, .45], [.6, .45, -.3], [-0.2, -.45, .5], [.95, -.15, .55]].forEach(([x, y, z]) => star('fibroblast', V3(x, y, z), [.2, .055, .07], MAT(0xc8a9e0), 4, .3, NM));
    const mac = V3(-1.0, -0.35, 0.35); M.add('macrophage', new THREE.Mesh(new THREE.DodecahedronGeometry(.2, 1), MAT(0xb98b97, { flatShading: true }))).position.copy(mac); M.add('macrophage', ell(mac.clone().add(V3(.05, 0, .15)), [.08, .07, .06], NM));
    for (let k = 0; k < 6; k++) M.add('macrophage', ell(mac.clone().add(V3(rr(-.12, .12), rr(-.12, .12), .16)), [.025, .025, .025], MAT(0x7a3e4e), 8));
    const ms = V3(0.15, 0.25, 0.6); M.add('mast', ell(ms, [.15, .12, .11], MAT(0xd9b8e8))); const gr = []; for (let k = 0; k < 40; k++) { const v = V3(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize(); gr.push({ p: ms.clone().add(V3(v.x * .15, v.y * .12, v.z * .11)), s: [.018, .018, .018] }); } M.add('mast', inst(new THREE.SphereGeometry(1, 8, 6), MAT(0x4b1f6b), gr));
    const pl = V3(0.75, -0.5, 0.55); M.add('plasma', ell(pl, [.13, .09, .09], MAT(0x93a9e6))); const pn = pl.clone().add(V3(.05, 0, .06)); M.add('plasma', ell(pn, [.06, .06, .05], MAT(0xe8e2f4)));
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; M.add('plasma', ell(pn.clone().add(V3(Math.cos(a) * .045, Math.sin(a) * .045, .035)), [.012, .012, .012], NM, 8)); }
    const ad = V3(-0.45, 0.25, -0.35); M.add('adipocyte', ell(ad, [.32, .3, .3], XR(0xf6dd86, .55))); M.add('adipocyte', ell(ad.clone().add(V3(.28, .05, .1)), [.05, .08, .07], NM));
    [[1.1, .55, .1], [-1.15, .6, -.1]].forEach(([x, y, z]) => { const c = V3(x, y, z); M.add('leukocyte', ell(c, [.08, .08, .08], MAT(0xe9e4f2))); [[-.03, .01], [.02, .03], [.03, -.02]].forEach(([a, b]) => M.add('leukocyte', ell(c.clone().add(V3(a, b, .05)), [.025, .025, .025], NM, 8))); });
    M.add('capillary', tube([V3(-S, -0.7, -0.6), V3(0, -0.55, -0.2), V3(S, -0.75, -0.5)], .08, MAT(0xd8333f), 40));
    M.pin('collagen', null); M.pin('elastic', null); // ตำแหน่งหมุดคำนวณภายหลังจากเส้นใยจริง
    M.pin('fibroblast', V3(-0.7, .36, .55), [-0.5, 0.6, 1]); M.pin('macrophage', mac.clone().add(V3(0, .05, .2)), [-1, -0.2, 0.6]); M.pin('mast', ms.clone().add(V3(0, .05, .12)), [0, 1, 0.8]);
    M.pin('plasma', pl.clone().add(V3(0, 0, .1)), [0.6, -0.6, 1]); M.pin('adipocyte', ad.clone().add(V3(-.1, .1, .29)), [-0.4, 0.7, 1]); M.pin('leukocyte', V3(1.1, .6, .18), [0.6, 0.8, 0.6]);
    M.pin('reticfiber', V3(1.0, -0.1, .7), [1, 0, 0.6]); M.pin('capillary', V3(0.9, -0.66, -0.4), [0.8, -0.6, 0.6]); M.pin('ground', V3(-1.35, -0.7, .85), [-0.6, -0.8, 0.6]);
  } else if (type === 'c-dirr') {
    fiber('collagen', .07, coll, .06, 46); fiber('elastic', .015, MAT(0x3f2466), .1, 4);
    const nc = []; for (let i = 0; i < 14; i++) nc.push({ p: rp(), s: [.12, .03, .05], r: [0, rr(0, 3), 0] }); M.add('fibroblast', inst(new THREE.SphereGeometry(1, 12, 8), MAT(0x4a2a7a), nc));
    M.pin('collagen', null); M.pin('fibroblast', null); M.pin('ground', V3(-1.35, -0.7, .85), [-0.6, -0.8, 0.6]);
  } else if (type === 'c-dreg') {
    for (let j = 0; j < 5; j++) for (let k = 0; k < 4; k++) { const y = -H + .2 + j * .34, z = -D + .2 + k * .42, ph = rr(0, 1); const pts = []; for (let i = 0; i <= 24; i++) { const x = -S + i * (2 * S / 24); pts.push(V3(x, y + Math.sin(i * .9 + ph) * .03, z)); } M.add('collagen', tube(pts, .12, coll, 80)); }
    const nc = []; for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) for (let i = 0; i < 5; i++) nc.push({ p: V3(-S + .3 + i * .55 + rr(-.1, .1), -H + .37 + j * .34, -D + .2 + k * .42 + .21), s: [.16, .025, .04] });
    M.add('fibroblast', inst(new THREE.SphereGeometry(1, 12, 8), MAT(0x4a2a7a), nc));
    M.pin('collagen', V3(0.6, -H + .2 + 4 * .34 + .12, -D + .2 + 3 * .42), [0.4, 1, 0.6]); M.pin('fibroblast', nc[nc.length - 6].p.clone().add(V3(0, 0, .05)), [0.6, -0.4, 1]); M.pin('ground', V3(-1.35, -0.7, .85), [-0.6, -0.8, 0.6]);
  } else if (type === 'c-adipose') {
    const cells = [], nucs = []; for (let x = -S + .38; x < S; x += .62) for (let y = -H + .36; y < H; y += .58) for (let z = -D + .36; z < D; z += .58) {
      const c = V3(x + rr(-.05, .05), y + rr(-.05, .05), z + rr(-.05, .05)), r = rr(.28, .33); cells.push({ p: c, s: [r, r, r] }); const v = V3(rr(-1, 1), rr(-1, 1), 1).normalize(); nucs.push({ p: c.clone().addScaledVector(v, r * .97), s: [.07, .05, .025] }); }
    M.add('adipocyte', inst(new THREE.SphereGeometry(1, 20, 14), MAT(0xf5d77a, { roughness: .35 }), cells)); M.add('nucleus', inst(new THREE.SphereGeometry(1, 10, 8), MAT(0x4a2a7a), nucs));
    M.add('capillary', tube([V3(-S, -0.05, D * .98), V3(0, .05, D * .95), V3(S, -0.1, D * .98)], .05, MAT(0xd8333f), 40));
    const front = cells.reduce((b, q) => q.p.z > b.p.z - .1 && Math.abs(q.p.x) + Math.abs(q.p.y) < Math.abs(b.p.x) + Math.abs(b.p.y) ? q : b, cells[0]);
    M.pin('adipocyte', front.p.clone().add(V3(0, 0, front.s[2])), [-0.4, 0.6, 1]); M.pin('nucleus', nucs.reduce((b, q) => q.p.z > b.p.z ? q : b, nucs[0]).p.clone(), [0.6, 0.6, 1]); M.pin('capillary', V3(0.8, -0.05, D), [0.8, -0.6, 0.6]);
  }
  // หมุดเส้นใย: จุดบนเส้นใยที่อยู่หน้าสุด
  for (const k of ['collagen', 'elastic', 'fibroblast']) if (M.parts[k] && M.parts[k].pin && M.parts[k].pin[0] === null || (M.parts[k] && !M.parts[k].pin)) {
    let best = null; M.parts[k].meshes.forEach(m => { const a = m.geometry.attributes.position, v = V3(); m.updateMatrixWorld(true);
      if (m.isInstancedMesh) { const o = new THREE.Matrix4(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, o); v.setFromMatrixPosition(o); if (!best || v.z > best.z) best = v.clone(); } return; }
      for (let i = 0; i < a.count; i += 7) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); if (Math.abs(v.x) < S * .9 && (!best || v.z > best.z)) best = v.clone(); } });
    if (best) M.parts[k].pin = [best, V3(k === 'elastic' ? -0.6 : 0.6, 0.6, 1).normalize()];
  }
  return M;
}

export function buildModel(id) {
  if (id === 'skin' || id === 'glands') return skinBlock();
  if (id === 'epidermis') return epidermisBlock();
  if (id === 'hair') return hairModel();
  if (id === 'nail') return nailModel();
  if (id.startsWith('e-')) return epithelium(id);
  if (id.startsWith('c-')) return connective(id);
  return model();
}
