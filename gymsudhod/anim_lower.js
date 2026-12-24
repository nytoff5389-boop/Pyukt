// GYMsudHOD: ท่าขา ก้น แกนกลางลำตัว หลัง (ข้อมูลอนิเมชัน) / เฟรมคำนวณจากโครงร่างเดียวกับ engine
// ---- คณิตศาสตร์ ----
const RD = Math.PI / 180, PI = Math.PI, cos = d => Math.cos(d * RD), sin = d => Math.sin(d * RD), sm = t => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), app = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const rx = d => [[1, 0, 0], [0, cos(d), -sin(d)], [0, sin(d), cos(d)]], ry = d => [[cos(d), 0, sin(d)], [0, 1, 0], [-sin(d), 0, cos(d)]], rz = d => [[cos(d), -sin(d), 0], [sin(d), cos(d), 0], [0, 0, 1]];
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => add(a, b, -1), len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return a.map(v => v / l); };
const DIRS = new Set(['u', 'f', 'th', 'el', 'fd', 't', 's', 'kn', 'td']);
const slerp = (a, b, t) => { a = unit(a); b = unit(b); const w = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)), s = Math.sin(w); if (s < 1e-3) return t < .5 ? a : b; return a.map((v, i) => (v * Math.sin((1 - t) * w) + b[i] * Math.sin(t * w)) / s); };
const L = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;
const mix = (A, B, t, key) => { if (A === undefined) return B; if (B === undefined) return A; if (Array.isArray(A)) return DIRS.has(key) ? slerp(A, B, t) : L(A, B, t); if (typeof A === 'number') return L(A, B, t); const o = {}; for (const q of new Set([...Object.keys(A), ...Object.keys(B)])) o[q] = mix(A[q], B[q], t, q); return o; };
const isO = v => v && typeof v === 'object' && !Array.isArray(v), merge = (a, b) => { const o = { ...a }; for (const q in b || {}) o[q] = isO(o[q]) && isO(b[q]) ? merge(o[q], b[q]) : b[q]; return o; };
// ---- โครงร่าง: หาตำแหน่งจุดบนตัว (พิกัดท่ายืนปกติ) ในโลก ----
const PV = { pelvis: [0, .824, -.0167], lum: [0, .9566, -.0186], tho: [0, 1.0554, -.0188], chest: [0, 1.205, -.0556], neck: [0, 1.3871, -.0324], head: [0, 1.491, -.0247] };
function fk(k) {
  const [fl, si, ro] = k.sp || [0, 0, 0], part = w => mul(mul(ry(ro * w), rx(fl * w)), rz(si * w)), nk = w => mul(ry((k.nr || 0) * w), rx((k.nk || 0) * w)), Q = {}, W = {};
  Q.pelvis = mul(mul(ry(k.py || 0), rx(k.pr || 0)), rz(k.pl || 0)); W.pelvis = k.p || [0, .815, 0];
  const go = (n, p, r) => { W[n] = add(W[p], app(Q[p], sub(PV[n], PV[p]))); Q[n] = mul(Q[p], r); }; go('lum', 'pelvis', part(.35)); go('tho', 'lum', part(.35)); go('chest', 'tho', part(.3)); go('neck', 'chest', nk(.5)); go('head', 'neck', nk(.5));
  return { Q, W, at: (s, p) => add(W[s], app(Q[s], sub(p, PV[s]))), dir: (s, v) => app(Q[s], v) };
}
const at = (k, s, p) => fk(k).at(s, p), dirOf = (k, s, v) => fk(k).dir(s, v), SG = { R: -1, L: 1 }, O = (s, w) => [w[0] * SG[s], w[1], w[2]]; // โลก <-> นอกตัว
const shoulder = (k, s = 'L') => at(k, 'chest', [.155 * SG[s], 1.333, -.034]), hipJ = (k, s = 'L') => at(k, 'pelvis', [.0734 * SG[s], .8234, -.0167]);
const pin = (k, s, pt, to) => { const w = at(k, s, pt); k.p = k.p.map((v, i) => to[i] == null ? v : v + to[i] - w[i]); return k; }; // เลื่อนตัวให้จุดบนตัวอยู่ที่ to
const solve = (f, a, b) => { let fa = f(a); for (let i = 0; i < 40; i++) { const m = (a + b) / 2, v = f(m); if ((v > 0) === (fa > 0)) { a = m; fa = v; } else b = m; } return (a + b) / 2; };
const hipY = (dx, dz, y = 0, slack = .008) => y + .0666 + Math.sqrt(Math.max(.01, .757 ** 2 - dx * dx - dz * dz)) - slack; // สูงสะโพกเมื่อขาเกือบตรง
const hang = (k, g, z, r = .575) => { const s = shoulder(k), dz = z - s[2], q = r * r - (g - s[0]) ** 2 - dz * dz; return [g, s[1] - Math.sqrt(Math.max(.02, q)), z]; }; // แขนตรงห้อย
// กันขายืดเกินจริง: ลดสะโพกลงถ้าเท้าที่ยันอยู่ไกลเกินความยาวขา
const ankleOf = (k, s) => { const l = { ...(k.l || {}), ...(k['l' + s] || {}) }; if (!l.b && !l.h) return null; const F = mul(ry((k.py || 0) + SG[s] * (l.to ?? 8)), rx(-(l.fp ?? 0))), w = O(s, l.b || l.h); return add(w, app(F, l.b ? [-.0326 * SG[s], .0666, -.0987] : [0, .0647, 0])); };
const guard = k => { for (let i = 0; i < 6; i++) for (const s of ['R', 'L']) { const a = ankleOf(k, s); if (!a) continue; const h = hipJ(k, s), d = sub(h, a), D = len(d); if (D > .754 && d[1] > .2) k.p = [k.p[0], k.p[1] - (d[1] - Math.sqrt(Math.max(.02, .754 ** 2 - d[0] ** 2 - d[2] ** 2))), k.p[2]]; } return k; };
// ---- ตัวประกอบท่า ----
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(n > 1 ? i / (n - 1) : 0));
const PRO = [-1, 0, 0], SUP = [1, 0, 0], NEU = [0, 0, 1], UP = [0, 1, 0];
const V = (yaw = 55, y = .8, d = 4, z = 0, pitch = 8, x = 0) => ({ yaw, pitch, at: [x, y, z], d });
// mk: A = ท่าเริ่ม B = ท่าจบ (เขียนเฉพาะที่ต่าง) fix(k,t) ปรับแต่ละเฟรม ld = ของที่ถือ
function mk({ A, B, C, n = 5, fix, ld, props = [], first = 'con', view = V(), g = 1, ...rest }) {
  const F = [A, B, C].filter(Boolean).reduce((r, k, i) => [...r, i ? merge(r[i - 1], k) : { p: [0, .815, 0], pr: 0, sp: [0, 0, 0], nk: 0, ...k }], []); const lds = [].concat(ld || []);
  const k = seq(F.length > 2 ? Math.max(n, 7) : n, t => { const u = t * (F.length - 1), i = Math.min(F.length - 2, Math.floor(u)); let q = mix(F[i], F[i + 1], u - i); q = fix ? fix(q, t) || q : q; if (g) q = guard(q); for (const l of lds) q = merge(q, l.arm(q, t)); return q; });
  return { first, view, props: [...lds.flatMap(l => l.props || []), ...props], k, ...rest };
}
const ft = (out = .1, z = -.03, to = 8, y = 0, fp = 0) => ({ h: [out, y, z], to, fp }), ball = (out, z, fp = 0, y = 0, to = 4) => ({ b: [out, y, z], fp, to });
const arms2 = f => ({ R: f('R'), L: f('L') }), both = f => ({ aR: f('R'), aL: f('L') });
// จุดบนลำตัว -> มือ (นอกตัว)
const on = (k, seg, x, y, z, s) => O(s, at(k, seg, [x * SG[s], y, z])), dr = (k, seg, v, s) => O(s, dirOf(k, seg, [v[0] * SG[s], v[1], v[2]]));
const KBf = (s = 'RL', a = 40) => [...s].map(q => ({ t: 'kb', s: q, tilt: q === 'R' ? -a : a })), KBs = s => [...s].map(q => ({ t: 'kb', s: q, tilt: q === 'R' ? 90 : -90 })); // เบลพิงแขน / เบลพุ่งตามปลายแขน
const LD = {
  back: (o = {}) => ({ props: o.bar === 0 ? [] : [{ t: 'bar', on: 'traps', ...o.bar }], arm: k => both(s => ({ h: on(k, 'chest', o.g || .36, 1.388, -.105, s), th: PRO, el: dr(k, 'chest', [.6, -1, -.25], s) })) }),
  low: (o = {}) => ({ props: o.bar === 0 ? [] : [{ t: 'bar', on: 'rearDelt', ...o.bar }], arm: k => both(s => ({ h: on(k, 'chest', o.g || .44, 1.345, -.12, s), th: PRO, el: dr(k, 'chest', [.9, -1, -.5], s), g: .7 })) }),
  front: (o = {}) => ({ props: o.bar === 0 ? [] : [{ t: 'bar', on: 'x:bar', ...o.bar }], arm: k => ({ x: { bar: at(k, 'chest', [0, 1.352, .098]) }, ...both(s => o.clean ? { h: on(k, 'chest', .23, 1.355, .115, s), th: PRO, el: dr(k, 'chest', [.12, -.5, 1], s), g: .8 } : { u: dr(k, 'chest', [.05, .1, 1], s), f: dr(k, 'chest', [-.86, s === 'R' ? .24 : .1, -.48], s), th: dr(k, 'chest', [-.45, -.1, -1], s), g: .55 }) }) }),
  zercher: () => ({ props: [{ t: 'bar', on: 'x:bar' }], arm: k => { const u = dirOf(k, 'chest', [.05, -.85, .5]), e = add(shoulder(k), u, .285), f = dirOf(k, 'chest', [-.35, .62, .6]); return { x: { bar: [0, e[1] + .055, e[2] + .02] }, a: { u, f, th: [.1, .7, -.6] } }; } }),
  over: (o = {}) => ({ props: o.props || [{ t: 'bar' }], arm: k => { const s = shoulder(k), g = o.g || .48, z = o.z ?? -.0, r = .57; return { a: { h: [g, s[1] + Math.sqrt(r * r - (g - .155) ** 2 - (z - s[2]) ** 2), z], th: o.th || PRO, el: [1, -.2, -.4] } }; } }),
  goblet: (o = {}) => ({ props: o.props || [{ t: 'dbv', o: [0, -.07, 0] }], arm: k => both(s => ({ h: on(k, 'chest', o.g || .05, o.y || 1.22, o.z || .2, s), th: dr(k, 'chest', [0, .7, -.7], s), el: dr(k, 'chest', [.35, -1, .15], s), g: o.gr ?? .55 })) }),
  plate: (o = {}) => ({ props: [{ t: 'disc', on: 'x:pl', rad: o.rad || .17 }], arm: k => ({ x: { pl: [...at(k, 'chest', [0, o.y || 1.2, o.z || .22]), (k.pr || 0) + (k.sp?.[0] || 0), 90, 0] }, ...both(s => ({ h: on(k, 'chest', o.rad || .17, o.y || 1.2, o.z || .22, s), th: dr(k, 'chest', [0, .8, -.6], s), el: dr(k, 'chest', [.5, -1, 0], s) })) }) }),
  db: (o = {}) => ({ props: [{ t: 'db' }], arm: k => ({ a: { u: [o.w ?? .16, -1, .02], f: [(o.w ?? .16) * .6, -1, .1], th: NEU } }) }),
  db1: (o = {}) => ({ props: [{ t: 'db', s: o.s || 'R' }], arm: k => ({ ['a' + (o.s || 'R')]: { u: [.16, -1, .02], f: [.1, -1, .1], th: NEU } }) }),
  rack: (o = {}) => ({ props: [{ t: 'db' }], arm: k => both(s => ({ h: on(k, 'chest', .21, 1.37, .15, s), th: dr(k, 'chest', [.1, .1, -1], s), el: dr(k, 'chest', [.3, -1, .35], s) })) }),
  kbrack: (o = {}) => ({ props: KBf(o.s, 40), arm: k => { const f = s => ({ h: on(k, 'chest', .15, 1.29, .14, s), th: dr(k, 'chest', [-.6, .1, -.8], s), el: dr(k, 'chest', [.3, -1, .1], s) }); return o.s ? { ['a' + o.s]: f(o.s) } : both(f); } }),
  fwd: (o = {}) => ({ arm: () => ({ a: { u: [0, (o.y ?? 0) - .12, 1], f: [-.06, (o.y ?? 0) + .06, 1], th: UP, g: .1 } }) }),
  sides: () => ({ arm: () => ({ a: { u: [.14, -1, 0], f: [.08, -1, .1], th: NEU, g: .35 } }) }),
  cross: (o = {}) => ({ props: o.props || [], arm: k => both(s => ({ h: on(k, 'chest', s === 'R' ? -.1 : -.11, s === 'R' ? 1.27 : 1.23, s === 'R' ? .115 : .14, s), th: dr(k, 'chest', [.5, .85, 0], s), fd: dr(k, 'chest', [-.85, .5, -.1], s), el: dr(k, 'chest', [.6, -.8, .4], s), g: .15 })) }),
  hips: (s0 = 'RL') => ({ arm: k => Object.fromEntries([...s0].map(s => ['a' + s, { h: on(k, 'pelvis', .165, .95, .03, s), th: dr(k, 'pelvis', [.2, .5, -.9], s), fd: dr(k, 'pelvis', [-.6, -.6, .5], s), el: dr(k, 'pelvis', [1, .1, -.3], s), g: .3 }])) }),
  hold: (o) => ({ props: o.props || [], arm: k => Object.fromEntries([...(o.s || 'RL')].map(s => ['a' + s, { h: o.h, th: o.th || NEU, el: o.el || [.4, -.8, -.5], ...(o.x || {}) }])) }), // จับจุดคงที่
};
const bal = (seg, pt, z, a = 0, b = 70) => k => { const f = v => at({ ...k, pr: v }, seg, pt)[2] - z; k.pr = f(a) > 0 ? a : solve(f, a, b); return k; }, T0 = [0, 1.388, -.105], FR = [0, 1.352, .098];
const rackB = { t: 'rack', z: -.62, hook: 1.33 }, benchX = (z, h = .43, x = .21) => ({ t: 'bench', p: [x, 0, z], r: [0, 90, 0], h }), padB = (k, y, z, s, dr = 0) => ({ t: 'pad', s, p: at(k, 'pelvis', [0, y, z]), r: [(k.pr || 0) + dr, 0, 0] });
const plates2 = (n, rad = .2) => [{ t: 'disc', on: 'x:' + n + 'R', rad }, { t: 'disc', on: 'x:' + n + 'L', rad }], plx = (n, x, y, z) => ({ [n + 'R']: [-x, y, z], [n + 'L']: [x, y, z] });
const MAT = { t: 'mat' }, col = (x, z, h) => ({ t: 'tower', p: [x, 0, z], h });
const smY = (rail = 0) => ({ t: 'smith', z: rail });
// ---- สควอท ----
const squat = ({ out = .19, to = 20, y = .43, z = -.2, pr = 32, zf = -.03, top = 0, load, props = [], fy = 0, fp = 0, view, balance, wide, sm: smz, nk = -12, fix, sp = [-3, 0, 0], first = 'ecc', ...r }) => mk({
  first, view: view || V(50, .75, 4.2), props, ld: load, ...r,
  A: { p: [0, hipY(out - .073, zf - .0 + .0, fy, .012), 0], pr: top, l: ft(out, zf, to, fy, fp) }, B: { p: [0, y, z], pr, nk, sp, l: {} },
  fix: (k, t) => { if (balance) k = bal(balance[0], balance[1], balance[2] ?? .035, 0, 75)(k); if (smz !== undefined) k = pin(k, 'chest', T0, [null, null, smz]); return fix ? fix(k, t) || k : k; }
});
const SM = z => [{ t: 'smith', z, on: 'traps' }], noBar = { bar: 0 };
const wedge = { t: 'box', s: [.62, .045, .12], c: 'wood', p: [0, .0225, -.04] };
const cableLow = (z, to = 'hands', y = .12, x = 0) => [col(x, z + .1, 2.05), { t: 'cable', from: [x, y, z], to }];
const squats = {
  'f-high-bar-back-squat': () => squat({ load: LD.back(), balance: ['chest', T0], props: [rackB] }),
  'f-low-bar-back-squat': () => squat({ load: LD.low(), out: .23, to: 25, y: .46, z: -.27, balance: ['chest', [0, 1.345, -.12]], props: [rackB] }),
  'f-pause-back-squat': () => squat({ load: LD.back(), y: .39, z: -.19, balance: ['chest', T0], props: [{ ...rackB, pins: .62 }], view: V(75, .75, 4.2) }),
  'f-front-squat': () => squat({ load: LD.front(), y: .41, z: -.16, to: 18, balance: ['chest', FR, .09], sp: [-6, 0, 0], nk: -5, props: [rackB] }),
  'f-box-squat': () => squat({ load: LD.back(), out: .26, to: 28, y: .50, z: -.34, balance: ['chest', T0], props: [{ t: 'step', s: [.5, .4, .38], p: [0, 0, -.40] }, { ...rackB, z: -.75 }] }),
  'f-zercher-squat': () => squat({ load: LD.zercher(), out: .22, to: 25, y: .43, z: -.2, pr: 25 }),
  'f-overhead-squat': () => squat({ load: LD.over({ g: .47, z: .02 }), out: .22, to: 25, y: .40, z: -.17, pr: 28, sp: [-8, 0, 0], view: V(45, .95, 4.8) }),
  'f-landmine-squat': () => squat({ out: .2, y: .43, z: -.2, pr: 20, top: 8, load: { arm: k => both(s => ({ h: on(k, 'chest', .03, 1.21, .2, s), th: dr(k, 'chest', [0, .6, -.8], s), el: dr(k, 'chest', [.4, -1, 0], s), g: .6 })) }, props: [{ t: 'beam', a: [0, .06, 1.75], b: 'hands', w: .035, c: 'steel' }, { t: 'box', s: [.2, .08, .2], p: [0, .04, 1.78] }, { t: 'disc', on: 'x:pl', rad: .17 }], view: V(70, .7, 4.6, .5), fix: k => { const h = at(k, 'chest', [0, 1.21, .2]), a = [0, .06, 1.75], d = unit(sub(h, a)), c = add(h, d, -.24); k.x = { pl: [...c, 0, 90, Math.asin(d[1]) / RD] }; } }),
  'f-barbell-hack-squat': () => squat({ out: .15, to: 12, y: .46, z: -.12, pr: 30, fy: .02, fp: -0, load: { props: [{ t: 'bar' }], arm: k => ({ a: { h: hang(k, .27, -.165 - .02 * 0), th: PRO, el: [.3, 0, -1] } }) }, props: [{ t: 'disc', p: [-.15, .012, -.04], r: [0, 0, 90], rad: .1, th: .025 }, { t: 'disc', p: [.15, .012, -.04], r: [0, 0, 90], rad: .1, th: .025 }], view: V(110, .65, 4.2) }),
  'f-plate-heel-elevated-squat': () => squat({ out: .13, y: .38, z: -.12, pr: 14, fy: .045, fp: -14, props: [wedge], load: LD.plate({ z: .3, y: 1.2 }) }),
  'f-bodyweight-squat': () => squat({ y: .41, z: -.2, pr: 34, load: { arm: (k, t) => ({ a: { u: [.1 - .12 * t, -1 + t * .95, .02 + t], f: [.05 - .1 * t, -1 + t, .1 + t], th: mix([0, 0, 1], UP, t, 'th'), g: .15 } }) } }),
  'f-spanish-squat': () => squat({ out: .15, to: 8, zf: 0, y: .47, z: -.38, pr: 6, sp: [0, 0, 0], nk: 0, load: LD.fwd(), props: [col(0, .95, 1.6), { t: 'band', a: [0, .42, .9], b: 'kneeR' }, { t: 'band', a: [0, .42, .9], b: 'kneeL' }], view: V(70, .7, 4.2, .2) }),
  'm-smith-squat': () => squat({ load: LD.back(noBar), zf: .1, y: .44, pr: 22, z: -.1, top: 3, sm: 0, props: SM(0), view: V(40, .9, 4.6) }),
  'm-smith-front-squat': () => squat({ load: LD.front(noBar), zf: .02, y: .42, pr: 14, sp: [-4, 0, 0], nk: 0, fix: k => pin(k, 'chest', FR, [null, null, .1]), props: [{ t: 'smith', z: .1, on: 'x:bar' }], view: V(40, .9, 4.6) }),
  'm-smith-hack-squat': () => squat({ out: .14, to: 10, zf: .16, y: .44, z: .0, pr: 12, load: { arm: k => ({ a: { h: hang(k, .27, -.17), th: PRO, el: [.3, 0, -1] } }) }, props: [{ t: 'smith', z: -.17 }], view: V(60, .85, 4.6) }),
  'm-smith-sumo-squat': () => squat({ load: LD.back(noBar), out: .42, to: 40, zf: .03, y: .47, pr: 14, z: -.08, top: 3, sm: 0, props: SM(0), view: V(25, .9, 4.6) }),
  'f-barbell-sumo-squat': () => squat({ load: LD.back(), out: .44, to: 40, y: .47, z: -.12, balance: ['chest', T0], props: [rackB], view: V(28, .8, 4.4) }),
  'm-cable-goblet-squat': () => squat({ out: .19, y: .43, z: -.25, pr: 16, top: -5, load: LD.goblet({ props: [{ t: 'rope', o: [0, -.05, .1] }], y: 1.2, z: .17, gr: 1 }), props: cableLow(.85), view: V(75, .8, 4.4, .2) }),
  'm-belt-squat': () => squat({ out: .2, to: 15, fy: .22, y: .62, z: -.2, pr: 22, load: LD.hold({ h: [.2, 1.12, .38], x: { th: PRO, el: [.5, -1, -.2] } }), props: [{ t: 'step', s: [.26, .22, .5], p: [-.24, 0, .02], c: 'frame', m: 0 }, { t: 'step', s: [.26, .22, .5], p: [.24, 0, .02], c: 'frame' }, { t: 'beam', a: [-.28, 1.12, .4], b: [.28, 1.12, .4], w: .035, c: 'steel' }, { t: 'beam', a: [.38, 0, .4], b: [.28, 1.12, .4], sq: 1, m: 1 }, { t: 'box', s: [.36, .06, .27], c: 'ac', on: 'pelvis', o: [0, .03, .0] }, { t: 'cable', from: [0, .05, -.05], to: 'x:belt' }, { t: 'cable', from: [0, .05, -.05], to: 'x:belt2' }, { t: 'stack', p: [.75, 0, .1], inv: 1 }], view: V(40, .75, 4.4), fix: k => { k.x = { belt: at(k, 'pelvis', [-.1, .83, .12]), belt2: at(k, 'pelvis', [.1, .83, .12]) }; } }),
  // ดัมเบล / เคตเทิลเบล
  'd-goblet-squat': () => squat({ load: LD.goblet(), y: .39, z: -.17, pr: 22 }),
  'd-heel-elevated-goblet-squat': () => squat({ out: .13, load: LD.goblet(), y: .38, z: -.12, pr: 14, fy: .045, fp: -14, props: [wedge] }),
  'd-squat': () => squat({ out: .15, load: LD.db({ w: .24 }), y: .45, z: -.23, pr: 32 }),
  'd-front-squat': () => squat({ load: LD.rack(), y: .42, z: -.18, pr: 22 }),
  'd-box-squat': () => squat({ out: .2, load: LD.goblet(), y: .54, z: -.35, pr: 30, props: [{ t: 'chair', p: [0, 0, -.42] }] }),
  'd-sumo-squat': () => squat({ out: .42, to: 40, y: .47, z: -.1, pr: 12, nk: -5, load: { props: [{ t: 'dbv', o: [0, -.08, 0], rad: .075 }], arm: k => { const s = shoulder(k); return { a: { h: [.05, s[1] - .55, .1], th: [-.3, 0, 1], el: [1, 0, -.4], g: .6 } }; } }, view: V(28, .75, 4.2) }),
  'f-kettlebell-goblet-squat': () => squat({ load: LD.goblet({ g: .06, y: 1.27, z: .17, gr: 1, props: [{ t: 'kb', on: 'hands' }] }), y: .39, z: -.17, pr: 22 }),
  'f-kettlebell-front-rack-squat': () => squat({ load: LD.kbrack(), y: .41, z: -.18, pr: 24 }),
};
const jump = () => { const a = { u: [.12, -.8, -.7], f: [.1, -1, -.3], th: NEU, g: .2 }; return mk({ n: 7, view: V(50, .85, 4.8), A: { p: [0, .55, -.2], pr: 38, nk: -15, l: ball(.17, .07, 0, 0, 14), a }, B: { p: [0, .86, 0], pr: 4, nk: 0, l: { fp: -40 }, a: { u: [.1, -1, 0], f: [.1, -1, .1] } }, C: { p: [0, 1.06, 0], pr: 0, l: { b: [.15, .17, .03], fp: -50 }, a: { u: [.15, -1, .1] } } }); };
Object.assign(squats, {
  'f-jump-squat': jump,
  'f-wall-sit': () => ({ first: 'con', mode: 'hold', view: V(65, .7, 4), props: [{ t: 'box', s: [1.6, 2.1, .06], p: [0, 1.05, -.21] }], k: [{ p: [0, .485, -.06], pr: 0, l: ft(.12, .33, 5), a: { u: [.1, -.9, .15], f: [0, -.55, .85], th: [-1, .2, .1], g: .1 } }, { p: [0, .48, -.06], sp: [2, 0, 0] }] }),
  'f-sissy-squat': () => mk({ first: 'ecc', view: V(75, .8, 4.2), props: [{ t: 'beam', a: [-.42, 0, .12], b: [-.42, 1.5, .12], sq: 1 }], A: { p: [0, .86, 0], pr: 0, l: ball(.09, .07, -22) }, B: { p: [0, .5, .05], pr: -38, nk: 15, l: { fp: -52 } }, fix: (k, t) => { const a = 90 - 0; const kn = 1; k.p = [0, L(.875, .515, t), L(0, .06, t)]; }, ld: [{ arm: k => ({ aR: { h: [.4, 1.05, .12], th: UP, el: [.3, -.6, -.8] }, aL: { ...LD.cross().arm(k).aL } }) }] }),
  'm-sissy-squat-machine': () => mk({ first: 'ecc', view: V(75, .75, 4.2), props: [{ t: 'pad', s: [.36, .16, .07], p: [0, .34, -.135] }, { t: 'roll', w: .36, rad: .05, p: [0, .135, .07] }, { t: 'beam', a: [0, .03, -.45], b: [0, .03, .4], sq: 1 }, { t: 'beam', a: [0, .03, -.3], b: [0, .3, -.17], sq: 1 }, { t: 'beam', a: [-.3, .03, -.42], b: [.3, .03, -.42], sq: 1 }, { t: 'beam', a: [.24, .03, .07], b: [.24, .135, .07], w: .04, m: 1 }, { t: 'box', s: [.4, .015, .34], p: [0, .008, .04] }], A: { p: [0, .826, 0], l: ft(.09, -.02, 5, .018) }, B: { p: [0, .47, -.375], pr: 2, nk: -5 }, fix: (k, t) => { const h = L(4, 84, t), y = .418 + .018 + .405 * cos(h); k.p = [0, y - .004, -.012 - .405 * sin(h) + .02 * t]; }, ld: LD.cross() }),
  'f-reverse-nordic': () => mk({ first: 'ecc', view: V(78, .55, 3.6, -.05), props: [MAT], A: { p: [0, .46, .02], pr: 0, l: { t: [.03, -1, 0], s: [0, -.03, -1], fp: -58 } }, fix: (k, t) => { const a = L(0, 52, t); k.pr = -a; k.nk = a * .3; k.l = { t: unit(app(rx(-a), [.03, -1, 0])), s: [0, -.02, -1], fp: -58 }; const kn = [0, .055, .02]; k.p = [0, kn[1] + .405 * cos(a), kn[2] - .405 * sin(a)]; }, B: {}, ld: LD.cross() }),
  'f-pistol-squat': () => mk({ first: 'ecc', side: 'R', view: V(60, .7, 4.2), A: { p: [.05, .81, 0], lR: ft(.02, -.03, 6), lL: { t: [0, -.85, .5], s: [0, -.8, .55], fp: 10 } }, B: { p: [.04, .33, -.17], pr: 32, sp: [16, 0, 0], nk: -25, lL: { t: [0, .16, 1], s: [0, .12, 1] } }, ld: LD.fwd({ y: .05 }) }),
  'f-shrimp-squat': () => mk({ first: 'ecc', side: 'R', view: V(75, .65, 4.2), props: [{ t: 'mat', p: [.0, .004, -.35] }], A: { p: [.05, .81, 0], lR: ft(.02, -.03, 6), lL: { t: [0, -1, -.1], s: [-.05, .15, -1], fp: -30 } }, B: { p: [.04, .46, -.14], pr: 42, nk: -25, lL: { t: [0, -.95, -.38], s: [0, .22, -1] } }, ld: LD.fwd({ y: .05 }) }),
  'd-skater-squat': () => mk({ first: 'ecc', side: 'R', view: V(70, .65, 4.2), props: [{ t: 'pad', s: [.35, .06, .35], p: [.09, .03, -.33] }, { t: 'db', rad: .042, len: .11 }], A: { p: [.05, .81, 0], lR: ft(.02, -.03, 6), lL: { t: [0, -1, 0], s: [0, -.12, -1], fp: -20 }, a: { u: [.15, -1, 0], f: [.1, -1, .1], th: NEU } }, B: { p: [.04, .465, -.17], pr: 46, nk: -25, lL: { t: [0, -.93, -.4], s: [0, .08, -1] }, a: { u: [.05, -.35, 1], f: [.05, -.2, 1], th: UP } } }),
  'd-single-leg-box-squat': () => mk({ first: 'ecc', side: 'R', view: V(60, .7, 4.2), props: [benchX(-.45)], A: { p: [.05, .81, 0], lR: ft(.02, -.03, 6), lL: { t: [0, -.85, .5], s: [0, -.8, .55], fp: 10 } }, B: { p: [.04, .54, -.36], pr: 38, nk: -15, lL: { t: [0, -.05, 1], s: [0, -.1, 1] } }, ld: LD.goblet({ y: 1.24, z: .24 }) }),
});
// ---- ลันจ์ / ก้าวขึ้นกล่อง ----  ขาขวา = ขาที่ทำงาน (หน้า)
const lunge = ({ zf = .36, zb = -.27, y = .45, y1, pr = 10, prT = 2, out = .1, load, props = [], fyF = 0, yb = 0, view, smz, z = 0, zT = .04, fix, ...r }) => mk({
  first: 'ecc', side: 'R', view: view || V(65, .7, 4.3), props, ld: load, ...r,
  A: { p: [0, y1 ?? hipY(.03, zf - zT, fyF, .015), zT], pr: prT, lR: ft(out, zf, 4, fyF), lL: ball(out, zb, -38, yb) }, B: { p: [0, y, z], pr, nk: -pr * .4, lL: { fp: -58 } },
  fix: (k, t) => { if (smz !== undefined) k = pin(k, 'chest', T0, [null, null, smz]); return fix ? fix(k, t) || k : k; }
});
// ก้าวไปหน้า/หลังจากท่ายืน: mv = 'F' เท้าหน้าขยับ 'B' เท้าหลังขยับ
const stepL = ({ mv, zf = .36, zb = -.27, y = .45, pr = 10, load, props = [], outB = .1, outF = .1, base = 0, view, side = 'R', x = 0, smz, ...r }) => mk({
  n: 9, first: 'ecc', side, view: view || V(65, .72, 4.5), props, ld: load, ...r, A: {}, B: {},
  fix: (k, t) => {
    const u = sm(clamp(t / .6, 0, 1)), v = sm(clamp((t - .3) / .7, 0, 1)), lift = Math.sin(PI * clamp(t / .6, 0, 1)) * (mv === 'F' ? .12 : .07);
    const fz = mv === 'F' ? L(zb - .1, zf, u) : zf, bz = mv === 'F' ? zb : L(zf + .1, zb, u), st = mv === 'F' ? zb - .1 : zf, w = sm(clamp(t / .75, 0, 1));
    k.lR = ft(L(.1, outF, u), fz, 4, base + (mv === 'F' ? lift : 0), mv === 'F' ? 25 * lift : 0); k.lL = ball(L(.1, outB, u), bz, L(0, -56, sm(clamp((mv === 'F' ? t / .9 : t / .5), 0, 1))), mv === 'B' ? L(base, 0, u) + lift : 0);
    k.p = [x * v, L(base + .81, base + y, v), L(st + .02, 0, mv === 'F' ? w : v)]; if (t < .7) k.p[1] = Math.min(k.p[1], hipY(.03, (mv === 'F' ? bz - .06 : fz) - k.p[2], mv === 'F' ? .05 * t : base, .015)); k.pr = L(0, pr, v); k.nk = -k.pr * .4; if (smz !== undefined) k = pin(k, 'chest', T0, [null, null, smz]); return k;
  }
});
const walk = ({ load, lung = 1, ...r }) => { // เดินอยู่กับที่ เฟรม 4 ช่วงต่อรอบ
  const ph = t => { const f = (o) => { let u = (t + o) % 1; // u 0..0.5 เท้ายัน 0.5..1 แกว่ง
      if (lung) { if (u < .5) { const v = u / .5; return { z: L(.36, -.36, v), y: 0, fp: v < .55 ? 0 : -56 * sm((v - .55) / .45) }; } const v = (u - .5) / .5; return { z: L(-.36, .36, sm(v)), y: Math.sin(PI * v) * .11, fp: L(-56, 0, sm(clamp(v * 1.2, 0, 1))) }; }
      if (u < .55) { const v = u / .55; return { z: L(.2, -.2, v), y: 0, fp: v < .6 ? L(12, 0, clamp(v * 4, 0, 1)) : -35 * sm((v - .6) / .4) }; } const v = (u - .55) / .45; return { z: L(-.2, .2, sm(v)), y: Math.sin(PI * v) * .07, fp: L(-35, 12, sm(v)) }; };
    const R = f(.0), Lf = f(.5), c = Math.cos(4 * PI * t); return { p: [0, lung ? .62 - .165 * c : .795 - .012 * c, lung ? 0 : .0], pr: lung ? 8 + 3 * c : 2, sp: [0, 0, lung ? 0 : 4 * Math.cos(2 * PI * t)], nk: -3, lR: ball(.1, R.z + .1, R.fp, R.y), lL: ball(.1, Lf.z + .1, Lf.fp, Lf.y) }; };
  const N = 12, k = Array.from({ length: N }, (_, i) => { let q = ph(i / N); for (const l of [].concat(load)) q = merge(q, l.arm(q, i / N)); return q; }); return { first: 'con', mode: 'cycle', dur: lung ? 3.6 : 1.5, view: V(60, .75, 4.4), props: [].concat(load).flatMap(l => l.props || []), k, ...r };
};
const latL = ({ load, x = -.27, y = .47, pr = 30, z = -.2, props = [], hold = 0, cos: cs = 0, view }) => mk({ // แยกข้าง: hold=0 ก้าวออก, 1 ยืนกว้างอยู่แล้ว
  n: 9, first: 'ecc', side: 'R', view: view || V(20, .7, 4.5), props, ld: load, A: {}, B: {}, fix: (k, t) => {
    const u = hold ? 1 : sm(clamp(t / .55, 0, 1)), v = sm(clamp(hold ? t : (t - .25) / .75, 0, 1)), W = hold ? .5 : .5, lift = hold ? 0 : Math.sin(PI * clamp(t / .55, 0, 1)) * .08, oR = hold ? W : L(.1, .62, u), oL = hold ? W : .1 + .0;
    const px = hold ? L(0, x, v) : L(0, -.36, v), zH = z * v; const lx = oL + px - .073, hy = hipY(lx, zH + .03, cs ? .0 : 0, .012); k.p = [px, Math.min(L(hold ? hipY(W - .073, .03, 0, .015) : .81, y, v), hold && !cs ? 9 : 9), zH]; if (Math.abs(lx) > .2 || !hold) k.p[1] = Math.min(k.p[1], hy); k.pr = pr * v; k.nk = -pr * .4 * v; k.sp = [0, hold ? 0 : 0, 0];
    k.lR = ft(oR, -.03, cs ? 25 : 10, lift); k.lL = cs ? { h: [oL, 0, -.03], to: L(20, 60, v), fp: L(0, 55, v), kn: [.3, .6, 1] } : ft(oL, -.03, 5); return k;
  }
});
const stepUp = ({ H = .4, load, props, cross = 0, side = 0, smz, pr = 22, view, knee = 0, down = 0, zb = .1, ...r }) => mk({ // ขวาอยู่บนกล่องตลอด
  n: 9, side: 'R', first: down ? 'ecc' : 'con', view: view || V(65, .85, 4.8, 0, 8), props: [{ t: 'step', s: [.55, H, .42], p: side ? [-.24, 0, 0] : [0, 0, .24] }, ...(props || [])], ld: load, ...r, A: {}, B: {}, fix: (k, q) => {
    const t = down ? 1 - q : q, z1 = side ? -.03 : .2, xR = side ? .1 : .1, xs = side ? (cross ? -.05 : .0) : 0, off = side ? .22 : 0; // กล่องอยู่ขวามือเมื่อก้าวข้าง
    const y0 = H > .3 ? .76 : .78, y1 = H + .812, y = L(y0, y1, sm(t)), z0 = side ? -.12 : -.12; k.p = [side ? L(cross ? .16 : .12, -.1, sm(t)) : 0, y, L(z0, z1 + .02, sm(clamp(t * 1.15, 0, 1)))]; k.pr = pr * (1 - t) * Math.min(1, .75 + t) + 3; k.nk = -k.pr * .5;
    k.lR = ft(side ? .2 : .1, z1, side ? 4 : 4, H);
    const fy = Math.max(0, y - .80), lx = side ? L(cross ? .34 : .3, .02, sm(clamp(t * 1.2 - .2, 0, 1))) : .1, kz = side ? L(-.0, .05, t) : L(-.12, z1 - .02, sm(clamp((t - .25) / .75, 0, 1)));
    k.lL = ball(side ? lx : .1, kz + .1, -28 * Math.sin(PI * clamp(t * 1.1, 0, 1)) * (t < .95 ? 1 : 0), Math.min(fy + .02 * Math.sin(PI * t), H + (knee ? .22 * t : .03)) + (!side ? .06 * Math.sin(PI * clamp((t - .35) / .65, 0, 1)) : 0));
    if (cross) { k.lL = ball(L(.3, .0, sm(clamp((t - .3) / .7, 0, 1))), .08 - .12 * Math.sin(PI * t), -25 * Math.sin(PI * t), Math.min(fy, H)); k.lR = ft(L(.2, .2, t), .02, 0, H); k.p[0] = L(.22, -.1, sm(t)); }
    if (smz !== undefined) k = pin(k, 'chest', T0, [null, null, smz]); return k;
  }
});
const footBench = (z = -.72) => [benchX(z)], bulg = o => lunge({ zf: .3, zb: -.65, yb: .5, y: .46, ...o, fix: (k, t) => { k.lL = { b: [.1, .485, -.7], fp: -152 + 4 * t, to: 0, kn: [0, -.3, 1] }; if (o.fix) return o.fix(k, t); return k; }, props: [...footBench(-.72), ...(o.props || [])] });
const lunges = {
  'f-barbell-split-squat': () => lunge({ load: LD.back() }), 'd-split-squat': () => lunge({ load: LD.db() }),
  'm-smith-split-squat': () => lunge({ load: LD.back(noBar), pr: 5, smz: -.06, props: SM(-.06), view: V(55, .85, 4.7) }),
  'm-cable-split-squat': () => lunge({ load: [{ props: [{ t: 'dhandle', s: 'L' }], arm: k => ({ aL: { u: [.1, -1, .35], f: [0, -.75, .8], th: [0, .8, .75] } }) }, LD.hips('R')], props: cableLow(1.15, 'handL', .12, .15), view: V(65, .75, 4.6, .2) }),
  'd-front-foot-elevated-split-squat': () => lunge({ load: LD.db(), fyF: .12, y: .46, props: [{ t: 'step', s: [.34, .12, .42], p: [-.1, 0, .42] }] }),
  'f-barbell-forward-lunge': () => stepL({ mv: 'F', load: LD.back() }), 'f-barbell-reverse-lunge': () => stepL({ mv: 'B', load: LD.back() }),
  'd-forward-lunge': () => stepL({ mv: 'F', load: LD.db() }), 'd-reverse-lunge': () => stepL({ mv: 'B', load: LD.db() }),
  'm-smith-reverse-lunge': () => stepL({ mv: 'B', load: LD.back(noBar), pr: 24, zf: .16, zb: -.42, smz: .02, props: SM(.02), view: V(55, .85, 4.7) }),
  'd-deficit-reverse-lunge': () => stepL({ mv: 'B', load: LD.db(), base: .12, y: .40, pr: 30, props: [{ t: 'step', s: [.5, .12, .42], p: [0, 0, .42] }] }),
  'd-curtsy-lunge': () => stepL({ mv: 'B', load: LD.goblet(), outB: -.24, zf: .16, zb: -.28, y: .5, pr: 16, x: -.05, view: V(25, .7, 4.4) }),
  'f-curtsy-lunge': () => stepL({ mv: 'B', load: LD.plate({ rad: .14 }), outB: -.24, zf: .16, zb: -.28, y: .5, pr: 16, x: -.05, view: V(25, .7, 4.4) }),
  'f-barbell-walking-lunge': () => walk({ load: LD.back() }), 'd-walking-lunge': () => walk({ load: LD.db() }),
  'f-barbell-lateral-lunge': () => latL({ load: LD.back(), pr: 34 }), 'd-lateral-lunge': () => latL({ load: LD.goblet() }),
  'd-cossack-squat': () => latL({ load: LD.goblet(), hold: 1, cos: 1, y: .36, x: -.29, z: -.2, pr: 28 }), 'f-cossack-squat': () => latL({ load: LD.plate({ rad: .14 }), hold: 1, cos: 1, y: .36, x: -.29, z: -.2, pr: 28 }),
  'f-barbell-bulgarian-split-squat': () => bulg({ load: LD.back() }), 'd-bulgarian-split-squat': () => bulg({ load: LD.db() }),
  'd-bulgarian-split-squat-glute': () => bulg({ load: LD.db({ w: .2 }), zf: .4, z: -.04, pr: 42, prT: 20, y: .48 }),
  'm-smith-bulgarian-split-squat': () => bulg({ load: LD.back(noBar), pr: 16, zf: .3, props: SM(-.02), view: V(55, .85, 4.7), fix: k => pin(k, 'chest', T0, [null, null, -.02]) }),
  'f-barbell-step-up': () => stepUp({ load: LD.back() }), 'd-step-up': () => stepUp({ load: LD.db() }),
  'm-smith-step-up': () => stepUp({ load: LD.back(noBar), smz: .12, pr: 14, props: SM(.12), H: .35, view: V(55, .95, 5) }),
  'm-cable-step-up': () => stepUp({ load: [{ props: [{ t: 'dhandle', s: 'L' }], arm: k => ({ aL: { u: [.1, -1, .4], f: [0, -.8, .7], th: [0, .7, .8] } }) }, LD.hips('R')], H: .35, props: cableLow(1.25, 'handL', .12, .15), view: V(65, .85, 5, .3) }),
  'd-lateral-step-up': () => stepUp({ load: LD.db({ w: .2 }), H: .3, side: 1, view: V(25, .8, 4.6) }), 'd-crossover-step-up': () => stepUp({ load: LD.db1({ s: 'L' }), H: .2, side: 1, cross: 1, view: V(20, .8, 4.5) }),
  'd-step-down': () => mk({ side: 'R', first: 'ecc', view: V(60, .8, 4.6), props: [{ t: 'step', s: [.5, .22, .34], p: [-.05, 0, -.02], c: 'wood' }], A: { p: [.05, 1.03, 0], lR: ft(.02, -.03, 4, .22), lL: { h: [.1, .22, .16], to: 4, fp: 8 } }, B: { p: [.04, .8, -.12], pr: 20, nk: -8, lL: { h: [.1, .015, .22], fp: 15 } }, ld: LD.goblet() }),
};
const ALL = [squats,lunges];
export const A = Object.assign({}, ...ALL);
export const specs = ids => Object.fromEntries((ids || Object.keys(A)).filter(i => A[i]).map(i => [i, A[i]()]));
