// ท่าแกนกลางลำตัว / คอ / ท่ารวม (m_core d_core f_kb_core ที่ไม่ได้อยู่ใน anim_lower.js)
const D = Math.PI / 180, { sin, cos, sqrt, hypot, asin } = Math;
// ---- โครงร่างและตัวช่วยชุดเดียวกับ anim_lower.js (มุมเป็นองศา) ----
const { fk, at, rx, ry, app, mul, O, L, len, sub, add, unit, dot, pin, solve, sjoint, far, armY, sitY, shoulder, RCH, RCN } = (() => {
  const RD = Math.PI / 180, PI = Math.PI, cos = d => Math.cos(d * RD), sin = d => Math.sin(d * RD), sm = t => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), app = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const rx = d => [[1, 0, 0], [0, cos(d), -sin(d)], [0, sin(d), cos(d)]], ry = d => [[cos(d), 0, sin(d)], [0, 1, 0], [-sin(d), 0, cos(d)]], rz = d => [[cos(d), -sin(d), 0], [sin(d), cos(d), 0], [0, 0, 1]];
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => add(a, b, -1), len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return a.map(v => v / l); };
  const L = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;
  const PV = { pelvis: [0, .824, -.0167], lum: [0, .9566, -.0186], tho: [0, 1.0554, -.0188], chest: [0, 1.205, -.0556], neck: [0, 1.3871, -.0324], head: [0, 1.491, -.0247] };
  function fk(k) {
    const [fl, si, ro] = k.sp || [0, 0, 0], part = w => mul(mul(ry(ro * w), rx(fl * w)), rz(si * w)), nk = w => mul(mul(rz((k.ns || 0) * w), ry((k.nr || 0) * w)), rx((k.nk || 0) * w)), Q = {}, W = {};
    Q.pelvis = mul(mul(ry(k.py || 0), rx(k.pr || 0)), rz(k.pl || 0)); W.pelvis = k.p || [0, .815, 0];
    const go = (n, p, r) => { W[n] = add(W[p], app(Q[p], sub(PV[n], PV[p]))); Q[n] = mul(Q[p], r); }; go('lum', 'pelvis', part(.35)); go('tho', 'lum', part(.35)); go('chest', 'tho', part(.3)); go('neck', 'chest', nk(.5)); go('head', 'neck', nk(.5));
    return { Q, W, at: (s, p) => add(W[s], app(Q[s], sub(p, PV[s]))), dir: (s, v) => app(Q[s], v) };
  }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], RCH = .612, RCN = .617; // ไหล่จริง -> กลางกำมือ เมื่อศอกงอราว 12-15 (เหยียดสุด .621) / RCN = จับขนานลำตัว IK ข้อมือไม่นิ่งช่วงศอก 15-30
  const SG = { R: -1, L: 1 }, O = (s, w) => [w[0] * SG[s], w[1], w[2]], at = (k, s, p) => fk(k).at(s, p), shoulder = (k, s = 'L') => at(k, 'chest', [.155 * SG[s], 1.333, -.034]);
  const pin = (k, s, pt, to) => { const w = at(k, s, pt); k.p = k.p.map((v, i) => to[i] == null ? v : v + to[i] - w[i]); return k; }; // เลื่อนตัวให้จุดบนตัวอยู่ที่ to
  const solve = (f, a, b) => { let fa = f(a); for (let i = 0; i < 40; i++) { const m = (a + b) / 2, v = f(m); if ((v > 0) === (fa > 0)) { a = m; fa = v; } else b = m; } return (a + b) / 2; };
  const sjoint = (k, s, u, sh = [0, 0]) => { const g = SG[s], F = fk(k), C = F.Q.chest, e = Math.acos(clamp(dot(u, app(C, [0, -1, 0])), -1, 1)) / RD, el = Math.max(0, e - 25) * .16 + (sh[0] || 0), pro = Math.max(-.6, dot(u, app(C, [0, 0, 1]))) * 12 * Math.min(1, e / 60) + (sh[1] || 0), up = Math.max(0, e - 30) * .33, a = app(mul(ry(-g * pro), rz(g * el)), [.1271 * g, .0152, -.07]), b = app(mul(ry(-g * pro * .8), rz(g * (el * .2 + up))), [.0113 * g, -.0302, .013]); return add(F.at('chest', [.0169 * g, 1.3484, .0226]), app(C, add(a, b))); };
  const far = (k, h, sh, s = 'L', r = RCH) => { let w = O(s, h), S = shoulder(k, s); for (let i = 0; i < 6; i++) { const u = unit(sub(w, S)); S = sjoint(k, s, u, sh); w = add(S, unit(sub(O(s, h), S)), r); } return O(s, w); }; // จุดมือเมื่อแขนเหยียดไปทาง h
  const armY = (k, g, z, up = -1, sh, r = RCH, s = 'L') => { let S = shoulder(k, s), y = S[1] + up * r; const x = g * SG[s]; for (let i = 0; i < 8; i++) { S = sjoint(k, s, unit(sub([x, y, z], S)), sh); y = S[1] + up * Math.sqrt(Math.max(.02, r * r - (x - S[0]) ** 2 - (z - S[2]) ** 2)); } return [g, y, z]; };
  const armZ = (k, g, y, sh, s = 'L', r = RCH) => { let S = shoulder(k, s), z = S[2] + r; const x = g * SG[s]; for (let i = 0; i < 8; i++) { S = sjoint(k, s, unit(sub([x, y, z], S)), sh); z = S[2] + Math.sqrt(Math.max(.02, r * r - (x - S[0]) ** 2 - (y - S[1]) ** 2)); } return [g, y, z]; };
  const sitY = pr => { const T = [[-60, .101], [-45, .094], [-30, .085], [-20, .078], [-10, .069], [0, .061], [10, .055], [20, .053], [40, .049]]; const i = clamp(T.findIndex(q => q[0] >= pr), 1, 8) || 8, [a, b] = [T[i - 1], T[i]]; return L(a[1], b[1], clamp((pr - a[0]) / (b[0] - a[0]), 0, 1)) - .002; };
  return { fk, at, rx, ry, app, mul, O, L, len, sub, add, unit, dot, pin, solve, sjoint, far, armY, sitY, shoulder, RCH, RCN };
})();
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1))), cdir = (k, w) => app(fk(k).Q.chest, w);
const PALM = .543, SUPP = { p: [0, .115, 0], pr: -88.5, sp: [-3, 0, 0], nk: -9 }, matY = pr => .012 + sitY(pr) - .02 * Math.max(0, -sin(pr * 3 * D));
// เติมเฟรมย่อยด้วยเส้นโค้งไม่พุ่งเลย (monotone) ให้มือ/เท้าที่ยันพื้นไม่หลุดเป้าระหว่างคีย์เฟรม
const glide = (ks, n = 4, fix = k => k) => {
  const F = []; ks.forEach((k, i) => { const z = F[i - 1] || {}, o = {}; for (const q of ['p', 'pr', 'py', 'pl', 'sp', 'nk', 'nr']) o[q] = k[q] ?? z[q] ?? (q === 'sp' ? [0, 0, 0] : 0); for (const s of ['R', 'L']) for (const g of ['a', 'l']) o[g + s] = { ...(z[g + s] || {}), ...(k[g] || {}), ...(k[g + s] || {}) }; if (k.q || z.q) o.q = { ...(z.q || {}), ...k.q }; F.push(o); });
  const DR = new Set(['th', 'el', 'fd', 'u', 'f', 't', 's', 'kn']), go = (get, i, t) => { const a = get(F[i]), b = get(F[i + 1]); if (typeof a === 'number') { const S = j => j < 0 || j > F.length - 2 ? 0 : get(F[j + 1]) - get(F[j]), m = (x, y) => x * y <= 0 ? 0 : 2 * x * y / (x + y), d = S(i), m0 = m(S(i - 1), d), m1 = m(d, S(i + 1)), t2 = t * t, t3 = t2 * t; return a + d * (3 * t2 - 2 * t3) + m0 * (t3 - 2 * t2 + t) + m1 * (t3 - t2); } if (Array.isArray(a)) return a.map((_, j) => go(f => get(f)?.[j] ?? a[j], i, t)); if (a && typeof a === 'object') { const o = {}; for (const q of Object.keys(a)) o[q] = DR.has(q) ? nrm(go(f => (f = get(f)?.[q]) && nrm(f), i, t)) : go(f => get(f)?.[q] ?? a[q], i, t); return o; } return a; };
  const R = []; for (let i = 0; i < F.length - 1; i++) for (let j = 0; j < n; j++) R.push(fix(go(f => f, i, j / n), i + j / n)); R.push(fix(go(f => f, F.length - 2, 1), F.length - 1)); return R;
};
// มือที่หลุดระยะแขนระหว่างทาง: ดึงเป้าเข้ามาให้แขนตรงพอดี
const inReach = (k, r = .616) => { for (const s of ['R', 'L']) { const a = k['a' + s], w = O(s, a.h); let S = shoulder(k, s); for (let i = 0; i < 5; i++) S = sjoint(k, s, unit(sub(w, S)), a.sh); const d = len(sub(w, S)); if (d > r) k['a' + s] = { ...a, h: O(s, add(S, sub(w, S), r / d)) }; } return k; };
const nrm = v => { const l = hypot(...v) || 1; return v.map(x => x / l); };
const perp = (t, f) => { f = nrm(f); const d = t[0] * f[0] + t[1] * f[1] + t[2] * f[2]; return nrm(t.map((x, i) => x - f[i] * d)); };
const arm = (u, f, th, o) => ({ u, f, th: perp(th, f), ...o }); // แขนตามทิศ + นิ้วโป้งตั้งฉากปลายแขน
const mv = (v, d) => v.map((x, i) => x + (d[i] || 0));
const body = (p, pr = 0) => { const c = cos(pr * D), s = sin(pr * D), loc = (x, y, z) => [x, p[1] + y * c - z * s, p[2] + y * s + z * c]; return { p, pr, loc, sho: (x, a, f) => loc(x, .518 + a, -.034 + f), dir: (x, a, f) => [x, a * c - f * s, a * s + f * c], S: loc(.155, .518, -.034) }; };
const PRO = [-1, 0, 0], SUP = [1, 0, 0], NEU = [0, 0, 1], BK = [0, 0, -1], UP = [0, 1, 0];
const v = (yaw, y = .85, d = 3.8, z = 0, pitch = 8, x = 0) => ({ yaw, pitch, at: [x, y, z], d });
const FEET = { h: [.1, 0, -.03] }, HIP = { th: [-.54, .61, .59], fd: [-.06, -.72, .69], el: [1, .1, -.6], g: .6 };
const hipHand = b => ({ ...HIP, h: b.loc(.143, .137, .047) });
const con = (view, props, k, o) => ({ first: 'con', view, props, k, ...o }), ecc = (view, props, k, o) => ({ first: 'ecc', view, props, k, ...o });
const tower = (p, h) => ({ t: 'tower', p, h });
const cab = (from, to, o) => ({ t: 'cable', from, to, ...o });
const uno = (from, tw, h) => [tower(tw, h), cab(from, 'handR'), { t: 'dhandle', s: 'R' }];
const front = (y, z, att) => { const o = att.t === 'rope' || att.t === 'vhandle' ? { o: att.o } : {}; return [tower([0, 0, z + .1], Math.max(1.3, y + .1)), cab([0, y, z], 'hands', o), att]; };
const ropeTo = (from, h) => ({ t: 'rope', o: nrm(from.map((x, i) => x - (i ? h[i] : 0))).map(x => +(x * .13).toFixed(3)) });
const base = b => ({ p: b.p, pr: b.pr, sp: b.sp || [0, 0, 0], ...(b.l ? { l: b.l } : {}) });
const stand = (pr = 0, o = {}) => { const s = sin(pr * D), b = body([0, .812 - Math.max(0, pr - 12) * .0012 - (o.dip || 0), -.17 * s - (o.dip || 0) * .3], pr); b.l = o.l || { h: [o.w || .1, 0, -.03], to: 8 }; b.props = []; b.nk = pr > 25 ? -pr * .35 : 0; return b; };
const sit = (pr = 0, h = .43, o = {}) => { const b = body([0, h + sitY(pr), 0], pr); b.h = h; b.l = { h: [o.w || .13, 0, o.fz || .43], to: 8 }; b.props = o.seat === 0 ? [] : [{ t: 'bench', h, p: [0, 0, -.2] }]; b.nk = pr > 25 ? -pr * .4 : 0; return b; };
const SH = { t: [0, -1, 0], s: [0, -.06, -1], fp: -56 };
const halfKneel = (pr = 4) => { const b = body([0, .455, -.02], pr); b.l = null; b.lr = { lR: { t: [0, -1, -.06], s: [0, -.03, -1], fp: -56 }, lL: { h: [.1, 0, .4], to: 4 } }; b.props = [{ t: 'mat' }]; return b; };
const kneel = (pr = 2) => { const b = body([0, .455, 0], pr); b.l = { ...SH, t: [.12, -1, 0] }; b.props = [{ t: 'mat', p: [0, .004, -.2] }]; return b; };
const BENCHY = .105;
function machine(h, inc = 82, o = {}) { const b = body([0, h + .1, .085], inc - 90 + 2); b.sp = [0, 0, 0]; b.l = { h: [.17, 0, .45], to: 10 }; b.h = h; b.props = [{ t: 'bench', h, inc, back: o.back || .8, seat: .38, st: 4 }]; if (o.stack !== 0) b.props.push({ t: 'stack', p: [0, 0, -.72], h: 1.6, lift: o.lift ?? .3 }); return b; }
function levers(a, c, { up = 1, len = .75, x, m = 1, post = -.55, back, fwd, s = 'R' } = {}) { // a,c = จุดมือเริ่ม/จบ [out,y,z]
  const dy = c[1] - a[1], dz = c[2] - a[2], L = hypot(dy, dz) || 1; let n = [dz / L, -dy / L]; if (fwd ? n[1] < 0 : back ? n[1] > 0 : (n[0] < 0) === (up > 0)) n = n.map(q => -q); const r = sqrt(Math.max(.02, len * len - L * L / 4)), X = x ?? (a[0] + c[0]) / 2 + .1, sx = s === 'R' ? -1 : 1;
  const pv = [sx * X, (a[1] + c[1]) / 2 + n[0] * r, (a[2] + c[2]) / 2 + n[1] * r], P = [{ t: 'lever', piv: pv, to: 'hand' + s, m }];
  P.push({ t: 'beam', a: pv, b: [sx * .3, pv[1], post], sq: 1, w: .05, m }, { t: 'beam', a: [sx * .3, 0, post], b: [sx * .3, Math.max(pv[1], .4), post], sq: 1, w: .06, m }, { t: 'beam', a: [-.3, Math.max(pv[1], .4), post], b: [.3, Math.max(pv[1], .4), post], sq: 1, w: .06 }, { t: 'beam', a: [-.3, .03, post], b: [.3, .03, post], sq: 1, w: .06 }, { t: 'beam', a: [0, .03, post], b: [0, .03, .3], sq: 1, w: .06 }); return P;
}
const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const POST = { h: [.17, 0, -.03], to: 10 };

