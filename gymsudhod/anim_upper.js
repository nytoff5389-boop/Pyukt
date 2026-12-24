// ท่าส่วนบน (อก ไหล่ แขน ปีก-ดึงลง): ฟังก์ชันต้นแบบ + 1 บรรทัดต่อท่า
const D = Math.PI / 180, { sin, cos, sqrt, hypot, asin } = Math;
const nrm = v => { const l = hypot(...v) || 1; return v.map(x => x / l); };
const perp = (t, f) => { f = nrm(f); const d = t[0] * f[0] + t[1] * f[1] + t[2] * f[2]; return nrm(t.map((x, i) => x - f[i] * d)); };
const arm = (u, f, th, o) => ({ u, f, th: perp(th, f), ...o }); // แขนตามทิศ + นิ้วโป้งตั้งฉากปลายแขน
const mv = (v, d) => v.map((x, i) => x + (d[i] || 0));
// พิกัดลำตัว: loc = จากเชิงกราน, sho = จากข้อไหล่, dir = ทิศ (ออกข้าง, ขึ้นตามกระดูกสันหลัง, ออกหน้าอก)
const body = (p, pr = 0) => { const c = cos(pr * D), s = sin(pr * D), loc = (x, y, z) => [x, p[1] + y * c - z * s, p[2] + y * s + z * c]; return { p, pr, loc, sho: (x, a, f) => loc(x, .518 + a, -.034 + f), dir: (x, a, f) => [x, a * c - f * s, a * s + f * c], S: loc(.155, .518, -.034) }; };
const PRO = [-1, 0, 0], SUP = [1, 0, 0], NEU = [0, 0, 1], UP = [0, 1, 0];
const v = (yaw, y = .85, d = 3.8, z = 0, pitch = 8, x = 0) => ({ yaw, pitch, at: [x, y, z], d });
const FEET = { h: [.1, 0, -.03] }, HIP = { h: [.2, .9, .03], th: [.3, .2, -1], el: [1, .1, -.5], g: .5 };
const hipHand = b => ({ ...HIP, h: b.loc(.2, .085, .03) });
const SPLIT = { lR: { h: [.1, 0, -.3], fp: 0, to: 12 }, lL: { h: [.1, 0, .2], to: 4 } }, PS = [0, .775, -.05];
const reach = (S, x, L = .575) => sqrt(Math.max(.01, L * L - (x - S[0]) ** 2)); // ระยะเหยียดแขนที่ความกว้าง x
const con = (view, props, k, o) => ({ first: 'con', view, props, k, ...o }), ecc = (view, props, k, o) => ({ first: 'ecc', view, props, k, ...o });

// ---- อุปกรณ์ประกอบ ----
const TOOL = { db: [{ t: 'db' }], bar: [{ t: 'bar' }], ez: [{ t: 'ez' }], dbR: [{ t: 'db', s: 'R' }], none: [] };
const tower = (p, h) => ({ t: 'tower', p, h });
const cab = (from, to, o) => ({ t: 'cable', from, to, ...o });
const duo = (x, y, z, h = 2.15) => [{ ...tower([x, 0, z - .06], h), m: 1 }, { ...cab([-x + .06, y, z], 'handR'), m: 1 }, { t: 'dhandle' }, { t: 'beam', a: [-x, h, z - .06], b: [x, h, z - .06], sq: 1 }]; // รอกคู่สองฝั่ง
const uno = (from, tw, h) => [tower(tw, h), cab(from, 'handR'), { t: 'dhandle', s: 'R' }];
const front = (y, z, att) => { const o = att.t === 'rope' || att.t === 'vhandle' ? { o: att.o } : {}; return [tower([0, 0, z + .1], Math.max(1.3, y + .1)), cab([0, y, z], 'hands', o), att]; };
const ropeTo = (from, h) => ({ t: 'rope', o: nrm(from.map((x, i) => x - (i ? h[i] : 0))).map(x => +(x * .13).toFixed(3)) });
const BENCHY = .105;
// นอนบนม้านั่งมุม inc (ลบ = หัวต่ำ)
function lie(inc = 0, h = inc < 0 ? .6 : .43) {
  const c = cos(inc * D), s = sin(inc * D), al = inc > 8 ? (.1 - BENCHY * c) / s : -.02, b = body([0, h + BENCHY * c + al * s, BENCHY * s - al * c], inc - 90);
  b.sp = [inc === 0 ? -8 : -4, 0, 0]; b.inc = inc; b.h = h; b.props = [{ t: 'bench', h, inc, ...(inc < 0 ? { seat: .2 } : {}), ...(inc > 20 ? { st: 8 } : {}) }];
  b.l = { h: [.25, 0, .42], to: 15 };
  if (inc < 0) { b.l = { t: [.12, .12, 1], s: [0, -.9, .42], fp: -5 }; b.props.push({ t: 'roll', p: [0, h + .02, .36], w: .5, rad: .07 }, { t: 'roll', p: [0, h - .2, .68], w: .5, rad: .05 }, { t: 'beam', a: [0, .05, .4], b: [0, h, .36], sq: 1, w: .05 }, { t: 'beam', a: [0, h - .05, .36], b: [0, h - .2, .68], w: .04 }); }
  if (inc > 0) b.l.h = [.22, 0, .47];
  return b;
}
function floorLie() { const b = body([0, .115, .1], -90); b.sp = [0, 0, 0]; b.props = [{ t: 'mat', p: [0, .004, -.1] }]; b.l = { h: [.16, 0, .52], to: 8 }; b.h = 0; b.floor = 1; b.inc = 0; return b; }
const base = b => ({ p: b.p, pr: b.pr, sp: b.sp || [0, 0, 0], ...(b.l ? { l: b.l } : {}) });
const LV = b => v(b.floor ? 50 : 52, b.floor ? .4 : b.inc > 20 ? .75 : .6, b.floor ? 3.2 : 3.6, -.15, b.floor ? 18 : 12);

