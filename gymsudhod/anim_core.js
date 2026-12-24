// ท่าแกนกลางลำตัว / คอ / ท่ารวม (m_core d_core f_kb_core ที่ไม่ได้อยู่ใน anim_lower.js)
const D = Math.PI / 180, { sin, cos, sqrt, hypot, asin } = Math;
const nrm = v => { const l = hypot(...v) || 1; return v.map(x => x / l); };
const perp = (t, f) => { f = nrm(f); const d = t[0] * f[0] + t[1] * f[1] + t[2] * f[2]; return nrm(t.map((x, i) => x - f[i] * d)); };
const arm = (u, f, th, o) => ({ u, f, th: perp(th, f), ...o }); // แขนตามทิศ + นิ้วโป้งตั้งฉากปลายแขน
const mv = (v, d) => v.map((x, i) => x + (d[i] || 0));
const body = (p, pr = 0) => { const c = cos(pr * D), s = sin(pr * D), loc = (x, y, z) => [x, p[1] + y * c - z * s, p[2] + y * s + z * c]; return { p, pr, loc, sho: (x, a, f) => loc(x, .518 + a, -.034 + f), dir: (x, a, f) => [x, a * c - f * s, a * s + f * c], S: loc(.155, .518, -.034) }; };
const PRO = [-1, 0, 0], SUP = [1, 0, 0], NEU = [0, 0, 1], BK = [0, 0, -1], UP = [0, 1, 0];
const v = (yaw, y = .85, d = 3.8, z = 0, pitch = 8, x = 0) => ({ yaw, pitch, at: [x, y, z], d });
const FEET = { h: [.1, 0, -.03] }, HIP = { th: [0, .8, .5], fd: [-.2, -.5, .8], el: [1, .1, -.6], g: .3 };
const hipHand = b => ({ ...HIP, h: b.loc(.172, .1, .02) });
const con = (view, props, k, o) => ({ first: 'con', view, props, k, ...o }), ecc = (view, props, k, o) => ({ first: 'ecc', view, props, k, ...o });
const tower = (p, h) => ({ t: 'tower', p, h });
const cab = (from, to, o) => ({ t: 'cable', from, to, ...o });
const uno = (from, tw, h) => [tower(tw, h), cab(from, 'handR'), { t: 'dhandle', s: 'R' }];
const front = (y, z, att) => { const o = att.t === 'rope' || att.t === 'vhandle' ? { o: att.o } : {}; return [tower([0, 0, z + .1], Math.max(1.3, y + .1)), cab([0, y, z], 'hands', o), att]; };
const ropeTo = (from, h) => ({ t: 'rope', o: nrm(from.map((x, i) => x - (i ? h[i] : 0))).map(x => +(x * .13).toFixed(3)) });
const base = b => ({ p: b.p, pr: b.pr, sp: b.sp || [0, 0, 0], ...(b.l ? { l: b.l } : {}) });
const stand = (pr = 0, o = {}) => { const s = sin(pr * D), b = body([0, .812 - Math.max(0, pr - 12) * .0012 - (o.dip || 0), -.17 * s - (o.dip || 0) * .3], pr); b.l = o.l || { h: [o.w || .1, 0, -.03], to: 8 }; b.props = []; b.nk = pr > 25 ? -pr * .35 : 0; return b; };
const sit = (pr = 0, h = .43, o = {}) => { const b = body([0, h + .1, 0], pr); b.h = h; b.l = { h: [o.w || .13, 0, o.fz || .43], to: 8 }; b.props = o.seat === 0 ? [] : [{ t: 'bench', h, p: [0, 0, -.2] }]; b.nk = pr > 25 ? -pr * .4 : 0; return b; };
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
const TEMPLE = { fr: 1, u: [.3, .2, 1], f: [-.22, .42, -.9], th: [.5, -.8, -.3], el: [1, -.3, .4] }, COLLAR = { fr: 1, u: [.3, -.85, .3], f: [-.3, .8, .3], th: [-.4, .35, -.85], el: [1, -.4, .2] };
function crunch(b, vw, props, a, { fl = 45, ro = 0, nk = 12, p1, pr1, o, tr = a === COLLAR ? 0 : 42 } = {}) {
  return con(vw, [...b.props, ...props], [{ ...base(b), ...(b.lr || {}), sp: [-4, 0, 0], nk: 0, a }, { ...(p1 ? { p: p1 } : {}), ...(pr1 != null ? { pr: pr1 } : {}), sp: [fl, 0, ro], nk, ...(tr ? { a: { th: [a.th[0], a.th[1] * cos(tr * D) - a.th[2] * sin(tr * D), a.th[1] * sin(tr * D) + a.th[2] * cos(tr * D)] } } : {}) }], o);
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
const handle = (from, th) => [tower([from[0] + Math.sign(from[0]) * .06, 0, from[2]], Math.max(1.5, from[1] + .12)), cab(from, 'hands'), { t: 'straight', len: .26, lvl: 0 }];
// ไม้ถือ straight วางตามแนวมือซ้าย-ขวาเอง
function chop(y, c0, c1, k0, k1, { ro = 34, ax0 = [0, 1, .2], ax1 = [0, 1, .2], axm = ax0, mid, legs = { h: [.24, 0, -.03], to: 14 }, vw = v(22, .95, 4.1, 0, 8, -.25) } = {}) {
  const from = [-1.05, y, .15]; return con(vw, handle(from), [{ p: k0.p, pr: k0.pr || 0, sp: [k0.fl || 0, 0, -ro], l: legs, ...duoHands(c0, ax0) }, ...(mid ? [{ p: lerp(k0.p, k1.p, .5), sp: [((k0.fl || 0) + (k1.fl || 0)) / 2, 0, 0], ...duoHands(mid, axm) }] : []), { p: k1.p, pr: k1.pr || 0, sp: [k1.fl || 0, 0, ro], ...duoHands(c1, ax1) }], { side: 'L', both: ['rectus_abdominis', 'serratus_anterior', 'deltoid', 'gluteus', 'quadriceps'] });
}
function pallof(b) { const S = b.S, y = S[1] - .1, c0 = [0, y, S[2] + .2], c1 = [0, y, S[2] + .57]; return con(v(30, b.p[1] + .25, 3.9, .1, 8, -.25), [...b.props, ...handle([-1.05, y, S[2] + .2])], [{ ...base(b), ...(b.lr || {}), ...duoHands(c0, [0, 1, 0], [1, -.7, -.3]) }, duoHands(c1, [0, 1, 0], [1, -.7, 0])]); }

// ---- แคปเทนแชร์: ไหล่นิ่ง เชิงกรานม้วน ----
function captain(l1, { pr1 = -16, fl = 18, ro = 0, cyc } = {}) {
  const a = body([0, 1.0, .02], 0), S = a.S, c = body([0, 0, 0], pr1), off = c.loc(0, .30, 0), p1 = [0, a.p[1] + .30 - off[1] + .012, .02 - off[2] - .01], y = S[1] - .285;
  const arms = { h: [.21, y + .06, S[2] + .29], th: [0, 1, .12], el: [.25, -1, -.5], sh: [5, 0] };
  const props = [{ t: 'pad', s: [.34, .62, .07], p: [0, 1.32, -.16] }, { t: 'pad', s: [.09, .06, .32], p: [.215, y - .06, S[2] + .12], m: 1 }, { t: 'cyl', ax: 'y', p: [.21, y + .06, S[2] + .29], w: .15, rad: .0165, c: 'pad', m: 1 }, { t: 'beam', a: [.215, y - .1, -.24], b: [.215, y - .1, S[2] + .3], sq: 1, w: .045, m: 1 }, { t: 'beam', a: [.21, y - .1, S[2] + .29], b: [.21, y + .0, S[2] + .29], w: .014, m: 1 }, { t: 'beam', a: [.3, 0, -.26], b: [.3, 1.62, -.26], sq: 1, m: 1 }, { t: 'beam', a: [-.3, 1.3, -.26], b: [.3, 1.3, -.26], sq: 1 }, { t: 'beam', a: [.215, y - .1, -.26], b: [.3, y - .1, -.26], sq: 1, w: .045, m: 1 }, { t: 'beam', a: [.3, .03, -.5], b: [.3, .03, .45], sq: 1, m: 1 }];
  const L = { t: [.05, -1, .04], s: [.03, -1, -.04], fp: -25 }, k0 = { p: a.p, pr: 0, sp: [0, 0, 0], a: arms, lR: L, lL: L }, up = s => ({ p: p1, pr: pr1, py: 0, pl: 0, sp: [fl, 0, ro * s], lR: { ...l1, t: [l1.t[0] + ro * s * .013, l1.t[1], l1.t[2]] }, lL: { ...l1, t: [l1.t[0] - ro * s * .013, l1.t[1], l1.t[2]] } });
  return cyc ? { ...con(v(35, 1.05, 4), props, [k0, up(1), k0, up(-1)]), mode: 'cycle', dur: 5 } : con(v(52, 1.05, 4), props, [k0, up(0)]);
}

// ---- คอ: จุดหมุนฐานคอ ----
const NB = b => b.loc(0, .60, -.03);
function neck(b, vw, q0, q1, { cable, back, pads = 1, hands }) { // q = มุมก้ม(+)/แหงน(-)
  const B = NB(b), at = (q, y, z) => [B[0], B[1] + .08 * cos(q * D / 2) + (y - .08) * cos(q * D) - z * sin(q * D), B[2] + .08 * sin(q * D / 2) + (y - .08) * sin(q * D) + z * cos(q * D)], sg = back ? -1 : 1;
  const xp = q => ({ pad: [...at(q, back ? .135 : .175, back ? -.112 : .115), q, 0, 0], arm: at(q, back ? .135 : .175, sg * .15), strap: [...at(q, .185, .022), q, 0, 0], ring: at(q, .185, cable && cable.z > 0 ? .138 : -.1) }), P = [];
  if (cable) P.push(tower([0, 0, cable.z + .06 * Math.sign(cable.z)], 1.75), cab([0, cable.y, cable.z], 'x:ring'), { t: 'cyl', ax: 'y', on: 'x:strap', rad: .118, w: .035, c: 'pad' });
  else P.push({ t: 'pad', s: [.2, .11, .055], on: 'x:pad' }, { t: 'beam', a: [B[0] - .2, B[1], B[2]], b: 'x:armR', w: .016 }, { t: 'beam', a: [B[0] + .2, B[1], B[2]], b: 'x:armL', w: .016 }, { t: 'beam', a: 'x:armR', b: 'x:armL', w: .016 }, { t: 'beam', a: [-.2, B[1], B[2]], b: [-.42, B[1], B[2]], w: .02, m: 1 }, { t: 'beam', a: [-.42, .03, B[2]], b: [-.42, B[1] + .04, B[2]], sq: 1, w: .05, m: 1 }, { t: 'beam', a: [-.42, .03, B[2]], b: [.42, .03, B[2]], sq: 1, w: .05 });
  const X = q => { const z = xp(q); return { ...z, armR: [-.2, z.arm[1], z.arm[2]], armL: [.2, z.arm[1], z.arm[2]] }; };
  return con(vw, [...b.props, ...P], [{ ...base(b), sp: [0, 0, 0], nk: q0, a: hands, x: X(q0) }, { nk: q1, x: X(q1) }]);
}
const THIGH = { h: [.13, .565, .22], th: [-1, 0, 0], fd: [0, -.15, 1], g: .1, el: [1, -.2, -.5] }, EDGE = { h: [.17, .43, -.02], th: [0, .1, 1], el: [.5, 0, -1], g: .9 };
const seatNeck = () => { const b = sit(0); return b; };
const GRIPS = (b, y = .78, z = .3) => { b.props.push({ t: 'cyl', ax: 'y', p: [.2, y, z], w: .16, rad: .0165, c: 'pad', m: 1 }, { t: 'beam', a: [.2, .03, z], b: [.2, y - .08, z], w: .018, m: 1 }, { t: 'beam', a: [-.2, .03, z], b: [.2, .03, z], sq: 1, w: .05 }); return { h: [.2, y, z], th: [0, 1, 0], el: [.4, -1, -.3] }; };
function neckSide(cable) { // คอเอียงข้าง (ns = องศาเอียงคอ)
  const b = seatNeck(), S0 = 14, B = [0, b.p[1] + .60, -.03], hd = q => { const a = q * D, r = (x, y) => [-sin(x) * y, cos(x) * y], u = r(a / 2, .06), w = r(a, .085), c = [u[0] + w[0], B[1] + u[1] + w[1]]; return { c, a }; };
  const F = q => { const { c, a } = hd(q), n = [cos(a), sin(a)]; return { strap: [c[0], c[1] + .024, -.012, 0, 0, q], ring: [c[0] - n[0] * .113, c[1] + .024 - n[1] * .113, -.045], pad: [c[0] + n[0] * .115, c[1] + n[1] * .115 - .01, -.04, 0, 0, q], arm: [c[0] + n[0] * .15, c[1] + n[1] * .15, -.04] }; };
  const K = q => ({ ns: q, x: F(q) }), P = cable ? [tower([-1.0, 0, -.045], 1.75), cab([-.94, 1.22, -.045], 'x:ring'), { t: 'cyl', ax: 'y', on: 'x:strap', rad: .118, w: .035, c: 'pad' }] : [{ t: 'pad', s: [.055, .12, .18], on: 'x:pad' }, { t: 'beam', a: 'x:arm', b: [.42, B[1] - .02, -.04], w: .018 }, { t: 'beam', a: [.42, .03, -.04], b: [.42, B[1] + .02, -.04], sq: 1, w: .06 }, { t: 'beam', a: [-.1, .03, -.04], b: [.42, .03, -.04], sq: 1, w: .05 }];
  const h = cable ? { ...EDGE, h: [.18, .46, -.02] } : GRIPS(b); b.props.push(...P); return con(v(10, 1, 3.1), b.props, [{ ...base(b), a: h, ...K(22) }, K(-30)], { side: 'L' });
}

// ---- ลุกยืนตุรกี: แขนขวาตั้งฉากพื้นตลอด ----
function tgu(tool) {
  const R = { u: [0, 1, 0], f: [0, 1, 0], th: [-.2, 0, -1], el: [1, 0, .3] }, foot = { h: [.17, 0, .44], to: 10 }, mid = { t: [.4, -.12, 1], s: [.4, -.13, 1], fp: -10 };
  const k = [
    { p: [0, .115, 0], pr: -90, pl: 0, py: 0, sp: [0, 0, 0], nk: 0, nr: 0, lR: foot, lL: mid, aR: R, aL: { u: [.75, -.1, -.65], f: [.75, -.02, -.65], th: [-.6, 0, -.7], g: 0, el: [.6, 0, .6] } },
    { p: [0, .11, 0], pr: -58, pl: -10, sp: [14, -8, 16], nk: 6, aL: { u: [.55, -1, .1], f: [.75, .0, .65], th: [-.6, 0, .75], g: 0 } },
    { p: [0, .115, .0], pr: -34, pl: -8, sp: [4, -6, 12], aL: { u: [.55, -1, -.35], f: [.45, -1, -.3], th: [-.5, 0, .8], g: 0 } },
    { p: [.03, .4, .03], pr: -62, pl: -10, sp: [-6, -4, 10], lL: { t: [.4, -.52, 1], s: [.4, -.55, 1], fp: -20 }, aL: { u: [.32, -1, -.2], f: [.25, -1, -.12] } },
    { p: [.06, .46, -.02], pr: 8, pl: -44, sp: [0, -14, 0], nk: 0, lL: { t: [.1, -1, -.05], s: [.0, -.06, -1], fp: -50 }, aL: { u: [.35, -1, -.1], f: [.25, -1, -.08], th: [0, 0, 1] } },
    { p: [0, .455, .0], pr: 2, pl: 0, sp: [0, 0, 0], lL: { t: [.1, -1, 0], s: [.02, -.06, -1], fp: -56 }, aL: { u: [.5, -1, .1], f: [.5, -.9, .3], th: [0, .2, 1], g: .1 } },
    { p: [0, .79, .4], pr: 0, lR: { ...foot }, lL: { t: [.1, -1, .06], s: [.06, -1, -.08], fp: 0 }, aL: { u: [.2, -1, 0], f: [.15, -1, .15] } }];
  return con(v(-58, .8, 4.6, .05, 12), [{ t: 'mat', p: [0, .004, -.2] }, ...tool], k, { side: 'R', both: ['rectus_abdominis', 'external_oblique', 'gluteus', 'quadriceps'] });
}
// ---- กังหันลม ----
const windmill = tool => ecc(v(12, 1.02, 5), tool, [{ p: [0, .77, 0], pr: 0, pl: 0, py: 0, sp: [0, 0, 0], nk: -8, nr: -10, lR: { h: [.27, 0, .02], to: -18 }, lL: { h: [.27, 0, .02], to: 48 }, aR: { u: [.04, 1, 0], f: [0, 1, 0], th: [0, 0, -1], el: [1, 0, 0] }, aL: { u: [.2, -1, .1], f: [.12, -1, .15], th: [0, 0, 1], g: .1 } },
  { p: [-.12, .725, -.08], pr: 62, pl: 0, py: 38, sp: [4, 0, -66], nk: 0, nr: -30, aR: { u: [0, 1, 0], f: [0, 1, 0] }, aL: { u: [.02, -1, .08], f: [-.02, -1, .1], th: [0, 0, 1] } }], { side: 'R', both: ['rectus_abdominis', 'biceps_femoris', 'semitendinosus', 'gluteus'] });

// ---- ท่ารวมดัมเบล ----
const RACK = S => ({ h: [.2, S[1] + .065, S[2] + .165], th: [0, .1, -1], el: [.4, -1, .5], sh: [0, 4], g: 1 }), TOP = S => ({ h: [.18, S[1] + .65, S[2] + .01], th: [0, 0, -1], el: [.6, -.3, .9], sh: [4, 0] });
const SQ = { p: [0, .42, -.2], pr: 32 }, UPB = body([0, .81, 0], 0), LEGS = { h: [.17, 0, -.03], to: 18 };
function plankKit(dbs) { // แพลงก์สูงบนดัมเบล/พื้น เท้าอยู่ z=0
  const y = dbs ? .055 : .03, sh = y + .53, L = 1.272, by = .13, t = asin((sh - by) / L), a = body([0, by + .752 * sin(t), .752 * cos(t)], 90 - t / D), hz = a.S[2] + .05; const lo = asin((y + .17 - by) / L), c = body([0, by + .752 * sin(lo), .752 * cos(lo)], 90 - lo / D); return { a, c, hz, y };
}
const FOOT = (o, z, fp = 0) => ({ b: [o, 0, z], fp, to: fp ? 0 : 12, kn: [0, fp ? -1 : .1, 1] });
function manMaker() {
  const { a, c, hz, y } = plankKit(1), H = { h: [.2, y, hz], th: [0, 0, 1], el: [.7, 0, -1], g: 1, sh: [0, 6] }, z = hz - .06, b = body([0, .81, z - .1], 0), wide = FOOT(.13, .02, -62), F = FOOT(.21, z + .02);
  const row = { h: [.19, a.S[1] - .16, a.S[2] - .12], th: [0, -.25, 1], el: [.15, 1, -.6] };
  return Object.assign(con(v(58, .9, 5, .55, 10), [{ t: 'db' }], [{ p: a.p, pr: a.pr, nk: -12, sp: [0, 0, 0], l: wide, a: H }, { p: c.p, pr: c.pr, a: { sh: [0, -6] } }, { p: a.p, pr: a.pr, a: H }, { aR: row }, { aR: H }, { aL: row }, { aL: H }, { p: [0, .42, z - .33], pr: 62, nk: -20, l: F, a: { ...H, el: [.8, 0, -1] } }, { p: [0, .74, z - .17], pr: 18, nk: -6, a: { h: [.25, .72, z - .05], el: [.4, 0, -1] } }, { p: b.p, pr: 0, nk: 0, a: RACK(b.S) }, { a: TOP(b.S) }]), { tempo: [4, .5, 10, .5] });
}
function devilPress() {
  const { a, c, hz, y } = plankKit(1), H = { h: [.2, y, hz], th: [0, 0, 1], el: [.7, 0, -1], g: 1, sh: [0, 6] }, z = hz - .08, b = body([0, .795, z - .1], 0), F = FOOT(.3, z + .04);
  return Object.assign(con(v(58, .9, 5, .55, 10), [{ t: 'db' }], [{ p: c.p, pr: c.pr, nk: -14, l: FOOT(.13, .02, -62), a: { ...H, sh: [0, -6] } }, { p: a.p, pr: a.pr, a: H }, { p: [0, .5, z - .34], pr: 62, nk: -18, l: F, a: { ...H, h: [.13, .13, hz - .1] } }, { p: [0, .6, z - .36], pr: 58, a: { h: [.1, .47, z - .27], el: [1, 0, -.2] } }, { p: b.p, pr: 0, nk: 0, a: { h: [.18, b.S[1] - .02, b.S[2] + .5], th: [0, 1, .1], el: [1, -.4, 0] } }, { a: TOP(b.S) }]), { tempo: [3, .5, 6, .5] });
}
function pullThrough() {
  const { a, hz } = plankKit(0), l = FOOT(.24, .02, -62), L = { h: [.2, .03, hz], th: [-1, 0, 0], fd: [0, 0, 1], g: 0, el: [1, .2, -.6], sh: [0, 6] }, z = hz - .17, X = .16, db = x => ({ d: [x, .055, z, 0, 90, 0] }), G = { th: [0, 0, 1], fd: null };
  const R = (x, y, g) => ({ h: [-x, y, z], th: [0, .0, 1], g, el: [1, .3, -.4], sh: [0, 8] }), k0 = { p: a.p, pr: a.pr, nk: -10, sp: [0, 0, 0], l, aL: L };
  return con(v(28, .4, 3.6, .75, 16), [{ t: 'db', s: 'R', on: 'x:d' }], [{ ...k0, aR: R(-.24, .1, .1), x: db(X) }, { aR: R(X, .058, 1), sp: [0, 0, 8], x: db(X) }, { aR: R(-.06, .062, 1), sp: [0, 0, 3], x: db(-.06) }, { aR: R(-.3, .058, 1), sp: [0, 0, 0], x: db(-.3) }], { side: 'R', both: ['rectus_abdominis', 'external_oblique', 'gluteus'] });
}

// ---- แลนด์ไมน์หมุน ----
function landRot() {
  const piv = [0, .05, 1.75], Bp = [0, .77, -.02], P = (c, ro, fl, dy = 0) => { const d = nrm(piv.map((x, i) => x - c[i])), t = i => c[i] + d[i] * .42, yaw = Math.atan2(d[0], d[2]) / D, pit = asin(d[1]) / D; return { p: [Bp[0], Bp[1] + dy, Bp[2]], sp: [fl, 0, ro], aR: { h: [-c[0] - d[0] * .045, c[1] + d[1] * .045, c[2] + d[2] * .045], th: [0, 1, -.2], el: [.8, -1, -.3] }, aL: { h: [c[0] - d[0] * .045, c[1] - d[1] * .045, c[2] - d[2] * .045], th: [0, 1, -.2], el: [.8, -1, -.3] }, x: { e: c.map((x, i) => x - d[i] * .12), pl: [t(0), t(1), t(2), 0, yaw - 90, pit] } }; };
  return { ...con(v(30, .95, 4.3, .4), [{ t: 'beam', a: piv, b: 'x:e', w: .0145, c: 'steel' }, { t: 'box', s: [.22, .06, .22], p: [0, .03, 1.75] }, { t: 'disc', on: 'x:pl', rad: .16 }], [{ pr: 6, l: { h: [.25, 0, -.03], to: 12 }, ...P([-.23, 1.0, .38], -28, 4, -.03) }, P([0, 1.36, .54], 0, 0), P([.23, 1.0, .38], 28, 4, -.03)]), };
}
// ---- เครื่องหมุนลำตัว ----
function torsoRot() {
  const b = sit(0, .45, { seat: 0 }), y = b.p[1] + .36, X = r => { const q = (x, z) => [x * cos(r * D) + z * sin(r * D), y, -x * sin(r * D) + z * cos(r * D)]; const w = (x, yy, z) => { const e = q(x, z); return [e[0], yy, e[2], 0, r, 0]; }; return { c: w(0, y - .02, .215), r: w(-.2, y + .02, .3), l: w(.2, y + .02, .3), o: w(0, y - .2, .3), i: [0, y - .52, 0, 0, r, 0], m: w(0, y - .02, .3) }; };
  b.props.push({ t: 'pad', s: [.38, .07, .36], p: [0, .43, .02] }, { t: 'beam', a: [0, 0, 0], b: [0, .4, 0], sq: 1, w: .1 }, { t: 'beam', a: [-.3, .03, 0], b: [.3, .03, 0], sq: 1 }, { t: 'beam', a: [0, .03, -.7], b: [0, .03, .6], sq: 1 }, { t: 'pad', s: [.06, .14, .2], p: [.17, .56, .38], m: 1 }, { t: 'beam', a: [.17, .5, .38], b: [0, .03, .5], w: .022, m: 1 }, { t: 'pad', s: [.34, .24, .05], on: 'x:c' }, { t: 'beam', a: 'x:r', b: 'x:l', w: .018 }, { t: 'beam', a: 'x:m', b: 'x:c', w: .02 }, { t: 'beam', a: 'x:m', b: [0, 1.85, 0], w: .024 }, { t: 'beam', a: [0, 1.85, 0], b: [0, 1.85, -.7], sq: 1 }, { t: 'beam', a: [0, 0, -.7], b: [0, 1.85, -.7], sq: 1 }, { t: 'stack', p: [0, 0, -.86], h: 1.6 }, { t: 'grip', w: .15 });
  const arms = r => ({ aR: { h: (h => [-h[0], h[1] + .0, h[2]])(X(r).r), th: [0, 1, 0], el: [1, -.6, -.2] }, aL: { h: X(r).l.slice(0, 3), th: [0, 1, 0], el: [1, -.6, -.2] } });
  const K = r => ({ sp: [0, 0, r], ...arms(r), x: X(r) }); return con(v(22, .9, 3.8), b.props, [{ ...base(b), ...K(-38) }, K(0), K(38)], { side: 'L', both: ['rectus_abdominis', 'erector_spinae'] });
}
// ---- เครื่องนั่งครันช์ ----
function seatedCrunch() {
  const b = machine(.45, 86, { back: .62 }), S = b.S, piv = [-.3, b.p[1] + .24, b.p[2]], X = q => { const c = [0, S[1] - .06 - piv[1], S[2] + .165 - piv[2]], y = piv[1] + c[1] * cos(q * D) - c[2] * sin(q * D), z = piv[2] + c[1] * sin(q * D) + c[2] * cos(q * D); return { pad: [0, y, z, q, 0, 0], s: [-.3, y, z], t: [.3, y, z] }; };
  const g = q => { const c = [.23, S[1] + .05 - piv[1], S[2] + .285 - piv[2]]; return [.23, piv[1] + c[1] * cos(q * D) - c[2] * sin(q * D), piv[2] + c[1] * sin(q * D) + c[2] * cos(q * D)]; }, th = q => [0, cos(q * D), sin(q * D)];
  return con(v(55, .85, 3.7), [...b.props, { t: 'roll', on: 'x:pad', w: .34, rad: .06 }, { t: 'beam', a: 'x:s', b: 'x:t', w: .016 }, { t: 'beam', a: piv, b: 'x:s', w: .022, m: 0 }, { t: 'beam', a: [.3, piv[1], piv[2]], b: 'x:t', w: .022 }, { t: 'cyl', p: [.3, piv[1], piv[2]], w: .07, rad: .04, m: 1 }, { t: 'beam', a: [.33, piv[1], piv[2]], b: [.33, piv[1], -.45], sq: 1, w: .05, m: 1 }, { t: 'beam', a: [.33, piv[1], -.45], b: [.33, 0, -.45], sq: 1, w: .05, m: 1 }, { t: 'grip', w: .15 }, { t: 'lever', piv: [-.3, piv[1], piv[2]], to: 'handR', w: .03, m: 1 }, { t: 'roll', p: [0, .16, .43], w: .44, rad: .05 }, { t: 'beam', a: [0, .16, .43], b: [0, .03, .3], w: .02 }],
    [{ ...base(b), l: { h: [.12, 0, .4], to: 4 }, sp: [0, 0, 0], nk: 0, a: { h: g(0), th: th(0), el: [.5, -1, -.1] }, x: X(0) }, { sp: [22, 0, 0], nk: 6, a: { h: g(11), th: th(11), el: [.5, -1, -.2] }, x: X(14) }, { sp: [45, 0, 0], nk: 12, a: { h: g(20), th: th(23), el: [.5, -1, -.4] }, x: X(29) }]);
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
  'd-thruster': () => { const q = body(SQ.p, SQ.pr); return con(v(42, 1, 4.7), [{ t: 'db' }], [{ ...SQ, nk: -14, l: LEGS, a: RACK(q.S) }, { p: [0, .63, -.1], pr: 17, nk: -7, a: RACK(body([0, .63, -.1], 17).S) }, { p: UPB.p, pr: 0, nk: 0, a: RACK(UPB.S) }, { a: TOP(UPB.S) }]); },
  'd-snatch': () => { const S = UPB.S, z = .1; return con(v(-40, .95, 4.4), [{ t: 'db', s: 'R' }], [{ p: [0, .43, -.26], pr: 55, py: 0, nk: -18, sp: [0, 6, 6], l: LEGS, aR: { h: [.06, .1, z], th: [-1, 0, 0], el: [1, .1, -.2] }, aL: { u: [.5, -.9, -.15], f: [.35, -.6, .5], th: [0, .4, 1], g: .2 } }, { p: [0, .76, -.08], pr: 18, sp: [0, 0, 0], nk: -4, aR: { h: [.1, .73, .14], el: [1, .2, -.1] }, aL: { u: [.35, -1, -.1], f: [.3, -1, .1] } }, { p: [0, .84, 0], pr: -2, nk: 0, l: { ...LEGS, fp: -12, h: [.17, .02, -.03] }, aR: { h: [.2, 1.2, .16], el: [1, .5, -.1] } }, { p: UPB.p, pr: 0, l: LEGS, aR: { h: [.17, S[1] + .65, S[2] + .01], el: [1, -.1, .3], sh: [4, 0] }, aL: { u: [.25, -1, 0], f: [.2, -1, .1] } }], { side: 'R', both: ['gluteus', 'quadriceps', 'biceps_femoris', 'erector_spinae', 'rectus_abdominis'] }); },
  'd-clean-and-press': () => { const q = { h: [.1, 0, -.03], to: 8 }; return con(v(40, 1, 4.7), [{ t: 'db' }], [{ p: [0, .5, -.28], pr: 54, nk: -18, l: q, a: { h: [.24, .24, .06], th: [0, 0, 1], el: [.4, 0, -1] } }, { p: [0, .78, -.05], pr: 14, nk: -4, a: { h: [.24, .72, .04] } }, { p: UPB.p, pr: 0, nk: 0, a: { h: [.25, 1.12, .3], th: [0, .8, .6], el: [.3, -1, -.6] } }, { p: UPB.p, pr: 0, nk: 0, a: RACK(UPB.S) }, { a: TOP(UPB.S) }]); },
  'd-man-maker': manMaker,
  'd-devil-press': devilPress,
  // เคตเทิลเบล / แลนด์ไมน์
  'f-kettlebell-windmill': () => windmill([{ t: 'kb', s: 'R', tilt: -40 }]),
  'f-kettlebell-turkish-get-up': () => tgu([{ t: 'kb', s: 'R', tilt: -40 }]),
  'f-landmine-rotation': landRot,
  'f-suitcase-carry': () => walk(v(-32, .85, 4.2), [{ t: 'kb', s: 'R', hang: 1 }], q => ({ aR: HANG, aL: swing(q) }), { side: 'L', both: ['rectus_abdominis', 'gluteus', 'forearm', 'trapezius'] }),
  // เคเบิล
  'm-cable-kneeling-crunch': () => { const b = body([0, .44, -.1], 20); b.l = { ...SH, t: [.12, -1, .12] }; b.props = [{ t: 'mat', p: [0, .004, -.1] }]; return crunch(b, v(58, .85, 4, .2), front(1.95, .62, { t: 'rope', o: [0, .13, .06] }), TEMPLE, { tr: 66, fl: 48, pr1: 32, p1: [0, .43, -.14] }); },
  'm-cable-standing-crunch': () => { const b = stand(8, { w: .12 }); b.p[1] -= .012; return crunch(b, v(48, 1, 4.1, -.15), front(2.05, -.5, { t: 'rope', o: [0, .1, -.22] }).map(q => q.t === 'tower' ? tower([0, 0, -.6], 2.15) : q), COLLAR, { fl: 46, pr1: 15, p1: [0, .795, -.06] }); },
  'm-cable-seated-crunch': () => { const b = machine(.45, 84, { stack: 0, back: .5 }); return crunch(b, v(52, .95, 4.1, -.15), [tower([0, 0, -.72], 2.15), cab([0, 2.05, -.62], 'hands', { o: [0, .06, -.24] }), { t: 'rope', o: [0, .06, -.24] }], { fr: 1, u: [.35, -.75, .5], f: [-.22, .95, -.1], th: [-.3, .2, -.93], el: [1, -.4, .2] }, { fl: 44, tr: 0 }); },
  'm-cable-lying-crunch': () => { const b = body([0, .115, .1], -90); b.l = { h: [.13, 0, .5], to: 6 }; b.props = [{ t: 'mat', p: [0, .004, -.1] }]; return crunch(b, v(55, .4, 3.8, -.25, 14), [tower([0, 0, -1.35], 1.4), cab([0, .16, -1.27], 'hands', { o: [0, .03, -.13] }), { t: 'rope', o: [0, .03, -.13] }], { ...TEMPLE, th: [.55, -.15, .8] }, { fl: 38 }); },
  'm-cable-kneeling-oblique-crunch': () => { const b = body([0, .44, -.1], 20); b.l = { ...SH, t: [.12, -1, .12] }; b.props = [{ t: 'mat', p: [0, .004, -.1] }]; return crunch(b, v(38, .85, 4, .2), [tower([.16, 0, .72], 2.05), cab([.16, 1.95, .62], 'hands', { o: [0, .13, .06] }), { t: 'rope', o: [0, .13, .06] }], TEMPLE, { tr: 64, fl: 42, ro: 32, pr1: 30, p1: [0, .43, -.14] }); },
  'm-cable-woodchop-high-to-low': () => chop(1.9, [-.36, 1.52, .26], [.33, .75, .36], { p: [0, .77, 0] }, { p: [.04, .7, -.05], pr: 12, fl: 12 }, { mid: [.02, 1.14, .5], ax0: [.45, 1, .2], ax1: [.45, 1, .2] }),
  'm-cable-woodchop-low-to-high': () => chop(.25, [-.24, .8, .38], [.36, 1.54, .26], { p: [-.04, .69, -.06], pr: 14, fl: 10 }, { p: [.02, .785, 0] }, { mid: [-.02, 1.12, .5], ax0: [-.2, .7, .8], axm: [-.45, 1, .2], ax1: [-.45, 1, .2] }),
  'm-cable-standing-twist': () => chop(1.24, [-.38, 1.24, .36], [.38, 1.24, .36], { p: [0, .79, 0] }, { p: [0, .79, 0] }, { ro: 42, mid: [0, 1.24, .53], legs: { h: [.18, 0, -.03], to: 12 }, ax0: [0, 1, 0], ax1: [0, 1, 0] }),
  'm-cable-pallof-press': () => { const b = stand(2, { w: .16, dip: .02 }); return pallof(b); },
  'm-cable-half-kneeling-pallof-press': () => pallof(halfKneel(0)),
  'm-cable-side-bend': () => { const b = stand(0), K = q => ({ sp: [0, q, 0], aR: { u: [.14, -1, 0], f: [.1, -1, .06], th: [0, .1, 1] } }); return con(v(14, .9, 4, 0, 8, -.2), uno([-.72, .2, 0], [-.8, 0, 0], 1.6), [{ ...base(b), ...K(24), aL: { fr: 1, u: [.7, -.75, -.1], f: [-.75, -.65, .25], th: [0, .8, .5], fd: [-.2, -.5, .8], g: .3 } }, K(-24)], { side: 'L' }); },
  // เครื่อง
  'm-machine-seated-ab-crunch': seatedCrunch,
  'm-machine-torso-rotation': torsoRot,
  'm-captains-chair-knee-raise': () => captain({ t: [.05, .36, 1], s: [.03, -1, -.05], fp: -10 }),
  'm-captains-chair-leg-raise': () => captain({ t: [.05, .02, 1], s: [.04, .04, 1], fp: -25 }, { pr1: -14, fl: 16 }),
  'm-captains-chair-oblique-knee-raise': () => captain({ t: [0, .36, 1], s: [0, -1, -.05], fp: -10 }, { ro: 24, cyc: 1 }),
  'm-ab-coaster': coaster,
  'm-cable-reverse-crunch': () => { const b = body([0, .115, 0], -90), post = { h: [.09, .16, -.93], th: [0, 1, 0], el: [1, .1, .1] }; return con(v(60, .45, 4.1, .05, 14), [{ t: 'mat', p: [0, .004, -.15] }, { t: 'cyl', ax: 'y', p: [.09, .16, -.93], w: .24, rad: .0165, c: 'pad', m: 1 }, { t: 'box', s: [.4, .05, .2], p: [0, .025, -.93] }, tower([0, 0, 1.25], 1.4), cab([0, .16, 1.17], 'ankles'), { t: 'cuff', s: 'R' }, { t: 'cuff', s: 'L' }], [{ p: b.p, pr: -90, sp: [0, 0, 0], l: { t: [.06, .85, .55], s: [.02, -.35, 1], fp: 0 }, a: post }, { p: [0, .165, -.03], pr: -112, sp: [26, 0, 0], l: { t: [.06, .75, -.62], s: [.02, .5, .9], fp: 0 }, a: post }]); },
  // คอ
  'm-machine-neck-flexion': () => { const b = seatNeck(), h = GRIPS(b); return neck(b, v(62, 1, 3.2), -20, 34, { hands: h }); },
  'm-machine-neck-extension': () => { const b = seatNeck(), h = GRIPS(b); return neck(b, v(105, 1, 3.2), 34, -20, { hands: h, back: 1 }); },
  'm-machine-neck-lateral-flexion': () => neckSide(0),
  'm-cable-neck-flexion': () => neck(seatNeck(), v(62, 1, 3.5, -.2), -16, 36, { hands: EDGE, cable: { y: 1.3, z: -.95 } }),
  'm-cable-neck-extension': () => neck(seatNeck(), v(105, 1, 3.5, .2), 34, -20, { hands: THIGH, cable: { y: 1.25, z: 1.0 } }),
  'm-cable-neck-lateral-flexion': () => neckSide(1),
};
// องศาข้อมือสูงสุดของท่าที่จับของอิสระ (ด้ามเอียงในมือได้)
for (const [i, w] of Object.entries({'d-devil-press': 40, 'd-man-maker': 40, 'd-thruster': 40, 'f-landmine-rotation': 40, 'm-cable-kneeling-oblique-crunch': 40, 'm-cable-woodchop-high-to-low': 40})) { const f = A[i]; A[i] = () => ({ ...f(), wm: w }); }
export const specs = ids => Object.fromEntries((ids || Object.keys(A)).filter(i => A[i]).map(i => [i, A[i]()]));