// ---- เคเบิลครันช์: แขนล็อกกับอก (fr:1) ลำตัวม้วนจากเอว ----
// แขนล็อกกับหัว (temple) หรือหน้าไหปลาร้า (collar) เชือกแตกสองข้างหัว/คอ ปมเชือก x:kn อยู่นอกผิวกายทุกเฟส
const TEMPLE = { on: 'head', at: [.118, 1.565, .03], th: [.7, -.5, -.6], el: [.55, -.35, 1] }, COLLAR = { on: 'chest', at: [.12, 1.41, .1], th: [0, .35, -.95], el: [.7, -1, .1], kn: [0, 1.47, -.17] };
function crunch(b, vw, tw, from, hold, { fl = 45, ro = 0, nk = 12, p1 = b.p, pr1 = b.pr, kd = .3, k0 = {}, nr = 0 } = {}) {
  return con(vw, [...b.props, tw, cab(from, 'x:kn'), { t: 'rope', from: 'x:kn', o: [0, 0, 0] }], seq(5, t => {
    const k = { ...base(b), p: L(b.p, p1, t), pr: L(b.pr, pr1, t), sp: L([-10, 0, 0], [fl, 0, ro], t), nk: L(0, nk, t), nr: L(0, nr, t), ...k0 }; if (hold.y) k.p[1] = hold.y(k.pr);
    const H = s => O(s, at(k, hold.on, O(s, hold.at))), c = lerp(O('R', H('R')), H('L'), .5), kn = hold.kn ? at(k, 'chest', hold.kn) : add(c, unit(sub(from, c)), kd);
    for (const s of ['R', 'L']) k['a' + s] = { h: H(s), th: O(s, cdir(k, O(s, hold.th))), el: O(s, cdir(k, O(s, hold.el))) };
    return { ...k, x: { kn } };
  }));
}
// ---- เดิน (cycle) ----
function walk(vw, props, hands, o = {}) {
  const st = z => ({ h: [.09, 0, z], fp: z > .2 ? 14 : 0, to: 6 }), off = { h: [.09, .055, -.27], fp: -22, to: 6 }, sw = { h: [.09, .07, 0], fp: -14, to: 6 }, K = (y, q) => ({ p: [0, y, 0], pr: 2, ...hands(q) });
  return { first: 'con', mode: 'cycle', dur: 2.2, view: vw, props, k: [{ ...K(.79, 1), lR: st(.24), lL: off }, { ...K(.8, 0), lR: st(0), lL: sw }, { ...K(.79, -1), lR: off, lL: st(.24) }, { ...K(.8, 0), lR: sw, lL: st(0) }], ...o };
}
const HANG = { u: [.16, -1, 0], f: [.06, -1, .1], th: [0, .1, 1] }, swing = q => ({ u: [.14, -1, -q * .3], f: [.1, -1, -q * .3 + .2], th: [0, .2, 1], g: .35 });
const SIDE = { side: 'R', both: ['rectus_abdominis', 'gluteus'] };
// ---- สองมือกุมด้ามเดียว: จุด c (โลก) มือซ้ายบน มือขวาล่าง ----
const duoHands = (c, ax = [0, 1, 0], el = [.8, -.8, -.2], gap = .05) => { const a = nrm(ax); return { aR: { h: [-(c[0] - a[0] * gap), c[1] - a[1] * gap, c[2] - a[2] * gap], th: [-a[0], a[1], a[2]], el }, aL: { h: [c[0] + a[0] * gap, c[1] + a[1] * gap, c[2] + a[2] * gap], th: [a[0], a[1], a[2]], el } }; };
// สองมือเหยียดตรงไปทาง d (จากกลางอก) ไกลสุดที่ทั้งสองข้างยังถึง
const squareTo = (k, d) => solve(ro => { const q = { ...k, sp: [k.sp[0], k.sp[1], ro] }, w = add(at(q, 'chest', [0, 1.333, -.034]), nrm(d), .55); return len(sub(w, shoulder(q, 'R'))) - len(sub(w, shoulder(q, 'L'))); }, -55, 55); // หมุนอกให้ตรงแนวมือ ศอกสองข้างจึงเท่ากัน
const duoOut = (k, d, ax, el, gap, r = RCH) => { const m = at(k, 'chest', [0, 1.333, -.034]), u = nrm(d), h = t => duoHands(add(m, u, t), ax, el, gap), ok = t => ['R', 'L'].every(s => { const w = O(s, h(t)['a' + s].h); let S = shoulder(k, s); for (let i = 0; i < 5; i++) S = sjoint(k, s, unit(sub(w, S)), [0, 0]); return len(sub(w, S)) <= r; }); let a = .2, b = .75; for (let i = 0; i < 24; i++) { const q = (a + b) / 2; ok(q) ? a = q : b = q; } return h(a); };
const handle = (from, th) => [tower([from[0] + Math.sign(from[0]) * .06, 0, from[2]], Math.max(1.5, from[1] + .12)), cab(from, 'hands'), { t: 'straight', len: .26, lvl: 0 }];
// ไม้ถือ straight วางตามแนวมือซ้าย-ขวาเอง
function chop(y, d0, d1, k0, k1, { ro = 34, py = 8, legs = { h: [.24, 0, -.03], to: 14 }, vw = v(22, .95, 4.1, 0, 8, -.25) } = {}) { // d = [มุมขวา(-)/ซ้าย(+), มุมขึ้น(+)/ลง(-)]
  const from = [-1.05, y, .15]; return con(vw, handle(from), seq(7, t => {
    const q = 2 * t - 1, k = { p: L(k0.p, k1.p, t), pr: L(k0.pr || 0, k1.pr || 0, t), py: py * q, sp: [L(k0.fl || 0, k1.fl || 0, t), 0, ro * q], l: legs }, a = L(d0[0], d1[0], t) * D, e = L(d0[1], d1[1], t) * D;
    const d = [sin(a) * cos(e), sin(e), cos(a) * cos(e)]; k.sp[2] = squareTo(k, d); return { ...k, ...duoOut(k, d, perp([0, 1, 0], d), [1, -.5, -.2], .045, .606) }; // ด้ามตั้งฉากแขน แขนสองข้างจึงยาวเท่ากัน
  }), { side: 'L', both: ['rectus_abdominis', 'serratus_anterior', 'deltoid', 'gluteus', 'quadriceps'] });
}
function pallof(b) { const S = b.S, y = S[1] - .1, c0 = [0, y, S[2] + .2]; return con(v(30, b.p[1] + .25, 3.9, .1, 8, -.25), [...b.props, ...handle([-1.05, y, S[2] + .2])], [{ ...base(b), ...(b.lr || {}), ...duoHands(c0, [0, 1, 0], [1, -.7, -.3]) }, duoOut(base(b), [0, -.05, 1], [0, 1, .05], [1, -.7, 0], .05, .604)]); }