// ---- ดัน (นอน/เอียง/พื้น) ----
function press({ inc = 0, floor, tool = 'db', w = .36, wt, th = PRO, tuck = .5, al = -.12, fr, topz = .06, props = [], one, smith, el, sh = -8, view, k3 }) {
  const b = floor ? floorLie() : lie(inc), bar = tool !== 'db' && tool !== 'cable', T = th === 'neu' ? b.dir(0, 1, 0) : th; wt = wt ?? (bar ? w : Math.min(w, .22));
  let lo = b.sho(w, al, fr ?? (bar ? .22 : .14)); if (floor) lo[1] = Math.max(lo[1], .36);
  const S = b.S, tz = smith ? lo[2] : S[2] + topz + .02, up = reach(S, wt, .56), hi = [wt, S[1] + sqrt(Math.max(.05, up * up - (tz - S[2]) ** 2)), tz];
  const E = el || b.dir(1, -tuck, -.6), hand = h => ({ h, th: T, el: E, sh: [-3, sh] });
  const K = (h, side) => one ? { aR: hand(h), aL: { h: [.17, b.h - .04, b.p[2] - .15], th: NEU, el: [1, 0, -.3] } } : { a: hand(h) };
  const pr = [...b.props, ...(smith ? [{ t: 'smith', z: lo[2] }] : TOOL[tool] || []), ...props];
  if (bar && !smith && !floor) pr.push({ t: 'rack', z: S[2] - .24, hook: S[1] + .44, h: Math.max(1.2, S[1] + .7) });
  if (tool === 'cable') pr.push(...duo(1.0, .22, S[2] + .02, 1.5).slice(0, 3));
  return (tool === 'cable' ? con : ecc)(view || LV(b), pr, tool === 'cable' ? [{ ...base(b), ...K(lo) }, K(hi)] : [{ ...base(b), ...K(hi) }, K(lo)], one ? { side: 'R' } : {});
}
// ---- ฟลาย ----
function fly({ inc = 0, floor, cable, bend = .42, low = -.05 }) {
  const b = floor ? floorLie() : lie(inc), T = b.dir(0, 1, 0), open = arm(b.dir(1, -.18, floor ? .0 : low), b.dir(.9, -.15, floor ? .3 : bend), T, { sh: [-3, -8] }), shut = arm(b.dir(.16, -.03 - inc * .004, 1), b.dir(-.34, -.03, .95), T, { sh: [-3, 0] });
  const pr = [...b.props, ...(cable ? duo(1.05, .2, b.S[2], 1.5).slice(0, 3) : TOOL.db)], k0 = base(b);
  return cable ? con(LV(b), pr, [{ ...k0, a: open }, { a: shut }]) : ecc(LV(b), pr, [{ ...k0, a: shut }, { a: open }]);
}
// ---- เครื่องนั่งดัน: คานหมุนคำนวณให้ความยาวคงที่ ----
function machine(h, inc = 82, o = {}) { const b = body([0, h + .1, .085], inc - 90 + 2); b.sp = [0, 0, 0]; b.l = { h: [.17, 0, .45], to: 10 }; b.h = h; b.props = [{ t: 'bench', h, inc, back: o.back || .8, seat: .38, st: 4 }]; if (o.stack !== 0) b.props.push({ t: 'stack', p: [0, 0, -.72], h: 1.6, lift: o.lift ?? .3 }); return b; }
function levers(a, c, { up = 1, len = .75, x, m = 1, post = -.55, back, s = 'R' } = {}) { // a,c = จุดมือเริ่ม/จบ [out,y,z]
  const dy = c[1] - a[1], dz = c[2] - a[2], L = hypot(dy, dz) || 1; let n = [dz / L, -dy / L]; if (back ? n[1] > 0 : (n[0] < 0) === (up > 0)) n = n.map(q => -q); const r = sqrt(Math.max(.02, len * len - L * L / 4)), X = x ?? (a[0] + c[0]) / 2 + .1, sx = s === 'R' ? -1 : 1;
  const pv = [sx * X, (a[1] + c[1]) / 2 + n[0] * r, (a[2] + c[2]) / 2 + n[1] * r], P = [{ t: 'lever', piv: pv, to: 'hand' + s, m }];
  P.push({ t: 'beam', a: pv, b: [sx * .3, pv[1], post], sq: 1, w: .05, m }, { t: 'beam', a: [sx * .3, 0, post], b: [sx * .3, Math.max(pv[1], .4), post], sq: 1, w: .06, m }, { t: 'beam', a: [-.3, Math.max(pv[1], .4), post], b: [.3, Math.max(pv[1], .4), post], sq: 1, w: .06 }, { t: 'beam', a: [-.3, .03, post], b: [.3, .03, post], sq: 1, w: .06 }, { t: 'beam', a: [0, .03, post], b: [0, .03, .3], sq: 1, w: .06 }); return P;
}
function mpress({ h = .45, inc = 82, w = .32, w2, al = -.14, al2 = -.1, fr = .15, fr2 = .55, neu, tuck = .5, view = v(38, .8, 3.4), up = -1 }) {
  const b = machine(h, inc), S = b.S, a = b.sho(w, al, fr), W2 = w2 ?? w - .05, c = b.sho(W2, al2, 0), d = b.dir(0, 0, 1), r = sqrt(.6 ** 2 - (W2 - .155) ** 2 - al2 * al2), e = mv(c, [0, d[1] * r, d[2] * r]), th = neu ? b.dir(0, 1, 0) : PRO, el = b.dir(1, -tuck, -.7);
  return con(view, [...b.props, ...levers(a, e, { up }), { t: 'grip' }], [{ ...base(b), a: { h: a, th, el, sh: [-3, -8] } }, { a: { h: e } }]);
}
function mfly({ pads }) { // เพ็คเด็ค / ฟลายเครื่อง
  const b = machine(.45, 84), T = UP, top = 1.95, piv = [-.2, top, b.S[2]], pr = [...b.props, { t: 'beam', a: [-.2, top, -.72], b: [-.2, top, .1], sq: 1, m: 1 }, { t: 'beam', a: [-.3, top, -.72], b: [.3, top, -.72], sq: 1 }, { t: 'beam', a: [-.3, 0, -.72], b: [-.3, top, -.72], sq: 1, m: 1 }];
  if (pads) { const o = { u: [1, -.12, -.02], f: [.05, 1, .12], th: [0, .1, -1] }, c = { u: [.1, -.12, 1], f: [-.05, 1, .05], th: [-1, 0, .1] }; const pt = (u, k) => { const q = nrm(u); return [-(.155 + q[0] * k), b.S[1] + q[1] * k + .13, b.S[2] + q[2] * k + 0]; };
    const xo = (s, u, q) => { const z = pt(u, .27), e = nrm(u); return [(z[0] - 0) * s, z[1], z[2] + .0, 0, q * s, 0]; };
    pr.push({ t: 'pad', s: [.05, .34, .16], on: 'x:r' }, { t: 'pad', s: [.05, .34, .16], on: 'x:l' }, { t: 'lever', piv, to: 'x:r', o: [0, .14, 0], w: .045 }, { t: 'lever', piv: [.2, top, piv[2]], to: 'x:l', o: [0, .14, 0], w: .045 });
    const P = (u, f, q) => { const e = nrm(u), g = [e[0] * .285, e[1] * .285, e[2] * .285], n = q === 90 ? [0, 0, .075] : [-.075, 0, 0], X = .155 + g[0] + n[0] * 1, Y = b.S[1] + g[1] + .14, Z = b.S[2] + g[2] + n[2]; return { r: [-X, Y, Z, 0, q, 0], l: [X, Y, Z, 0, -q, 0] }; };
    return con(v(30, .95, 3.4), pr, [{ ...base(b), a: arm(o.u, o.f, [0, 0, -1], { g: .7, sh: [0, -8] }), x: P(o.u, o.f, 90) }, { a: arm([.62, -.12, .8], [0, 1, .1], [-.8, 0, -.6], { g: .7 }), x: (() => { const q = nrm([.62, -.12, .8]), X = .155 + q[0] * .285 - .055, Y = b.S[1] + .11, Z = b.S[2] + q[2] * .285 + .05; return { r: [-X, Y, Z, 0, 45, 0], l: [X, Y, Z, 0, -45, 0] }; })() }, { a: arm(c.u, c.f, [-1, 0, .1], { g: .7 }), x: P(c.u, c.f, 0) }]); }
  pr.push({ t: 'lever', piv, to: 'handR', o: [0, .06, 0], w: .045, m: 1 }, { t: 'grip' });
  return con(v(30, .95, 3.4), pr, [{ ...base(b), a: arm([1, -.2, -.02], [.95, -.12, .35], T, { sh: [-2, -8] }) }, { a: arm([.18, -.2, 1], [-.36, -.02, .95], T) }]);
}
// ---- เคเบิลยืน: ฟลาย/ดัน ----
function cfly({ pr = 10, y, z = -.3, o, c, th = UP, one, prs, x = 1.05 }) {
  const b = body(PS, pr), k0 = { p: PS, pr, nk: -pr * .5, ...SPLIT }, open = prs ? { h: b.sho(.3, -.1, .1), th: PRO, el: [1, -.3, -.8] } : arm(...o.map(q => b.dir(...q)), th), shut = prs ? { h: b.sho(.2, -.06, .54), th: PRO, el: [1, -.2, -.2] } : arm(...c.map(q => b.dir(...q)), th);
  if (one) return con(v(-28, 1, 3.7), uno([-x, y, z], [-x - .06, 0, z - .05]), [{ ...k0, aR: open, aL: hipHand(b) }, { aR: shut }], { side: 'R' });
  return con(v(28, .95, 4.2), duo(x, y, z), [{ ...k0, a: open }, { a: shut }]);
}

// ---- ข้อศอกเป็นบานพับ: deg = องศางอศอก, lat = ปลายแขนเบนออก(+)/เข้า(-), kind = pro|sup|neu หรือ [เวกเตอร์นิ้วโป้ง] ----
function hinge(u, deg, kind = 'neu', lat = u[0] * .6, o = {}) {
  u = nrm(u); const y = nrm([0, u[1], u[2]]), g = [0, y[2], -y[1]], c = cos(deg * D), s = sin(deg * D), f = nrm([lat, ...[1, 2].map(i => y[i] * c + g[i] * s)]), n = [0, ...[1, 2].map(i => -y[i] * s + g[i] * c)];
  const th = Array.isArray(kind) ? kind : kind === 'neu' ? n : kind === 'pro' ? PRO : kind === 'sup' ? SUP : nrm(mv([(kind === 'semi' ? 1 : -1) * .9, 0, 0], n.map(q => q * .45))); // semi/semip = จับเอียงบน EZ
  return { u, f, th: perp(th, f), ...o };
}
const fromS = (y, z, pr) => { const c = cos(pr * D), s = sin(pr * D); return body([0, y - .518 * c - .034 * s, z - .518 * s + .034 * c], pr); };
// ---- ท่าตั้งต้น ----
const stand = (pr = 0, o = {}) => { const s = sin(pr * D), b = body([0, .812 - Math.max(0, pr - 12) * .0012 - (o.dip || 0), -.17 * s - (o.dip || 0) * .3], pr); b.l = o.l || { h: [o.w || .1, 0, -.03], to: 8 }; b.props = []; b.nk = pr > 25 ? -pr * .35 : 0; return b; };
const split = (pr = 6, lead = 'L') => { const b = body(PS, pr); b.l = null; b.lr = lead === 'L' ? SPLIT : { lL: { h: [.1, 0, -.3], to: 12 }, lR: { h: [.1, 0, .2], to: 4 } }; b.props = []; return b; };
const sit = (pr = 0, h = .43, o = {}) => { const b = body([0, h + .1, 0], pr); b.h = h; b.l = { h: [o.w || .13, 0, o.fz || .43], to: 8 }; b.props = o.seat === 0 ? [] : [{ t: 'bench', h, p: [0, 0, -.2] }]; b.nk = pr > 25 ? -pr * .4 : 0; return b; };
const sitBack = (inc = 82, h = .45) => { const b = machine(h, inc, { stack: 0 }); return b; };
const SH = { t: [0, -1, 0], s: [0, -.06, -1], fp: -65 };
const halfKneel = (pr = 4) => { const b = body([0, .455, -.02], pr); b.l = null; b.lr = { lR: { t: [0, -1, -.06], s: [0, -.03, -1], fp: -65 }, lL: { h: [.1, 0, .4], to: 4 } }; b.props = [{ t: 'mat' }]; return b; };
const kneel = (pr = 2) => { const b = body([0, .455, 0], pr); b.l = { ...SH, t: [.12, -1, 0] }; b.props = [{ t: 'mat', p: [0, .004, -.2] }]; return b; };
const longSit = () => { const b = body([0, .1, 0], 0); b.l = { t: [.35, -.02, 1], s: [.35, -.06, 1], fp: 0 }; b.props = [{ t: 'mat', p: [0, .004, .3] }]; return b; };
function prone(inc = 35, al = .1, h = .43) { // คว่ำอกพิงเบาะเอียง
  const c = cos(inc * D), s = sin(inc * D), d = .125, b = body([0, h + c * d + s * al, -s * d + c * al], 90 - inc); b.sp = [0, 0, 0]; b.inc = inc; b.nk = -10; b.props = [{ t: 'bench', h, inc, seat: 0, r: [0, 180, 0] }];
  const fy = .125, r = .735; b.l = { b: [.15, 0, b.p[2] - sqrt(Math.max(.02, r * r - (b.p[1] - fy) ** 2)) - .03], fp: -42, to: 5 }; return b;
}
function side(inc = 0) { // นอนตะแคงซ้าย มือขวาอยู่บน หัวไป +x
  const h = .43, b = { p: [0, h + .165, 0], pr: 0, pl: -90 }; b.props = [{ t: 'bench', h, r: [0, -90, 0], p: [.0, 0, 0], inc }];
  b.lr = { lR: { t: [.62, .02, .8], s: [.7, -.05, -.75], fp: -20 }, lL: { t: [-.62, -.1, .8], s: [-.7, -.02, -.75], fp: -20 } }; b.S = [-.518, h + .165 + .155, -.034]; b.nk = 5;
  if (inc) { const a = inc * D; b.pl = inc - 90; b.p = [.05, h + .17 * cos(a) + .03, 0]; b.lr = { lR: { h: [.62, 0, .12], to: 0, kn: [.2, .1, 1] }, lL: { h: [-.5, 0, -.06], to: 0, kn: [-.2, .1, 1] } }; }
  return b;
}
const B0 = b => ({ p: b.p, pr: b.pr, ...(b.pl ? { pl: b.pl } : {}), sp: b.sp || [0, 0, 0], nk: b.nk || 0, ...(b.l ? { l: b.l } : {}), ...(b.lr || {}) });
const mk = (b, vw, props, arms, o = {}) => ({ first: 'con', view: vw, props: [...b.props, ...props], k: arms.map((a, i) => ({ ...(i ? {} : B0(b)), ...a })), ...o });
const two = (...as) => as.map(a => ({ a })), one = (b, ...as) => as.map((a, i) => i ? { aR: a } : { aR: a, aL: b.rest || hipHand(b) });
const RT = { side: 'R' };
const thighHand = { h: [.14, .64, .28], fd: [0, -.15, 1], th: [-1, 0, 0], g: .25, el: [1, 0, -.4] };