// ---- แคปเทนแชร์: ไหล่นิ่ง เชิงกรานม้วน ----
function captain(l1, { pr1 = -30, fl = 32, ro = 0, cyc } = {}) {
  const a = body([0, 1.0, .02], 0), S = a.S, c = body([0, 0, 0], pr1), off = c.loc(0, .30, 0), p1 = [0, a.p[1] + .30 - off[1] + .012, .02 - off[2] - .01], y = S[1] - .285;
  const arms = { h: [.21, y + .06, S[2] + .29], th: [0, 1, .12], el: [.25, -1, -.5], sh: [5, 0] };
  const props = [{ t: 'pad', s: [.34, .62, .07], p: [0, 1.32, -.142] }, { t: 'pad', s: [.09, .06, .32], p: [.215, y - .06, S[2] + .12], m: 1 }, { t: 'cyl', ax: 'y', p: [.21, y + .06, S[2] + .29], w: .15, rad: .0165, c: 'pad', m: 1 }, { t: 'beam', a: [.215, y - .1, -.24], b: [.215, y - .1, S[2] + .3], sq: 1, w: .045, m: 1 }, { t: 'beam', a: [.21, y - .1, S[2] + .29], b: [.21, y + .0, S[2] + .29], w: .014, m: 1 }, { t: 'beam', a: [.3, 0, -.26], b: [.3, 1.62, -.26], sq: 1, m: 1 }, { t: 'beam', a: [-.3, 1.3, -.26], b: [.3, 1.3, -.26], sq: 1 }, { t: 'beam', a: [.215, y - .1, -.26], b: [.3, y - .1, -.26], sq: 1, w: .045, m: 1 }, { t: 'beam', a: [.3, .03, -.5], b: [.3, .03, .45], sq: 1, m: 1 }];
  const L = { t: [.05, -1, .04], s: [.03, -1, -.04], fp: -25 }, k0 = { p: a.p, pr: 0, sp: [0, 0, 0], a: arms, lR: L, lL: L }, up = s => ({ p: p1, pr: pr1, py: 0, pl: 0, sp: [fl, 0, ro * s], lR: { ...l1, t: [l1.t[0] + ro * s * .013, l1.t[1], l1.t[2]] }, lL: { ...l1, t: [l1.t[0] - ro * s * .013, l1.t[1], l1.t[2]] } });
  return cyc ? { ...con(v(35, 1.05, 4), props, [k0, up(1), k0, up(-1)]), mode: 'cycle', dur: 5 } : con(v(52, 1.05, 4), props, [k0, up(0)]);
}