// ---- เหยียดศอก (pushdown / overhead / skull crusher / kickback) ----
const elbow = (b, vw, props, { u, u2 = u, d0, d1, kind, lat, lat2 = lat, single, sh, ecc: E, kind2 = kind }) => { const a = hinge(u, d0, kind, lat, sh ? { sh } : {}), c = hinge(u2, d1, kind2, lat2); const r = mk(b, vw, props, single ? one(b, a, c) : two(a, c), single ? RT : {}); if (E) r.first = 'ecc'; return r; };
const VT = v(118, 1, 3.6), VTR = v(-118, 1, 3.6);
const pushdown = (att, o = {}) => { const b = stand(11, { dip: .01 }); return elbow(b, v(75, 1.05, 3.7, .15), front(2.0, .5, att), { u: [.1, -1, .06], d0: 105, d1: 3, ...o }); };
const overhead = (b, vw, props, o = {}) => elbow(b, vw, props, { u: [.04, 1, .12], d0: 125, d1: 6, kind: 'neu', lat: -.2, ...o });
const skull = (b, props, o = {}) => elbow(b, v(65, b.floor ? .4 : .65, 3.3, -.3, 10), props, { u: [0, 1, -.12], d0: 3, d1: 120, kind: 'pro', lat: -.05, ecc: 1, ...o });
const kick = (b, vw, props, o = {}) => elbow(b, vw, props, { u: b.dir(.08, -1, -.1), u2: b.dir(.08, -1, -.22), d0: 92, d1: 3, kind: 'neu', lat: .05, ...o });

// ---- เคิร์ล ----
const VC = v(38, .95, 3.6), VCR = v(-38, .95, 3.6);
const curl = (b, props, { u = [.08, -1, .0], u2 = mv(u, [0, 0, .16]), d0 = 8, d1 = 132, kind = 'sup', kind2 = kind, lat = .05, lat2 = lat, single, vw, sh, g } = {}) => mk(b, vw || (single ? VCR : VC), props, (single ? q => one(b, ...q) : q => two(...q))([hinge(u, d0, kind, lat, { ...(sh ? { sh } : {}), ...(g !== undefined ? { g } : {}) }), hinge(u2, d1, kind2, lat2)]), single ? RT : {});
const low = (att, z = .5, y = .15) => front(y, z, att);
const drag = props => mk(stand(0), v(60, .95, 3.4), props, two({ h: [.19, .745, .125], th: SUP, el: [.2, -.2, -1] }, { h: [.19, 1.1, .16], el: [.15, -.3, -1], sh: [2, -5] }));
function preacher(props, { kind = 'sup', single, d0 = 12, d1 = 122, lat = .0, mach, high, kind2 = kind } = {}) {
  const b = body([0, .56, 0], high ? 2 : 14); b.l = { h: [.2, 0, .4], to: 12 }; const S = b.S, u = high ? [0, -.1, 1] : [.0, -.68, .73], q = [S[1] + u[1] * .24, S[2] + .02 + u[2] * .24], a = Math.atan2(-u[1], u[2]) / D;
  b.props = [{ t: 'pad', s: [.34, .08, .34], p: [0, .42, -.02] }, { t: 'beam', a: [0, 0, -.02], b: [0, .4, -.02], sq: 1 }, { t: 'pad', s: [.56, .06, .24], p: [0, q[0] - .085 * cos(a * D), q[1] - .085 * sin(a * D)], r: [a, 0, 0] }, { t: 'beam', a: [0, 0, .34], b: [0, q[0] - .12, q[1] - .05], sq: 1 }, { t: 'beam', a: [0, .03, -.3], b: [0, .03, .5], sq: 1 }, { t: 'beam', a: [-.25, .03, .5], b: [.25, .03, .5], sq: 1 }];
  const E = [.155, S[1] + u[1] * .285, S[2] + .03 + u[2] * .285]; if (mach) props = [{ t: 'lever', piv: [-.3, E[1], E[2]], to: 'handR', o: [-.06, 0, 0], w: .035, m: 1 }, { t: 'beam', a: [-.3, E[1], E[2]], b: [-.3, 0, E[2]], sq: 1, m: 1 }, { t: 'beam', a: [-.3, .03, E[2]], b: [.3, .03, E[2]], sq: 1 }, { t: 'stack', p: [0, 0, .85], h: 1.2, r: [0, 180, 0] }, { t: 'grip' }, ...props];
  const o = { sh: [2, 10] }, A0 = hinge(u, d0, kind, lat, o), A1 = hinge(u, d1, kind2, lat); const k = single === 'iso' ? [{ a: A0 }, { aR: A1 }] : single ? [{ aR: A0, aL: { h: [.2, q[0] - .02, q[1] + .02], fd: [0, u[1], u[2]], th: [-1, 0, 0], g: .1, el: [1, 0, 0] } }, { aR: A1 }] : two(A0, A1);
  return mk(b, single ? v(-50, .85, 3.3, .1) : v(50, .85, 3.3, .1), props, k, single ? RT : {});
}
// ปลายแขนวางบนต้นขา: กระดกข้อมือ
function forearm(props, { kind = 'sup', w0 = -40, w1 = 45, g0, th0, th1, single } = {}) {
  const b = sit(42, .45, { w: .15, fz: .44 }); b.sp = [8, 0, 0]; const u = [-.02, -1, -.06], f = [-.04, -.06, 1], t = kind === 'pro' ? PRO : SUP, A0 = { u, f, th: perp(th0 || t, f), wx: w0, ...(g0 !== undefined ? { g: g0 } : {}) }, A1 = { th: perp(th1 || t, f), wx: w1, ...(g0 !== undefined ? { g: 1 } : {}) };
  return mk(b, single ? v(-50, .7, 2.7, .25) : v(50, .7, 2.7, .25), props, single ? [{ aR: A0, aL: { u, f, th: PRO, g: .2 } }, { aR: A1 }] : two(A0, A1), single ? RT : {});
}
const wrist = (props, w0, w1, { b = stand(0), u = [.08, -1, .0], th, single, vw } = {}) => mk(b, vw || v(single ? -60 : 60, .85, 3), props, (single ? q => one(b, ...q) : q => two(...q))([{ u, f: u, ...w0 }, w1]), single ? RT : {});
const hold = (b, vw, props, a, o = {}) => ({ ...mk(b, vw, props, [a, { ...(a.aR ? { aR: { sh: [1.5, -2] } } : { a: { sh: [1.5, -2] } }) }], o), mode: 'hold' });