// ---- คอ: จุดหมุนฐานคอ ----
// อุปกรณ์ติดหัว: จุด pt (พิกัดยืนปกติ) หมุนตามกระดูกหัว
const eul = M => [Math.atan2(-M[1][2], M[2][2]) / D, asin(Math.max(-1, Math.min(1, M[0][2]))) / D, Math.atan2(-M[0][1], M[0][0]) / D];
const onHead = (k, pt) => [...at(k, 'head', pt), ...eul(fk(k).Q.head)];
const BANDN = 14, BAND = seq(BANDN + 1, t => t * 360).slice(0, BANDN); // สายรัดรอบหน้าผาก-ท้ายทอย เป็นวงรีแนบกะโหลก
const strapX = k => { const o = {}, Q = fk(k).Q.head; BAND.forEach((a, i) => { const e = [.0785 * sin(a * D), 1.587, -.0185 + .0965 * cos(a * D)], n = Math.atan2(sin(a * D) / .0785, cos(a * D) / .0965) / D; o['b' + i] = [...at(k, 'head', e), ...eul(mul(Q, ry(n)))]; }); return o; };
const STRAP = BAND.map((_, i) => ({ t: 'box', s: [.043, .035, .007], on: 'x:b' + i, c: 'pad', rad: .002 }));
function neck(b, vw, q0, q1, { cable, back, hands }) { // q = มุมก้ม(+)/แหงน(-)
  const B = at(base(b), 'neck', [0, 1.387, -.0324]), pt = back ? [0, 1.585, -.143] : [0, 1.598, .106], bar = back ? [0, 1.585, -.175] : [0, 1.598, .137], P = [];
  if (cable) P.push(tower([0, 0, cable.z + .06 * Math.sign(cable.z)], 1.75), cab([0, cable.y, cable.z], 'x:ring'), ...STRAP);
  else P.push({ t: 'pad', s: [.2, .09, .055], on: 'x:pad' }, { t: 'beam', a: [B[0] - .2, B[1], B[2]], b: 'x:armR', w: .016 }, { t: 'beam', a: [B[0] + .2, B[1], B[2]], b: 'x:armL', w: .016 }, { t: 'beam', a: 'x:armR', b: 'x:armL', w: .016 }, { t: 'beam', a: [-.2, B[1], B[2]], b: [-.42, B[1], B[2]], w: .02, m: 1 }, { t: 'beam', a: [-.42, .03, B[2]], b: [-.42, B[1] + .04, B[2]], sq: 1, w: .05, m: 1 }, { t: 'beam', a: [-.42, .03, B[2]], b: [.42, .03, B[2]], sq: 1, w: .05 });
  return con(vw, [...b.props, ...P], seq(5, t => { const k = { ...base(b), sp: [0, 0, 0], nk: L(q0, q1, t), a: hands }; k.x = cable ? { ...strapX(k), ring: at(k, 'head', [0, 1.587, cable.z > 0 ? .08 : -.117]) } : { pad: onHead(k, pt), armR: at(k, 'head', [-.2, ...bar.slice(1)]), armL: at(k, 'head', [.2, ...bar.slice(1)]) }; return k; }));
}
const THIGH = { h: [.13, .565, .22], th: [-1, 0, 0], fd: [0, -.15, 1], g: .1, el: [1, -.2, -.5] }, EDGE = { h: [.17, .43, -.02], th: [0, .1, 1], el: [.5, 0, -1], g: .9 };
const seatNeck = () => { const b = sit(0); return b; };
const GRIPS = (b, y = .78, z = .3) => { b.props.push({ t: 'cyl', ax: 'y', p: [.2, y, z], w: .16, rad: .0165, c: 'pad', m: 1 }, { t: 'beam', a: [.2, .03, z], b: [.2, y - .08, z], w: .018, m: 1 }, { t: 'beam', a: [-.2, .03, z], b: [.2, .03, z], sq: 1, w: .05 }); return { h: [.2, y, z], th: [0, 1, 0], el: [.4, -1, -.3] }; };
function neckSide(cable) { // คอเอียงข้าง (ns = องศาเอียงคอ)
  const b = seatNeck(), B = [0, b.p[1] + .60, -.03], F = k => cable ? { ...strapX(k), ring: at(k, 'head', [-.0795, 1.587, -.0185]) } : { pad: onHead(k, [.105, 1.595, -.018]), arm: at(k, 'head', [.137, 1.595, -.018]) };
  const P = cable ? [tower([-1.0, 0, -.045], 1.75), cab([-.94, 1.22, -.045], 'x:ring'), ...STRAP] : [{ t: 'pad', s: [.055, .1, .16], on: 'x:pad' }, { t: 'beam', a: 'x:arm', b: [.42, B[1] - .02, -.04], w: .018 }, { t: 'beam', a: [.42, .03, -.04], b: [.42, B[1] + .02, -.04], sq: 1, w: .06 }, { t: 'beam', a: [-.1, .03, -.04], b: [.42, .03, -.04], sq: 1, w: .05 }];
  const h = cable ? { ...EDGE, h: [.18, .448, -.02] } : GRIPS(b); b.props.push(...P); return con(v(10, 1, 3.1), b.props, seq(5, t => { const k = { ...base(b), a: h, ns: L(22, -30, t) }; k.x = F(k); return k; }), { side: 'L' });
}