// ---- ดันเหนือศีรษะ ----
function ohp(b, vw, props, { w = .3, wt = w, th = PRO, th2 = th, y0 = .03, z0 = .12, z1 = 0, el = [.6, -1, .15], single, top = .6, dip } = {}) {
  const S = b.S, lo = { h: [w, S[1] + y0, S[2] + z0], th, el, sh: [0, 0] }, dy = sqrt(top * top - (wt - .155) ** 2 - z1 * z1), hi = { h: [wt, S[1] + dy, S[2] + z1], th: th2, el: [1, -.2, .1], sh: [4, 0] };
  const wr = single ? q => one(b, ...q) : q => two(...q); if (!dip) return mk(b, vw, props, wr([lo, hi]), single ? RT : {});
  const d = [0, -.1, -.02], l = b.l, up = { b: [.1, 0, .09], fp: -14 }; const lo2 = { ...lo, h: mv(lo.h, d) }, mid = { h: [(w + wt) / 2, S[1] + .2, S[2] + z0 * .8], sh: [2, 0] };
  const r = mk(b, vw, props, two(lo, lo2, mid, hi)); r.k[1].p = mv(b.p, d); r.k[2].p = mv(b.p, [0, .008, 0]); r.k[3].p = b.p; return r;
}
const smithZ = z => [{ t: 'smith', z }];
// ---- ยกแขน ----
const arcs = (b, vw, props, a, c, o = {}) => mk(b, vw, props, o.single ? one(b, a, c) : two(a, c), o.single ? RT : {});
const VS = v(25, 1, 3.7), VSR = v(-25, 1, 3.7), VB = v(150, 1, 3.7), VBR = v(-150, 1, 3.7);
const LAT0 = arm([.16, -1, .02], [.1, -1, .16], NEU), LAT1 = arm([1, -.06, .28], [1, -.08, .46], [0, 0, 1]);
const FR0 = arm([.1, -1, .1], [.02, -1, .18], PRO), FR1 = arm([.08, -.02, 1], [-.02, .06, 1], PRO);
const REV = (b, th = b.dir(0, 1, 0)) => [arm([.08, -1, .05], [-.08, -1, .05], [0, 0, 1]), arm(b.dir(1, .0, -.05), b.dir(1, 0, .2), th, { sh: [0, -14] })]; // ฟลายหลัง
const shrug = (b, vw, props, u, f, th, o = {}) => mk(b, vw, props, two({ u, f, th: perp(th, f), sh: [-2, 0] }, { sh: [22, o.ret || -2] }));
// ---- ดึงแถวศอกกาง ----
const wideRow = (b, vw, props, { w = .38, x0 = w, h1 } = {}) => mk(b, vw, props, two({ h: [x0, b.S[1] - sqrt(.57 ** 2 - (x0 - .155) ** 2), b.S[2] + .02], th: PRO, el: b.dir(1, .1, -.3) }, { h: h1 || [w, b.S[1] - .27, b.S[2] - .02], el: b.dir(1, 0, -.8), sh: [0, -14] }));
// ---- พุชอัพ: หมุนรอบปลายเท้า ----
function plank({ w = .27, hand = .03, foot = 0, up = .56, dn = .2, dz = -.02, dz2 = dz - .06, knees, el = [1, .3, -.8], props = [], fd = [0, 0, 1], g = 0, th = PRO, vw, k = [], fp = -72, x = {} }) {
  const at = (Sy) => { if (knees) { const L = .405 + .5, t = asin((Sy - .06) / L), pr = 90 - t / D, p = [0, .055 + .405 * sin(t), .405 * cos(t)]; return body(p, pr); } const an = [foot + .13, .045], L = .752 + .52, t = asin((Sy - an[0] + .03) / L); return body([0, an[0] + .752 * sin(t), an[1] + .752 * cos(t)], 90 - t / D); };
  const a = at(hand + up), c = at(hand + dn), hz = a.S[2] + dz, H = { h: [w, hand, hz], th, el, g, ...(g < .5 ? { fd } : {}) }, l = knees ? { t: a.dir(.1, -1, 0), s: [0, .25, -1], fp: -50 } : { b: [.08, foot, 0], fp, kn: [0, -1, 0], to: 0 };
  const mv0 = q => knees ? q.p : q.p; const D0 = { p: mv0(a), pr: a.pr, nk: -12, l, a: { ...H, sh: [0, 6] } }, D1 = { p: mv0(c), pr: c.pr, ...(knees ? { l: { t: c.dir(.1, -1, 0) } } : {}), a: { sh: [0, -8] } };
  return ecc(vw || v(62, .35 + hand * .5, 3.4, .6, 10), typeof props === 'function' ? props(hz, a, c) : props, [D0, D1]);
}
// ---- ดิป ----
function dip({ lean = 8, lean1 = lean, assist, w = .25, legs, dy = .3 }) {
  const Y = 1.2, a = fromS(Y + .565, .03 + lean1 * .002, lean1), c = fromS(Y + dy, .1 + lean * .003, lean), l = assist ? { t: [.1, -1, 0], s: [0, -.03, -1], fp: -60 } : legs || { t: [.06, -1, .02], s: [0, -.45, -1], fp: -40 }, P = [{ t: 'dipbars', h: Y - .016, w, z: 0 }], X = {};
  if (assist) { P.push({ t: 'pad', s: [.44, .07, .34], on: 'x:k' }, { t: 'lever', piv: [0, .5, .95], to: 'x:k', w: .05 }, { t: 'tower', p: [0, 0, .95], h: 1.9 }, { t: 'stack', p: [0, 0, 1.12], r: [0, 180, 0], h: 1.75, lift: .3 }); }
  const K = b => assist ? { x: { k: [0, b.p[1] - .405 - .095, b.p[2] - .16, 0, 0, 0] } } : {};
  const r = ecc(assist ? v(130, 1, 4.1) : v(62, 1.15, 4), P, [{ p: a.p, pr: lean1, l, a: { h: [w, Y, 0], th: NEU, el: [lean > 20 ? .6 : .15, 0, -1], sh: [-6, 0] }, ...K(a) }, { p: c.p, pr: lean, nk: 0, ...K(c) }]); return r;
}
// ---- ดึงลง ----
function pulldown({ w = .4, w1 = w, th = PRO, att = { t: 'straight', len: 1.1, bend: 1 }, b, el0 = [1, -.6, -.2], el1 = [.5, -1, -.3], single, z1 = .17, y1 = -.0, lean = -6, lean1 = -16, props, vw, h0, z0 = .2, top }) {
  b = b || (() => { const q = body([0, .57, 0], lean); q.l = { h: [.15, 0, .36], to: 8 }; q.props = [{ t: 'pad', s: [.36, .07, .36], p: [0, .43, 0] }, { t: 'beam', a: [0, 0, 0], b: [0, .4, 0], sq: 1 }, { t: 'beam', a: [0, .03, -.3], b: [0, .03, .7], sq: 1 }, { t: 'roll', p: [0, .705, .27], w: .5, rad: .055 }, { t: 'beam', a: [0, .7, .27], b: [0, .62, .7], sq: 1, w: .05 }]; q.rest = thighHand; return q; })();
  const S = b.S, r = top || .615, h = h0 || [w, S[1] + sqrt(r * r - (w - .155) ** 2 - (z0 - S[2]) ** 2), z0], e = body(b.p, lean1), c = [w1, e.S[1] + y1, e.S[2] + z1];
  props = props || [tower([0, 0, .7], 2.3), { t: 'beam', a: [0, 2.28, .7], b: [0, 2.28, .2], sq: 1 }, cab([0, 2.22, .24], 'hands', att.t === 'vhandle' ? { o: att.o } : {}), { t: 'stack', p: [0, 0, .95], r: [0, 180, 0], h: 1.7, lift: .4 }, att];
  const A0 = { h, th, el: el0, sh: [9, 2] }, A1 = { h: c, el: el1, sh: [-5, -8] }; const r1 = mk(b, vw || v(148, 1.15, 4.2, .1), props, single ? one(b, A0, A1) : two(A0, A1), single ? RT : {}); r1.k[1].pr = lean1; return r1;
}
function assistedPull({ w, th, el1 }) { const Y = 2.12, a = fromS(Y - .6, -.02, 2), c = fromS(Y - .2, -.13, -8), l = { t: [.1, -1, 0], s: [0, -.03, -1], fp: -60 }, x = b => ({ k: [0, b.p[1] - .5, b.p[2] - .14, 0, 0, 0] });
  return { first: 'con', view: v(145, 1.25, 4.6), props: [{ t: 'pullbar', h: Y, z: 0, w: .62 }, { t: 'pad', s: [.44, .07, .34], on: 'x:k' }, { t: 'lever', piv: [0, .75, .95], to: 'x:k' }, tower([0, 0, .95], 2.1), { t: 'stack', p: [0, 0, 1.12], r: [0, 180, 0], h: 1.8, inv: 1 }, { t: 'beam', a: [-.62, .03, 0], b: [-.62, .03, .95], sq: 1, m: 1 }, { t: 'beam', a: [-.62, .03, .95], b: [.62, .03, .95], sq: 1 }, ...(th === NEU ? [{ t: 'grip' }, { t: 'beam', a: [-w, Y, -.12], b: [-w, Y, .12], w: .03, c: 'steel', m: 1 }] : [])],
    k: [{ p: a.p, pr: 2, l, a: { h: [w, Y, 0], th, el: [1, -.5, .1], sh: [8, 0] }, x: x(a) }, { p: c.p, pr: -8, nk: -8, a: { el: el1, sh: [-4, -8] }, x: x(c) }] }; }
const straightArm = (b, vw, props, a, c, o = {}) => mk(b, vw, props, o.single ? one(b, a, c) : two(a, c), o.single ? RT : {});
// ---- แลนด์ไมน์: ปลายบาร์อยู่ที่มือ ----
function landmine(b, vw, piv, h0, h1, o) { const P = h => { const q = o.x ? [(o.two ? 0 : -h[0]), h[1], h[2]] : [0, h[1], h[2]], X = o.two ? 0 : -h[0], d = nrm([piv[0] - X, piv[1] - h[1], piv[2] - h[2]]), c = [X, h[1], h[2]], at = .2; return { e: [X - d[0] * .03, h[1] - d[1] * .03, h[2] - d[2] * .03, 0, 0, 0], d: [c[0] + d[0] * at, c[1] + d[1] * at, c[2] + d[2] * at, Math.abs(d[2]) > .5 ? asin(-d[1]) / D : 0, Math.abs(d[2]) > .5 ? -90 : 0, Math.abs(d[2]) > .5 ? 0 : asin(d[1]) / D * Math.sign(d[0])] }; };
  const pr = [{ t: 'beam', a: piv, b: 'x:e', w: .046, c: 'steel' }, { t: 'disc', on: 'x:d', rad: .17 }, { t: 'box', s: [.24, .06, .24], p: [piv[0], .03, piv[2]] }, { t: 'cyl', p: piv, w: .1, rad: .04 }], H = (h, e) => ({ h, th: o.th, el: e || o.el, ...(o.fd ? { fd: o.fd, g: o.g } : {}) });
  const ks = [[h0, o.el], [h1, o.el1 || o.el]].map(([h, e], i) => ({ x: P(h), ...(o.two ? { a: H(h, e) } : { aR: H(h, e), ...(i ? {} : { aL: hipHand(b) }) }) })); return mk(b, vw, pr, ks, o.two ? {} : RT); }