// ---- ลุกยืนตุรกี: แขนขวาตั้งฉากพื้นตลอด ----
function tgu(tool) {
  const R = { u: [0, 1, 0], f: [0, 1, 0], th: [-.2, 0, -1], el: [1, 0, .3] }, foot = { h: [.17, 0, .44], to: 10 };
  // ขาซ้าย: กำหนดความสูงเข่า/ข้อเท้าเหนือพื้น + ทิศบนพื้น (องศา 0 = หน้า 180 = หลัง)
  const legL = (k, q) => { const hy = at(k, 'pelvis', [.0734, .8234, -.0167])[1], d = (y, az) => { const c = sqrt(1 - y * y); return [c * sin(az * D), y, c * cos(az * D)]; }, C = x => Math.max(-.999, Math.min(.999, x)), ty = C((q.k - hy) / .405); return { t: d(ty, q.a), s: d(C((q.y - hy - ty * .405) / .352), q.b), fp: q.c }; };
  const far3 = (k, x, y) => solve(z => len(sub([x, y, z], sjoint(k, 'L', unit(sub([x, y, z], shoulder(k, 'L'))), [0, 0]))) - .524, shoulder(k, 'L')[2] + .1, -1.2); // มือซ้ายยันพื้นด้วยแขนตรง
  const P2 = { p: [0, matY(-20) + .022, 0], pr: -20, pl: -8, sp: [4, -6, 12], nk: 2 }, HX = .42, H = [HX, .05, far3(P2, HX, .05)], palm = q => ({ h: [H[0] + .079 * cos(q * D), .02, H[2] - .079 * sin(q * D)], th: [sin(q * D), 0, cos(q * D)], fd: [cos(q * D), 0, -sin(q * D)], el: [.3, .2, -1], g: 0 }), sup = palm(20);
  const plant = k => { const d = k => len(sub(H, sjoint(k, 'L', unit(sub(H, shoulder(k, 'L'))), [0, 0]))) - .524, f = q => pin({ ...k, pl: q, p: [...k.p] }, 'pelvis', [.0734, .8234, -.0167], [null, .456, null]); return f(solve(q => d(f(q)), -5, -75)); };
  const P3 = { p: [.03, .4, .03], pr: -44, py: 6, pl: -16, sp: [0, -6, 10], nk: 4 }; { const u = nrm([-.5, 1, .1]); P3.p = add(P3.p, sub(add(H, u, .524), sjoint(P3, 'L', u.map(x => -x), [0, 0]))); }
  const P4 = plant({ p: [.05, .457, -.05], pr: -20, py: 36, sp: [0, -20, 0], nk: 0 });
  const P1 = { p: [0, matY(-58) + .024, 0], pr: -58, pl: -10, sp: [14, -8, 16], nk: 6 }, k = [
    { ...SUPP, pl: 0, py: 0, nr: 0, lR: foot, q: { k: .087, y: .062, a: 22, b: 22, c: -10 }, aR: R, aL: { h: far(SUPP, [.62, .06, -.75], [0, 0]), th: [.7, 0, .7], fd: [.7, 0, -.7], g: 0, el: [.3, -.4, -.6] } },
    { ...P1, aL: { ...sup, h: [H[0] + .055, .03, H[2] + .04], el: [.4, -1, -.8] } },
    { ...P2, aL: sup }, { ...P3, q: { k: .2, y: .062, a: 22, b: 22, c: -10 }, aL: palm(0) }, { ...P4, q: { k: .052, y: .026, a: 10, b: -180, c: -56 }, aL: palm(-30) },
    { p: [0, .457, .0], pr: 2, pl: 0, py: 0, sp: [0, 0, 0], aL: { h: [.33, .5, .05], th: [0, .2, 1], fd: [.1, -1, .2], g: .2, el: [.5, 0, -1] } },
    { p: [0, .82, .46], pr: 0, lR: foot, q: { k: .417, y: .063, a: 0, b: -180, c: 0 }, aL: { h: [.26, .76, .5] } }];
  const fix = (k, i) => { if (i > 2 && i < 4) { const S = sjoint(k, 'L', unit(sub(H, shoulder(k, 'L'))), [0, 0]), d = sub(S, H); k.p = add(k.p, d, .524 / len(d) - 1); } if (i > 5 && i < 6) k.q.y += .13 * sin((i - 5) * Math.PI); if (i > 3 && i < 4) { k.q.a = 22; k.q.y += .07 * sin((i - 3) * Math.PI); } k.lL = legL(k, k.q); delete k.q; return k; }; // มือที่ยันอยู่กับที่ ขาไม่จมพื้น
  return con(v(-58, .8, 4.6, .05, 12), [{ t: 'mat', p: [0, .004, -.2] }, ...tool], glide(k, 5, fix), { side: 'R', both: ['rectus_abdominis', 'external_oblique', 'gluteus', 'quadriceps'] });
}
// ---- กังหันลม ----
const legTop = k => (['R', 'L'].map(s => { const f = k.l[s], q = f.to * (s === 'R' ? -1 : 1), a = O(s, [f.h[0], .0647, f.h[2]]); let y = .8; for (let i = 0; i < 4; i++) { const h = at({ ...k, p: [k.p[0], y, k.p[2]] }, 'pelvis', [.0734 * (s === 'R' ? -1 : 1), .8234, -.0167]); y += a[1] + sqrt(Math.max(.01, .749 ** 2 - (h[0] - a[0]) ** 2 - (h[2] - a[2]) ** 2)) - h[1]; } return y; })); // สูงสะโพกที่ขาแต่ละข้างเกือบตรง
const gaze = (k, w) => { let b = [1e9]; for (let nr = -70; nr <= 70; nr += 5) for (let nk = -35; nk <= 25; nk += 5) { const F = fk({ ...k, nr, nk }), d = dot(app(F.Q.head, [0, 0, 1]), unit(sub(w, F.at('head', [0, 1.55, .05])))), e = -d + (nr * nr + nk * nk) * 6e-6; if (e < b[0]) b = [e, nr, nk]; } return { nr: b[1], nk: b[2] }; };
const windmill = tool => { // ขาฝั่งถือเกือบตรง สะโพกดันไปฝั่งนั้น ตามองน้ำหนักตลอด
  const l = { R: { h: [.27, 0, .02], to: -18 }, L: { h: [.27, 0, .02], to: 48 } };
  return ecc(v(12, 1.02, 5), tool, seq(5, t => { const k = { p: [L(0, -.1, t), .8, L(0, -.11, t)], pr: L(0, 62, t), pl: 0, py: L(0, 38, t), sp: L([0, 0, 0], [4, 0, -66], t), l }; k.p[0] = solve(x => { const [a, b] = legTop({ ...k, p: [x, .8, k.p[2]] }); return a - b; }, -.2, .2); k.p[1] = Math.min(...legTop(k)); delete k.l; const S = shoulder(k, 'R'), top = armY(k, -S[0] + .02, S[2], 1, [0, 0], .616, 'R'); Object.assign(k, gaze(k, O('R', top))); const sl = shoulder(k, 'L');
    return { ...k, lR: l.R, lL: l.L, aR: { u: [.02, 1, 0], f: [0, 1, 0], th: [0, 0, -1], el: [1, 0, 0] }, aL: { u: [L(.2, .02, t), -1, .09], f: [L(.12, -.02, t), -1, .12], th: [0, 0, 1], g: .1 } }; }), { side: 'R', both: ['rectus_abdominis', 'biceps_femoris', 'semitendinosus', 'gluteus'] });
};

// ---- ท่ารวมดัมเบล ----
const RACK = S => ({ h: [.2, S[1] + .065, S[2] + .165], th: [0, .1, -1], el: [.4, -1, .5], sh: [0, 4], g: 1 }), TOP = b => ({ h: armY({ p: b.p, pr: b.pr }, .18, b.S[2] + .01, 1, [4, 0], RCN), th: [0, 0, -1], el: [.6, -.3, .9], sh: [4, 0] });
const SQ = { p: [0, .42, -.2], pr: 32 }, UPB = body([0, .81, 0], 0), LEGS = { h: [.17, 0, -.03], to: 18 };
function plankKit(dbs) { // แพลงก์สูงบนดัมเบล/พื้น เท้าอยู่ z=0
  const y = dbs ? .055 : .02, sh = [0, 6], A = [.118, .0325], P = t => ({ p: [0, A[0] + .751 * sin(t), A[1] + .751 * cos(t)], pr: 90 - t / D }), S = k => shoulder(k, 'L'), rch = k => dbs ? armY(k, .2, S(k)[2] + .03, -1, sh, RCN)[1] : armY(k, .2, S(k)[2], -1, sh, .503)[1] - .03; // PALM = ไหล่ถึงข้อมือเมื่อฝ่ามือวางราบ
  const t = solve(q => rch(P(q)) - y, .05, .6), lo = solve(q => S(P(q))[1] - y - .17, -.1, .5), mk = q => { const k = P(q); return body(k.p, k.pr); }, a = mk(t), c = mk(lo); return { a, c, hz: S(P(t))[2] + (dbs ? .03 : .08), y };
}
const FOOT = (o, z, fp = 0) => ({ b: [o, 0, z], fp, to: fp ? 0 : 12, kn: [0, fp ? -1 : .1, 1] });
function manMaker() {
  const { a, c, hz, y } = plankKit(1), H = { h: [.2, y, hz], th: [0, 0, 1], el: [.7, 0, -1], g: 1, sh: [0, 6] }, z = hz - .06, b = body([0, .81, z - .1], 0), wide = FOOT(.13, .02, -62), F = FOOT(.21, z + .02);
  const row = { h: [.19, a.S[1] - .16, a.S[2] - .12], th: [0, -.25, 1], el: [.15, 1, -.6] };
  return Object.assign(con(v(58, .9, 5, .55, 10), [{ t: 'db' }], glide([{ p: a.p, pr: a.pr, nk: -12, sp: [0, 0, 0], l: wide, a: H }, { p: c.p, pr: c.pr, a: { sh: [0, -6] } }, { p: a.p, pr: a.pr, a: H }, { aR: row }, { aR: H }, { aL: row }, { aL: H }, { p: [0, .42, z - .33], pr: 62, nk: -20, l: F, a: { ...H, el: [.8, 0, -1] } }, { p: [0, .74, z - .17], pr: 18, nk: -6, a: { h: [.25, .72, z - .05], el: [.4, 0, -1] } }, { p: b.p, pr: 0, nk: 0, a: RACK(b.S) }, { a: TOP(b) }], 4, k => inReach(k))), { tempo: [4, .5, 10, .5] });
}
function devilPress() {
  const { a, c, hz, y } = plankKit(1), H = { h: [.2, y, hz], th: [0, 0, 1], el: [.7, 0, -1], g: 1, sh: [0, 6] }, z = hz - .08, b = body([0, .795, z - .1], 0), F = { ...FOOT(.36, z + .04), to: 26, kn: [.55, .1, 1] };
  return Object.assign(con(v(58, .9, 5, .55, 10), [{ t: 'db' }], glide([{ p: c.p, pr: c.pr, nk: -14, l: FOOT(.13, .02, -62), a: { ...H, sh: [0, -6] } }, { p: a.p, pr: a.pr, a: H }, { p: [0, .5, z - .34], pr: 62, nk: -18, l: F, a: { ...H, h: [.13, .13, hz - .1] } }, { p: [0, .6, z - .33], pr: 56, a: { h: [.12, .40, z + .07], el: [1, 0, -.2] } }, { p: b.p, pr: 0, nk: 0, a: { h: [.18, b.S[1] - .02, b.S[2] + .5], th: [0, 1, .1], el: [1, -.4, 0] } }, { a: TOP(b) }], 4, k => inReach(k))), { tempo: [3, .5, 6, .5] });
}
function pullThrough() {
  const { a, hz } = plankKit(0), l = FOOT(.24, .02, -62), L = { h: [.2, .02, hz], th: [-1, 0, 0], fd: [0, 0, 1], g: 0, el: [1, .2, -.6], sh: [0, 6] }, z = hz - .225, X = .12, db = x => ({ d: [x, .055, z, 0, 90, 0] });
  const R = (x, y, g) => ({ h: [-x, y, z], th: [0, .0, 1], g, el: [1, .3, -.4], sh: [0, 8] }), k0 = { p: a.p, pr: a.pr, nk: -10, sp: [0, 0, 0], l, aL: L };
  return con(v(28, .4, 3.6, .75, 16), [{ t: 'db', s: 'R', on: 'x:d', len: .1 }], [{ ...k0, aR: { ...R(-.2, .045, .1), h: [.2, .075, hz - .06] }, x: db(X) }, { aR: R(X, .058, 1), p: mv(a.p, [0, -.02]), sp: [0, 0, 12], x: db(X) }, { aR: R(-.06, .062, 1), p: mv(a.p, [0, -.01]), sp: [0, 0, 4], x: db(-.06) }, { aR: R(-.3, .058, 1), p: a.p, sp: [0, 0, 0], x: db(-.3) }], { side: 'R', both: ['rectus_abdominis', 'external_oblique', 'gluteus'] });
}

// ---- แลนด์ไมน์หมุน ----
function landRot() {
  const piv = [0, .05, 1.75], X = c => { const d = nrm(piv.map((x, i) => x - c[i])), t = i => c[i] + d[i] * .42, yaw = Math.atan2(d[0], d[2]) / D, pit = asin(d[1]) / D; return { aR: { h: [-c[0] - d[0] * .032, c[1] + d[1] * .032, c[2] + d[2] * .032], th: [0, 1, -.2], el: [.8, -1, -.3] }, aL: { h: [c[0] - d[0] * .032, c[1] - d[1] * .032, c[2] - d[2] * .032], th: [0, 1, -.2], el: [.8, -1, -.3] }, x: { e: c.map((x, i) => x - d[i] * .12), pl: [t(0), t(1), t(2), 0, yaw - 90, pit] } }; };
  const K = q => { const k = { p: [0, .79 - .025 * q * q, -.02], pr: 4, py: 10 * q, sp: [3 * q * q, 0, 32 * q + 9], l: { h: [.25, 0, -.03], to: 12 } }, a = 42 * q * D, e = (4 - 40 * q * q) * D, m = at(k, 'chest', [0, 1.333, -.034]), u = [sin(a) * cos(e), sin(e), cos(a) * cos(e)], sq = (k.sp[2] = squareTo(k, u) + 9), ok = t => { const h = X(add(m, u, t)); return ['R', 'L'].every(s => { const w = O(s, h['a' + s].h); let S = shoulder(k, s); for (let i = 0; i < 5; i++) S = sjoint(k, s, unit(sub(w, S)), [0, 0]); return len(sub(w, S)) <= .604; }); }; let lo = .2, hi = .75; for (let i = 0; i < 24; i++) { const t = (lo + hi) / 2; ok(t) ? lo = t : hi = t; } const h = X(add(m, u, lo)), th = perp([0, 1, 0], u); h.aR.th = O('R', th); h.aL.th = th; return { ...k, ...h }; }; // แขนเหยียดไกลสุดที่ทั้งสองข้างถึง
  return con(v(30, .95, 4.3, .4), [{ t: 'beam', a: piv, b: 'x:e', w: .0145, c: 'steel' }, { t: 'box', s: [.22, .06, .22], p: [0, .03, 1.75] }, { t: 'disc', on: 'x:pl', rad: .16 }], seq(7, t => K(2 * t - 1)));
}
// ---- เครื่องหมุนลำตัว ----
function torsoRot() {
  const b = sit(0, .465, { seat: 0 }), y = b.p[1] + .36, X = r => { const q = (x, z) => [x * cos(r * D) + z * sin(r * D), y, -x * sin(r * D) + z * cos(r * D)]; const w = (x, yy, z) => { const e = q(x, z); return [e[0], yy, e[2], 0, r, 0]; }; return { c: w(0, y - .02, .166), r: w(-.24, y + .02, .3), l: w(.24, y + .02, .3), o: w(0, y - .2, .3), i: [0, y - .52, 0, 0, r, 0], m: w(0, y - .02, .3) }; };
  b.props.push({ t: 'pad', s: [.38, .07, .36], p: [0, .43, .02] }, { t: 'beam', a: [0, 0, 0], b: [0, .4, 0], sq: 1, w: .1 }, { t: 'beam', a: [-.3, .03, 0], b: [.3, .03, 0], sq: 1 }, { t: 'beam', a: [0, .03, -.7], b: [0, .03, .6], sq: 1 }, { t: 'pad', s: [.06, .14, .2], p: [.17, .56, .38], m: 1 }, { t: 'beam', a: [.17, .5, .38], b: [0, .03, .5], w: .022, m: 1 }, { t: 'pad', s: [.34, .24, .05], on: 'x:c' }, { t: 'beam', a: 'x:r', b: 'x:l', w: .018 }, { t: 'beam', a: 'x:m', b: 'x:c', w: .02 }, { t: 'beam', a: 'x:m', b: [0, 1.85, 0], w: .024 }, { t: 'beam', a: [0, 1.85, 0], b: [0, 1.85, -.7], sq: 1 }, { t: 'beam', a: [0, 0, -.7], b: [0, 1.85, -.7], sq: 1 }, { t: 'stack', p: [0, 0, -.86], h: 1.6 }, { t: 'grip', w: .15 });
  const arms = r => ({ aR: { h: (h => [-h[0], h[1] + .0, h[2]])(X(r).r), th: [0, 1, 0], el: [1, -.6, -.2] }, aL: { h: X(r).l.slice(0, 3), th: [0, 1, 0], el: [1, -.6, -.2] } });
  const K = r => ({ sp: [0, 0, r], ...arms(r), x: X(r) }); return con(v(22, .9, 3.8), b.props, [{ ...base(b), ...K(-38) }, K(0), K(38)], { side: 'L', both: ['rectus_abdominis', 'erector_spinae'] });
}
// ---- เครื่องนั่งครันช์ ----
function seatedCrunch() {
  const b = machine(.45, 86, { back: .62 }), piv = [-.3, b.p[1] + .24, b.p[2]], K = t => { const k = { ...base(b), l: { h: [.12, 0, .4], to: 4 }, sp: [45 * t, 0, 0], nk: 12 * t }, c = (x, y, z) => at(k, 'chest', [x, y, z]), q = [0, 1.275, .165]; return { ...k, a: { h: c(.23, 1.38, .26), th: cdir(k, [0, 1, 0]), el: cdir(k, [.5, -1, -.2]) }, x: { pad: [...c(...q), 45 * t, 0, 0], s: c(-.3, ...q.slice(1)), t: c(.3, ...q.slice(1)) } }; }; // ลูกกลิ้งและด้ามติดอกตลอด
  return con(v(55, .85, 3.7), [...b.props, { t: 'roll', on: 'x:pad', w: .34, rad: .06 }, { t: 'beam', a: 'x:s', b: 'x:t', w: .016 }, { t: 'beam', a: piv, b: 'x:s', w: .022, m: 0 }, { t: 'beam', a: [.3, piv[1], piv[2]], b: 'x:t', w: .022 }, { t: 'cyl', p: [.3, piv[1], piv[2]], w: .07, rad: .04, m: 1 }, { t: 'beam', a: [.33, piv[1], piv[2]], b: [.33, piv[1], -.45], sq: 1, w: .05, m: 1 }, { t: 'beam', a: [.33, piv[1], -.45], b: [.33, 0, -.45], sq: 1, w: .05, m: 1 }, { t: 'grip', w: .15 }, { t: 'lever', piv: [-.3, piv[1], piv[2]], to: 'handR', w: .03, m: 1 }, { t: 'roll', p: [0, .16, .482], w: .44, rad: .05 }, { t: 'beam', a: [0, .16, .482], b: [0, .03, .3], w: .02 }],
    seq(5, K));
}
// ---- แอ็บโคสเตอร์ ----
function coaster() {
  const S = [.155, 1.06, .12], F = (pr, fl, kneeA, fx) => { const q = pr + fl * .5, L = .518, p = [0, S[1] - L * cos(q * D) - .034 * sin(q * D) + fl * .0006, S[2] - L * sin(q * D) + .034 * cos(q * D)]; const a = kneeA * D, t = [.0, -cos(a), sin(a)], kn = [0, p[1] + .008 + t[1] * .405, p[2] + t[2] * .405], ph = (kneeA - fx) * D, s = [0, -cos(ph), sin(ph)], fw = [sin(ph), cos(ph)], c = (l, e) => [0, kn[1] + s[1] * l + fw[0] * e, kn[2] + s[2] * l + fw[1] * e]; return { p, pr, fl, t, s, kn, pad: [...c(.14, .075), -(kneeA - fx + 90), 0, 0], rl: c(.14, .13) }; };
  const fr = [F(26, 0, 6, 92), F(12, 12, 48, 108), F(-6, 26, 88, 124)], arms = { h: [.2, .8, .4], th: [0, 1, .1], el: [.4, -1, -.3], sh: [6, 0] }, tr = fr.map(f => f.rl), X = f => ({ s: f.pad });
  const arc = [[0, tr[0][1] - .02, tr[0][2] - .3], ...tr, [0, tr[2][1] + .16, tr[2][2] + .16]].map(q => [q[0], Math.max(.04, q[1]), q[2]]), rail = []; for (let i = 0; i < arc.length - 1; i++) rail.push({ t: 'beam', a: [.09, ...arc[i].slice(1)], b: [.09, ...arc[i + 1].slice(1)], w: .02, m: 1, c: 'steel' });
  return con(v(68, .75, 3.7, .1), [...rail, { t: 'pad', s: [.34, .05, .3], on: 'x:s' }, { t: 'grip', w: .15 }, { t: 'pad', s: [.09, .05, .26], p: [.215, .715, .22], m: 1 }, { t: 'beam', a: [.215, .69, .2], b: [.215, .69, .62], sq: 1, w: .04, m: 1 }, { t: 'beam', a: [.2, .74, .4], b: [.215, .69, .4], w: .014, m: 1 }, { t: 'beam', a: [.215, .69, .62], b: [.215, 0, .72], sq: 1, w: .05, m: 1 }, { t: 'beam', a: [-.215, .69, .62], b: [.215, .69, .62], sq: 1, w: .04 }, { t: 'beam', a: [.215, .03, .72], b: [.215, .03, -.7], sq: 1, w: .05, m: 1 }, { t: 'beam', a: [-.215, .03, -.7], b: [.215, .03, -.7], sq: 1, w: .05 }, { t: 'beam', a: [.09, ...arc[0].slice(1)], b: [.215, .03, -.6], w: .02, m: 1 }, { t: 'beam', a: [.09, ...arc[4].slice(1)], b: [.215, .69, .62], w: .02, m: 1 }],
    fr.map((f, i) => ({ p: f.p, pr: f.pr, sp: [f.fl, 0, 0], nk: i ? 4 : -10, l: { t: [.12, f.t[1], f.t[2]], s: [0, f.s[1], f.s[2]], fp: -50 }, a: arms, x: X(f) })));
}