export const A = {
  // อก: เครื่อง
  'm-seated-chest-press': () => mpress({}),
  'm-neutral-grip-chest-press': () => mpress({ neu: 1, w: .24, w2: .2, tuck: 1.4 }),
  'm-incline-machine-press': () => mpress({ inc: 62, al: -.02, al2: .1, fr: .16, up: 1 }),
  'm-decline-machine-press': () => mpress({ al: -.17, al2: -.32, w: .34 }),
  'm-wide-chest-press': () => mpress({ al: -.1, al2: -.24, w: .46, w2: .34, tuck: .2 }),
  'm-lying-lever-bench-press': () => { const b = lie(0), a = b.sho(.34, -.12, .16), c = b.sho(.3, -.08, .54); return con(LV(b), [...b.props, ...levers(a, c, { back: 1, post: -1.4, x: .42, len: .75 }).slice(0, 5), { t: 'disc', p: [.4, .8, -1.4], rad: .2, m: 1 }, { t: 'grip' }], [{ ...base(b), a: { h: a, th: PRO, el: b.dir(1, -.5, -.6), sh: [-3, -8] } }, { a: { h: c } }]); },
  'm-pec-deck': () => mfly({ pads: 1 }),
  'm-lever-seated-fly': () => mfly({}),
  'm-cable-crossover-high': () => cfly({ pr: 22, y: 2.0, o: [[1, .25, 0], [.85, .3, .3]], c: [[.18, -.8, .55], [-.4, -.75, .5]], th: [0, .5, .8] }),
  'm-cable-crossover-mid': () => cfly({ pr: 8, y: 1.35, o: [[1, -.12, -.1], [.9, -.05, .35]], c: [[.16, -.15, 1], [-.36, -.02, .95]] }),
  'm-cable-fly-low-to-high': () => cfly({ pr: 4, y: .18, o: [[.55, -1, -.1], [.55, -.9, .3]], c: [[.1, .05, 1], [-.42, .35, .9]], th: [.7, .7, -.2] }),
  'm-cable-single-arm-fly': () => cfly({ pr: 6, y: 1.35, one: 1, o: [[1, -.12, -.1], [.9, -.05, .35]], c: [[-.15, -.15, 1], [-.65, -.02, .8]] }),
  'm-cable-standing-press': () => cfly({ pr: 12, y: 1.25, prs: 1, z: -.55, x: .7 }),
  'm-cable-lying-press': () => press({ tool: 'cable' }),
  'm-cable-incline-press': () => press({ tool: 'cable', inc: 30, al: -.06 }),
  'm-cable-lying-fly': () => fly({ cable: 1 }),
  'm-cable-incline-fly': () => fly({ cable: 1, inc: 35 }),
  'm-smith-flat-bench-press': () => press({ smith: 1, tool: 'smith' }),
  'm-smith-incline-bench-press': () => press({ smith: 1, tool: 'smith', inc: 35, al: -.05 }),
  'm-smith-decline-bench-press': () => press({ smith: 1, tool: 'smith', inc: -20, al: -.16 }),
  // อก: ดัมเบล
  'd-flat-bench-press': () => press({}),
  'd-incline-bench-press': () => press({ inc: 30, al: -.05 }),
  'd-decline-bench-press': () => press({ inc: -20, al: -.15 }),
  'd-floor-press': () => press({ floor: 1, w: .4 }),
  'd-neutral-grip-bench-press': () => press({ th: 'neu', w: .26, wt: .2, tuck: 1.6, al: -.16 }),
  'd-single-arm-bench-press': () => press({ tool: 'db', one: 1, props: [] }),
  'd-squeeze-press': () => press({ th: 'neu', w: .062, wt: .062, tuck: 1, al: -.12, fr: .22 }),
  'd-incline-squeeze-press': () => press({ th: 'neu', inc: 30, w: .062, wt: .062, tuck: 1, al: -.05, fr: .22 }),
  'd-reverse-grip-bench-press': () => press({ th: SUP, w: .3, wt: .2, tuck: 1.6, al: -.2 }),
  'd-flat-fly': () => fly({}),
  'd-incline-fly': () => fly({ inc: 30 }),
  'd-decline-fly': () => fly({ inc: -20 }),
  'd-floor-fly': () => fly({ floor: 1 }),
};
export const specs = ids => Object.fromEntries((ids || Object.keys(A)).filter(i => A[i]).map(i => [i, A[i]()]));