export const A = {
  // ดัมเบล
  'd-plank-pull-through': pullThrough,
  'd-windmill': () => windmill([{ t: 'db', s: 'R' }]),
  'd-turkish-get-up': () => tgu([{ t: 'db', s: 'R' }]),
  'd-farmers-carry': () => walk(v(35, .85, 4.2), [{ t: 'db', rad: .065 }], () => ({ a: HANG })),
  'd-suitcase-carry': () => walk(v(-32, .85, 4.2), [{ t: 'db', s: 'R', rad: .065 }], q => ({ aR: HANG, aL: swing(q) }), { side: 'L', both: ['rectus_abdominis', 'gluteus', 'forearm', 'trapezius'] }),
  'd-front-rack-carry': () => walk(v(40, .9, 4.2), [{ t: 'db' }], () => ({ a: RACK(body([0, .8, 0], 2).S) })),
  'd-thruster': () => { const q = body(SQ.p, SQ.pr); return con(v(42, 1, 4.7), [{ t: 'db' }], [{ ...SQ, nk: -14, l: LEGS, a: RACK(q.S) }, { p: [0, .63, -.1], pr: 17, nk: -7, a: RACK(body([0, .63, -.1], 17).S) }, { p: UPB.p, pr: 0, nk: 0, a: RACK(UPB.S) }, { a: TOP(UPB) }]); },
  'd-snatch': () => { const S = UPB.S, z = .1; return con(v(-40, .95, 4.4), [{ t: 'db', s: 'R' }], [{ p: [0, .43, -.26], pr: 55, py: 0, nk: -18, sp: [0, 6, 6], l: LEGS, aR: { h: [.03, .1, z], th: [-1, 0, 0], el: [1, .1, -.2] }, aL: { u: [.5, -.9, -.15], f: [.35, -.6, .5], th: [0, .4, 1], g: .2 } }, { p: [0, .76, -.08], pr: 18, sp: [0, 0, 0], nk: -4, aR: { h: [.07, .73, .16], el: [1, .2, -.1] }, aL: { u: [.35, -1, -.1], f: [.3, -1, .1] } }, { p: [0, .84, 0], pr: -2, nk: 0, l: { ...LEGS, fp: -12, h: [.17, .02, -.03] }, aR: { h: [.2, 1.2, .16], el: [1, .5, -.1] } }, { p: UPB.p, pr: 0, l: LEGS, aR: { ...TOP(UPB), h: armY(UPB, .17, S[2] + .01, 1, [4, 0], RCN), el: [1, -.1, .3] }, aL: { u: [.25, -1, 0], f: [.2, -1, .1] } }], { side: 'R', both: ['gluteus', 'quadriceps', 'biceps_femoris', 'erector_spinae', 'rectus_abdominis'] }); },
  'd-clean-and-press': () => { const q = { h: [.1, 0, -.03], to: 8 }; return con(v(40, 1, 4.7), [{ t: 'db' }], glide([{ p: [0, .5, -.28], pr: 54, nk: -18, l: q, a: { h: armY({ p: [0, .5, -.28], pr: 54 }, .24, .06, -1, [0, 0], RCN), th: [0, 0, 1], el: [.4, 0, -1] } }, { p: [0, .78, -.05], pr: 14, nk: -4, a: { h: [.24, .72, .04] } }, { p: UPB.p, pr: 0, nk: 0, a: { h: [.25, 1.12, .3], th: [0, .8, .6], el: [.3, -1, -.6] } }, { p: UPB.p, pr: 0, nk: 0, a: RACK(UPB.S) }, { a: TOP(UPB) }], 4, k => inReach(k))); },
  'd-man-maker': manMaker,
  'd-devil-press': devilPress,
  // เคตเทิลเบล / แลนด์ไมน์
  'f-kettlebell-windmill': () => windmill([{ t: 'kb', s: 'R', tilt: -40 }]),
  'f-kettlebell-turkish-get-up': () => tgu([{ t: 'kb', s: 'R', tilt: -40 }]),
  'f-landmine-rotation': landRot,
  'f-suitcase-carry': () => walk(v(-32, .85, 4.2), [{ t: 'kb', s: 'R', hang: 1 }], q => ({ aR: HANG, aL: swing(q) }), { side: 'L', both: ['rectus_abdominis', 'gluteus', 'forearm', 'trapezius'] }),
  // เคเบิล
  'm-cable-kneeling-crunch': () => { const b = body([0, .441, -.1], 20); b.l = { ...SH, s: [0, -.03, -1], t: [.12, -1, .12] }; b.props = [{ t: 'mat', p: [0, .004, -.1] }]; return crunch(b, v(58, .85, 4, .2), tower([0, 0, .72], 2.05), [0, 1.95, .62], TEMPLE, { fl: 48, pr1: 32, p1: [0, .438, -.14] }); },
  'm-cable-standing-crunch': () => { const b = stand(8, { w: .12 }); b.p[1] -= .012; return crunch(b, v(48, 1, 4.1, -.15), tower([0, 0, -.6], 2.15), [0, 2.05, -.5], COLLAR, { fl: 46, pr1: 15, p1: [0, .795, -.06] }); },
  'm-cable-seated-crunch': () => { const b = machine(.45, 84, { stack: 0, back: .5 }); b.p[1] = .45 + sitY(b.pr) - .004; return crunch(b, v(52, .95, 4.1, -.15), tower([0, 0, -.72], 2.15), [0, 2.05, -.62], { ...COLLAR, y: pr => .446 + sitY(pr) }, { fl: 46, pr1: 14 }); },
  'm-cable-lying-crunch': () => { const b = { ...body([0, .115, .1], -88.5), l: { h: [.13, 0, .5], to: 6 }, props: [{ t: 'mat', p: [0, .004, -.1] }] }; return crunch(b, v(55, .4, 3.8, -.25, 14), tower([0, 0, -1.35], 1.4), [0, .16, -1.27], TEMPLE, { fl: 40 }); },
  'm-cable-kneeling-oblique-crunch': () => { const b = body([0, .441, -.1], 20); b.l = { ...SH, s: [0, -.03, -1], t: [.12, -1, .12] }; b.props = [{ t: 'mat', p: [0, .004, -.1] }]; return crunch(b, v(38, .85, 4, .2), tower([.16, 0, .72], 2.05), [.16, 1.95, .62], TEMPLE, { fl: 42, ro: 32, pr1: 30, p1: [0, .438, -.14] }); },
  'm-cable-woodchop-high-to-low': () => chop(1.9, [-42, 38], [42, -34], { p: [0, .77, 0] }, { p: [.04, .7, -.05], pr: 12, fl: 12 }),
  'm-cable-woodchop-low-to-high': () => chop(.25, [-42, -46], [42, 38], { p: [-.04, .69, -.06], pr: 14, fl: 10 }, { p: [.02, .785, 0] }),
  'm-cable-standing-twist': () => chop(1.24, [-46, -6], [46, -6], { p: [0, .79, 0] }, { p: [0, .79, 0] }, { ro: 42, py: 8, legs: { h: [.18, 0, -.03], to: 12 } }),
  'm-cable-pallof-press': () => { const b = stand(2, { w: .16, dip: .02 }); return pallof(b); },
  'm-cable-half-kneeling-pallof-press': () => pallof(halfKneel(0)),
  'm-cable-side-bend': () => { const b = stand(0), K = q => { const k = { p: b.p, sp: [0, q, 0] }; return { ...k, aR: { h: armY(k, Math.max(.245, -shoulder(k, 'R')[0] + .06), .01, -1, [0, 0], RCN, 'R'), th: [0, .1, 1], el: [.4, 0, -1] } }; }; return con(v(14, .9, 4, 0, 8, -.2), uno([-.72, .2, 0], [-.8, 0, 0], 1.6), [{ ...base(b), ...K(24), aL: { fr: 1, u: [.7, -.75, -.1], f: [-.75, -.65, .25], th: [0, .8, .5], fd: [-.2, -.5, .8], g: .3 } }, K(0), K(-24)], { side: 'L' }); },
  // เครื่อง
  'm-machine-seated-ab-crunch': seatedCrunch,
  'm-machine-torso-rotation': torsoRot,
  'm-captains-chair-knee-raise': () => captain({ t: [-.05, .72, 1], s: [.05, -1, -.1], fp: -10 }),
  'm-captains-chair-leg-raise': () => captain({ t: [.05, .42, 1], s: [.04, .42, 1], fp: -25 }, { pr1: -32, fl: 32 }),
  'm-captains-chair-oblique-knee-raise': () => captain({ t: [-.03, .85, 1], s: [0, -1, -.1], fp: -10 }, { ro: 17, cyc: 1 }),
  'm-ab-coaster': coaster,
  'm-cable-reverse-crunch': () => { const b = body([0, .115, 0], -90), post = { h: [.09, .16, -.93], th: [0, 1, 0], el: [1, .1, .1] }; return con(v(60, .45, 4.1, .05, 14), [{ t: 'mat', p: [0, .004, -.15] }, { t: 'cyl', ax: 'y', p: [.09, .16, -.93], w: .24, rad: .0165, c: 'pad', m: 1 }, { t: 'box', s: [.4, .05, .2], p: [0, .025, -.93] }, tower([0, 0, 1.25], 1.4), cab([0, .16, 1.17], 'ankles'), { t: 'cuff', s: 'R' }, { t: 'cuff', s: 'L' }], [{ ...SUPP, l: { t: [.06, .85, .55], s: [.02, -.35, 1], fp: 0 }, a: post }, ...[.5, 1].map(t => ({ ...pin({ p: [0, 0, 0], pr: L(-88.5, -116, t), sp: [L(-3, 32, t), 0, 0], nk: -9 }, 'chest', [0, 1.27, -.15], at(SUPP, 'chest', [0, 1.27, -.15])), l: { t: lerp([.06, .85, .55], [.06, .75, -.62], t), s: lerp([.02, -.35, 1], [.02, .5, .9], t), fp: 0 }, a: post }))]); },
  // คอ
  'm-machine-neck-flexion': () => { const b = seatNeck(), h = GRIPS(b); return neck(b, v(62, 1, 3.2), -20, 34, { hands: h }); },
  'm-machine-neck-extension': () => { const b = seatNeck(), h = GRIPS(b); return neck(b, v(105, 1, 3.2), 34, -20, { hands: h, back: 1 }); },
  'm-machine-neck-lateral-flexion': () => neckSide(0),
  'm-cable-neck-flexion': () => neck(seatNeck(), v(62, 1, 3.5, -.2), -16, 36, { hands: EDGE, cable: { y: 1.3, z: -.95 } }),
  'm-cable-neck-extension': () => neck(seatNeck(), v(105, 1, 3.5, .2), 34, -20, { hands: THIGH, cable: { y: 1.25, z: 1.0 } }),
  'm-cable-neck-lateral-flexion': () => neckSide(1),
};
// องศาข้อมือสูงสุดของท่าที่จับของอิสระ (ด้ามเอียงในมือได้)
for (const [i, w] of Object.entries({'d-devil-press': 40, 'd-man-maker': 40, 'd-thruster': 40, 'f-landmine-rotation': 50, 'm-cable-kneeling-oblique-crunch': 40, 'm-cable-woodchop-high-to-low': 90})) { const f = A[i]; A[i] = () => ({ ...f(), wm: w }); }
export const specs = ids => Object.fromEntries((ids || Object.keys(A)).filter(i => A[i]).map(i => [i, A[i]()]));
