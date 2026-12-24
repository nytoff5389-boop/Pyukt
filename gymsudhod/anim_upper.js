// ท่าส่วนบน (อก ไหล่ แขน ปีก-ดึงลง): ฟังก์ชันต้นแบบ + 1 บรรทัดต่อท่า
const D = Math.PI / 180, { sin, cos, sqrt, hypot, asin } = Math;
const nrm = v => { const l = hypot(...v) || 1; return v.map(x => x / l); };
const perp = (t, f) => { f = nrm(f); const d = t[0] * f[0] + t[1] * f[1] + t[2] * f[2]; return nrm(t.map((x, i) => x - f[i] * d)); };
const arm = (u, f, th, o) => ({ u, f, th: perp(th, f), ...o }); // แขนตามทิศ + นิ้วโป้งตั้งฉากปลายแขน
const mv = (v, d) => v.map((x, i) => x + (d[i] || 0));
// พิกัดลำตัว: loc = จากเชิงกราน, sho = จากข้อไหล่, dir = ทิศ (ออกข้าง, ขึ้นตามกระดูกสันหลัง, ออกหน้าอก)
const body = (p, pr = 0) => { const c = cos(pr * D), s = sin(pr * D), loc = (x, y, z) => [x, p[1] + y * c - z * s, p[2] + y * s + z * c]; return { p, pr, loc, sho: (x, a, f) => loc(x, .518 + a, -.034 + f), dir: (x, a, f) => [x, a * c - f * s, a * s + f * c], S: loc(.155, .518, -.034) }; };
const PRO = [-1, 0, 0], SUP = [1, 0, 0], NEU = [0, 0, 1], BK = [0, 0, -1], UP = [0, 1, 0];
const v = (yaw, y = .85, d = 3.8, z = 0, pitch = 8, x = 0) => ({ yaw, pitch, at: [x, y, z], d });
const FEET = { h: [.1, 0, -.03] }, HIP = { th: [0, .8, .5], fd: [-.2, -.5, .8], el: [1, .1, -.6], g: .3 };
const hipHand = b => ({ ...HIP, h: b.loc(.172, .1, .02) });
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
  const K = (h, side) => one ? { aR: hand(h), aL: { h: [.17, b.h - .04, b.p[2] + .02], th: UP, el: [1, .3, -.4] } } : { a: hand(h) };
  const pr = [...b.props, ...(smith ? [{ t: 'smith', z: lo[2] }] : TOOL[tool] || []), ...props];
  if (bar && !smith && !floor) pr.push({ t: 'rack', z: S[2] - .24, hook: S[1] + .44, h: Math.max(1.2, S[1] + .7) });
  if (tool === 'cable') pr.push(...duo(1.0, .22, S[2] + .02, 1.5).slice(0, 3));
  return (tool === 'cable' ? con : ecc)(view || (one ? { ...LV(b), yaw: -50 } : LV(b)), pr, tool === 'cable' ? [{ ...base(b), ...K(lo) }, K(hi)] : [{ ...base(b), ...K(hi) }, K(lo)], one ? { side: 'R' } : {});
}
// ---- ฟลาย ----
function fly({ inc = 0, floor, cable, bend = .42, low = -.05 }) {
  const b = floor ? floorLie() : lie(inc), T = b.dir(0, 1, 0), open = arm(b.dir(1, -.18, floor ? .0 : low), b.dir(.9, -.15, floor ? .3 : bend), T, { sh: [-3, -8] }), shut = arm(b.dir(.16, -.03 - inc * .004, 1), b.dir(-.34, -.03, .95), T, { sh: [-3, 0] });
  const pr = [...b.props, ...(cable ? duo(1.05, .2, b.S[2], 1.5).slice(0, 3) : TOOL.db)], k0 = base(b);
  return cable ? con(LV(b), pr, [{ ...k0, a: open }, { a: shut }]) : ecc(LV(b), pr, [{ ...k0, a: shut }, { a: open }]);
}
// ---- เครื่องนั่งดัน: คานหมุนคำนวณให้ความยาวคงที่ ----
function machine(h, inc = 82, o = {}) { const b = body([0, h + .1, .085], inc - 90 + 2); b.sp = [0, 0, 0]; b.l = { h: [.17, 0, .45], to: 10 }; b.h = h; b.props = [{ t: 'bench', h, inc, back: o.back || .8, seat: .38, st: 4 }]; if (o.stack !== 0) b.props.push({ t: 'stack', p: [0, 0, -.72], h: 1.6, lift: o.lift ?? .3 }); return b; }
function levers(a, c, { up = 1, len = .75, x, m = 1, post = -.55, back, fwd, s = 'R', o = [0, 0, 0] } = {}) { // a,c = จุดมือเริ่ม/จบ [out,y,z]
  const dy = c[1] - a[1], dz = c[2] - a[2], L = hypot(dy, dz) || 1; let n = [dz / L, -dy / L]; if (fwd ? n[1] < 0 : back ? n[1] > 0 : (n[0] < 0) === (up > 0)) n = n.map(q => -q); const r = sqrt(Math.max(.02, len * len - L * L / 4)), X = x ?? (a[0] + c[0]) / 2 + .1, sx = s === 'R' ? -1 : 1;
  const pv = [sx * X, (a[1] + c[1]) / 2 + n[0] * r, (a[2] + c[2]) / 2 + n[1] * r], P = [{ t: 'lever', piv: pv, to: 'hand' + s, o, m }];
  P.push({ t: 'beam', a: pv, b: [sx * .3, pv[1], post], sq: 1, w: .05, m }, { t: 'beam', a: [sx * .3, 0, post], b: [sx * .3, Math.max(pv[1], .4), post], sq: 1, w: .06, m }, { t: 'beam', a: [-.3, Math.max(pv[1], .4), post], b: [.3, Math.max(pv[1], .4), post], sq: 1, w: .06 }, { t: 'beam', a: [-.3, .03, post], b: [.3, .03, post], sq: 1, w: .06 }, { t: 'beam', a: [0, .03, post], b: [0, .03, .3], sq: 1, w: .06 }); return P;
}
const PLATES = [{ t: 'disc', on: 'x:dr', rad: .19, th: .05 }, { t: 'disc', on: 'x:dl', rad: .19, th: .05 }], onLever = (pv, h, q = .38) => { const p = [Math.abs(pv[0]) + (h[0] + .072 - Math.abs(pv[0])) * q + .06, pv[1] + (h[1] - pv[1]) * q, pv[2] + (h[2] - pv[2]) * q]; return { dr: [-p[0], p[1], p[2], 0, 0, 0], dl: [...p, 0, 0, 0] }; }; // แผ่นน้ำหนักติดบนคาน เคลื่อนตามมือ
function mpress({ h = .45, inc = 82, w = .32, w2, al = -.14, al2 = -.1, fr = .15, fr2 = .55, neu, tuck = .5, view = v(38, .8, 3.4), up = -1, plate }) {
  const b = machine(h, inc, plate ? { stack: 0 } : {}), S = b.S, a = b.sho(w, al, fr), W2 = w2 ?? w - .05, c = b.sho(W2, al2, 0), d = b.dir(0, 0, 1), r = sqrt(.6 ** 2 - (W2 - .155) ** 2 - al2 * al2), e = mv(c, [0, d[1] * r, d[2] * r]), th = neu ? b.dir(0, 1, 0) : PRO, el = b.dir(1, -tuck, -.7);
  const L = levers(a, e, { up, o: neu ? [0, -.07, 0] : [-.072, 0, 0] }), X = plate ? [a, e].map(h => ({ x: onLever(L[0].piv, h) })) : [{}, {}];
  return con(view, [...b.props, ...L, { t: 'grip' }, ...(plate ? PLATES : [])], [{ ...base(b), a: { h: a, th, el, sh: [-3, -8] }, ...X[0] }, { a: { h: e }, ...X[1] }]);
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
  const b = body(PS, pr), k0 = { p: PS, pr, nk: -pr * .5, ...SPLIT }, open = prs ? { h: b.sho(.3, -.1, .1), th: PRO, el: [1, -.45, -.8] } : arm(...o.map(q => b.dir(...q)), th), shut = prs ? { h: b.sho(.2, -.06, .54), th: [-1, .1, -.3], el: [1, -.45, -.2] } : arm(...c.map(q => b.dir(...q)), th);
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
const SH = { t: [0, -1, 0], s: [0, -.06, -1], fp: -56 };
const halfKneel = (pr = 4) => { const b = body([0, .455, -.02], pr); b.l = null; b.lr = { lR: { t: [0, -1, -.06], s: [0, -.03, -1], fp: -56 }, lL: { h: [.1, 0, .4], to: 4 } }; b.props = [{ t: 'mat' }]; return b; };
const kneel = (pr = 2) => { const b = body([0, .455, 0], pr); b.l = { ...SH, t: [.12, -1, 0] }; b.props = [{ t: 'mat', p: [0, .004, -.2] }]; return b; };
const longSit = () => { const b = body([0, .1, 0], 0); b.l = { t: [.35, -.02, 1], s: [.35, -.06, 1], fp: 0 }; b.props = [{ t: 'mat', p: [0, .004, .3] }]; return b; };
function prone(inc = 35, al = .1, h = .43) { // คว่ำอกพิงเบาะเอียง
  const c = cos(inc * D), s = sin(inc * D), d = .125, b = body([0, h + c * d + s * al, -s * d + c * al], 90 - inc); b.sp = [0, 0, 0]; b.inc = inc; b.nk = -10; b.props = [{ t: 'bench', h, inc, seat: 0, r: [0, 180, 0] }];
  const fy = .125, r = .7; b.l = { b: [.15, 0, b.p[2] - sqrt(Math.max(.02, r * r - (b.p[1] - fy) ** 2)) - .03], fp: -42, to: 5 }; return b;
}
function side(inc = 0) { // นอนตะแคงซ้าย มือขวาอยู่บน หัวไป +x
  const h = .43, b = { p: [0, h + .165, 0], pr: 0, pl: -90 }; b.props = [{ t: 'bench', h, r: [0, -90, 0], p: [.0, 0, 0], inc }];
  b.lr = { lR: { t: [.62, .02, .8], s: [.7, -.05, -.75], fp: -20 }, lL: { t: [-.62, -.1, .8], s: [-.7, -.02, -.75], fp: -20 } }; b.S = [-.518, h + .165 + .155, -.034]; b.nk = 5;
  if (inc) { const a = inc * D; b.pl = inc - 90; b.p = [.05, h + .17 * cos(a) + .03, 0]; b.lr = { lR: { h: [.5, 0, .1], to: 0, kn: [.2, .1, 1] }, lL: { h: [-.5, 0, -.06], to: 0, kn: [-.2, .1, 1] } }; }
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
const skull = (b, props, o = {}) => elbow(b, o.vw || v(65, b.floor ? .4 : .65, 3.3, -.3, 10), props, { u: [0, 1, -.12], d0: 3, d1: 120, kind: 'pro', lat: -.05, ecc: 1, ...o });
const kick = (b, vw, props, o = {}) => elbow(b, vw, props, { u: b.dir(.2, -1, -.1), u2: b.dir(.2, -1, -.22), d0: 92, d1: 3, kind: 'neu', lat: .12, ...o });

// ดัมเบลลูกเดียวสองมือ: ฝ่ามือหงายรองใต้หัวบน นิ้วโป้งกับนิ้วชี้โอบด้ามเป็นรูปข้าวหลามตัด (pts = จุดใต้หัวบน [y, z])
const CUP = { t: 'dbv', o: [0, -.09, 0] }, cup = ([y, z], el) => ({ h: [.052, y, z], fd: [-.6, 0, -.8], th: [-.8, 0, .6], g: .16, el });
const cupArc = (S, a0, a1, d0, d1, n = 5) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = (a0 + (a1 - a0) * t) * D, d = (d0 + (d1 - d0) * t) * D + a; return cup([S[1] + .277 * cos(a) + .277 * cos(d), S[2] - .277 * sin(a) - .277 * sin(d)], [.5, cos(a - 1.2), -sin(a - 1.2)]); }); // a = มุมต้นแขนจากแนวตั้งไปทางหลัง, d = งอศอก
// ---- เคิร์ล ----
const VC = v(38, .95, 3.6), VCR = v(-38, .95, 3.6);
const curl = (b, props, { u = [.08, -1, .0], u2 = mv(u, [0, 0, .16]), d0 = 8, d1 = 132, kind = 'sup', kind2 = kind, lat = d0 < 20 ? u[0] : .05, lat2 = .05, single, vw, sh, g } = {}) => mk(b, vw || (single ? VCR : VC), props, (single ? q => one(b, ...q) : q => two(...q))([hinge(u, d0, kind, lat, { ...(sh ? { sh } : {}), ...(g !== undefined ? { g } : {}) }), hinge(u2, d1, kind2, lat2)]), single ? RT : {});
const EZC = [{ t: 'ez', lvl: 0, o: [0, -.0115, 0] }], EZW = [{ t: 'ez', lvl: 0, r: [180, 0, 0], o: [0, .0175, 0] }]; // บาร์ EZ หมุนตามฝ่ามือ: จับแคบ (มือห่าง .14) / จับปกติ (.23)
const flat = r => { r.k.forEach(k => k.a.th = k.a.th[0] > 0 ? SUP : PRO); return r; }; // มือขนานบาร์ตรงพอดี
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
function forearm(props, { kind = 'sup', w0 = kind === 'pro' ? -45 : 40, w1 = kind === 'pro' ? 40 : -38, g0, th0, th1, single, fx = -.04 } = {}) {
  const b = sit(42, .45, { w: .15, fz: .44 }); b.sp = [8, 0, 0]; const u = [-.02, -1, -.06], f = [fx, -.06, 1], t = kind === 'pro' ? PRO : SUP, A0 = { u, f, th: perp(th0 || t, f), wx: w0, ...(g0 !== undefined ? { g: g0 } : {}) }, A1 = { th: perp(th1 || t, f), wx: w1, ...(g0 !== undefined ? { g: 1 } : {}) };
  return mk(b, single ? v(-50, .7, 2.7, .25) : v(50, .7, 2.7, .25), props, single ? [{ aR: A0, aL: { u, f: [.2, -.06, 1], th: PRO, g: .2 } }, { aR: A1 }] : two(A0, A1), single ? RT : {});
}
const wrist = (props, w0, w1, { b = stand(0), u = [.08, -1, .0], th, single, vw } = {}) => mk(b, vw || v(single ? -60 : 60, .85, 3), props, (single ? q => one(b, ...q) : q => two(...q))([{ u, f: u, ...w0 }, w1]), single ? RT : {});
const hold = (b, vw, props, a, o = {}) => ({ ...mk(b, vw, props, [a, { ...(a.aR ? { aR: { sh: [1.5, -2] } } : { a: { sh: [1.5, -2] } }) }], o), mode: 'hold' });

// ---- ดันเหนือศีรษะ ----
function ohp(b, vw, props, { w = .3, wt = w, th = PRO, th2 = th, y0 = .03, z0 = .12, z1 = 0, el = [.6, -1, .15], single, top = .655, dip, wm } = {}) {
  const S = b.S, lo = { h: [w, S[1] + y0, S[2] + z0], th, el, sh: [0, 0] }, dy = sqrt(top * top - (wt - .155) ** 2 - z1 * z1), hi = { h: [wt, S[1] + dy, S[2] + z1], th: th2, el: th2 === BK ? [.3, -.4, 1] : [.6, -.8, .15], sh: [4, 0] };
  const wr = single ? q => one(b, ...q) : q => two(...q); if (!dip) return mk(b, vw, props, wr(wm === 0 ? [lo, hi] : [lo, { h: [wm ?? (w === wt ? w : th === BK ? w + .05 : .4), S[1] + y0 + (dy - y0) * .5, S[2] + (z0 + z1) * .5 + (w === wt ? 0 : .02)], el: th === BK ? [.6, -.5, .8] : w === wt ? [.5, -.6, 1] : [1, -.3, .2], sh: [2, 0] }, hi]), single ? RT : {}); // กลางทาง: ข้อศอกอยู่ใต้มือ
  const d = [0, -.1, -.02], l = b.l, up = { b: [.1, 0, .09], fp: -14 }; const lo2 = { ...lo, h: mv(lo.h, d) }, mid = { h: [(w + wt) / 2, S[1] + .2, S[2] + z0 * .8], sh: [2, 0] };
  const r = mk(b, vw, props, two(lo, lo2, mid, hi)); r.k[1].p = mv(b.p, d); r.k[2].p = mv(b.p, [0, .008, 0]); r.k[3].p = b.p; return r;
}
const smithZ = z => [{ t: 'smith', z }];
// ---- ยกแขน ----
const arcs = (b, vw, props, a, c, o = {}) => mk(b, vw, props, o.single ? one(b, a, c) : two(a, c), o.single ? RT : {});
const post = (z, tz = z) => [{ t: 'cyl', p: [.45, 1.12, z], ax: 'y', w: .26, rad: .015 }, ...[1.0, 1.24].map(y => ({ t: 'beam', a: [.45, y, z], b: [.56, y, tz], w: .024, c: 'steel' }))]; // ราวจับข้างเสาสำหรับมือที่พัก
const VS = v(25, 1, 3.7), VSR = v(-25, 1, 3.7), VB = v(150, 1, 3.7), VBR = v(-150, 1, 3.7);
const LAT0 = arm([.16, -1, .02], [.1, -1, .16], NEU), LAT1 = arm([1, -.06, .28], [1, -.08, .46], [0, 0, 1]);
const FR0 = arm([.1, -1, .1], [.02, -1, .18], PRO), FR1 = arm([.08, -.02, 1], [-.02, .06, 1], PRO);
const REV = (b, th = b.dir(0, 1, 0)) => [arm([.08, -1, .05], [-.08, -1, .05], [0, 0, 1]), arm(b.dir(1, .0, -.05), b.dir(1, 0, .2), th, { sh: [0, -14] })]; // ฟลายหลัง
const shrug = (b, vw, props, u, f, th, o = {}) => mk(b, vw, props, two({ u, f, th: Math.abs(th[0]) === 1 ? th : perp(th, f), sh: [-2, 0] }, { sh: [22, o.ret || -2] }));
// ---- ดึงแถวศอกกาง ----
const wideRow = (b, vw, props, { w = .38, x0 = w, h1 } = {}) => mk(b, vw, props, two({ h: [x0, b.S[1] - sqrt(.592 ** 2 - (x0 - .155) ** 2), b.S[2] + .02], th: PRO, el: b.dir(1, .1, -.3) }, { h: h1 || [w, b.S[1] - .27, b.S[2] - .02], el: b.dir(1, 0, -.8), sh: [0, -14] }));
// ---- พุชอัพ: หมุนรอบปลายเท้า ----
function plank({ w = .27, hand = .014, foot = 0, up = sqrt(.515 ** 2 - (w - .155) ** 2) + .015, dn = .2, dz = .12, knees, el = [1, .3, -.8], props = [], fd = [0, 0, 1], g = .08, th = PRO, vw, fp = -72, along = -.2 }) {
  const ph = -fp * D, ay = foot + .066 * cos(ph) + .12 * sin(ph) - .012, az = .066 * sin(ph) - .12 * cos(ph);
  const at = (Sy) => { if (knees) { const L = .405 + .5, t = asin((Sy - .06) / L), pr = 90 - t / D, p = [0, .055 + .405 * sin(t), .405 * cos(t)]; return body(p, pr); } const an = [ay, az], L = .752 + .52, t = asin((Sy - an[0] + .03) / L); return body([0, an[0] + .752 * sin(t), an[1] + .752 * cos(t)], 90 - t / D); };
  let a, c, hz; if (hand < .6) { a = at(hand + up); c = at(hand + dn); hz = a.S[2] + dz; } else { // จับบาร์สูง: แขนตั้งฉากลำตัว หามุมด้วยการแบ่งครึ่ง
    const T = t => body([0, ay + .75 * sin(t), az + .75 * cos(t)], 90 - t / D), root = f => { let l = .1, h = 1.45; for (let i = 0; i < 40; i++) { const m = (l + h) / 2; f(T(m)) < 0 ? l = m : h = m; } return T(l); };
    a = root(b => b.sho(0, along, up)[1] - hand); const q = a.sho(0, along, up); hz = q[2]; c = root(b => { const f = b.dir(0, 0, 1); return (hand - b.S[1]) * f[1] + (hz - b.S[2]) * f[2] - dn; }); }
  const H = { h: [w, hand, hz], th, el, g, ...(g < .5 ? { fd } : {}) }, l = knees ? { t: a.dir(.1, -1, 0), s: [0, .25, -1], fp: -50 } : { b: [.08, foot, 0], fp, kn: [0, -1, 0], to: 0 };
  const mv0 = q => knees ? q.p : q.p; const D0 = { p: mv0(a), pr: a.pr, nk: -12, l, a: { ...H, sh: [0, 6] } }, D1 = { p: mv0(c), pr: c.pr, ...(knees ? { l: { t: c.dir(.1, -1, 0) } } : {}), a: { sh: [0, -8] } };
  return ecc(vw || v(62, .35 + hand * .5, 3.4, .6, 10), typeof props === 'function' ? props(hz, a, c) : props, [D0, D1]);
}
// ---- ดิป ----
function dip({ lean = 8, lean1 = lean, assist, w = .25, legs, dy = .3 }) {
  const Y = 1.2, a = fromS(Y + .565, .03 + lean1 * .002, lean1), c = fromS(Y + dy, .1 + lean * .003, lean), l = assist ? { t: [.1, -1, 0], s: [0, -.03, -1], fp: -56 } : legs || { t: [.06, -1, .02], s: [0, -.45, -1], fp: -40 }, P = [{ t: 'dipbars', h: Y - .002, w, z: 0 }], X = {};
  if (assist) { P.push({ t: 'pad', s: [.44, .07, .34], on: 'x:k' }, { t: 'lever', piv: [0, .5, .95], to: 'x:k', w: .05 }, { t: 'tower', p: [0, 0, .95], h: 1.9 }, { t: 'stack', p: [0, 0, 1.12], r: [0, 180, 0], h: 1.75, lift: .3 }); }
  const K = b => assist ? { x: { k: [0, b.p[1] - .405 - .095, b.p[2] - .16, 0, 0, 0] } } : {};
  const r = ecc(assist ? v(130, 1, 4.1) : v(62, 1.15, 4), P, [{ p: a.p, pr: lean1, l, a: { h: [w, Y, 0], th: NEU, el: [lean > 20 ? .6 : .15, 0, -1], sh: [-6, 0] }, ...K(a) }, { p: c.p, pr: lean, nk: 0, ...K(c) }]); return r;
}
// ---- ดึงลง ----
function pulldown({ th1, w = .4, w1 = w, th = PRO, att = { t: 'straight', len: 1.1, bend: 1 }, b, el0 = [1, -.6, -.2], el1 = [.5, -1, -.3], single, z1 = .17, y1 = -.0, lean = -6, lean1 = -16, props, vw, h0, z0 = .2, top }) {
  b = b || (() => { const q = body([0, .57, 0], lean); q.l = { h: [.15, 0, .36], to: 8 }; q.props = [{ t: 'pad', s: [.36, .07, .36], p: [0, .43, 0] }, { t: 'beam', a: [0, 0, 0], b: [0, .4, 0], sq: 1 }, { t: 'beam', a: [0, .03, -.3], b: [0, .03, .7], sq: 1 }, { t: 'roll', p: [0, .705, .27], w: .5, rad: .055 }, { t: 'beam', a: [0, .7, .27], b: [0, .62, .7], sq: 1, w: .05 }]; q.rest = thighHand; return q; })();
  const S = b.S, r = top || .615, h = h0 || [w, S[1] + sqrt(r * r - (w - .155) ** 2 - (z0 - S[2]) ** 2), z0], e = body(b.p, lean1), c = [w1, e.S[1] + y1, e.S[2] + z1];
  props = props || [tower([0, 0, .7], 2.3), { t: 'beam', a: [0, 2.28, .7], b: [0, 2.28, .2], sq: 1 }, cab([0, 2.22, .24], 'hands', att.t === 'vhandle' ? { o: att.o } : {}), { t: 'stack', p: [0, 0, .95], r: [0, 180, 0], h: 1.7, lift: .4 }, att];
  const A0 = { h, th, el: el0, sh: [9, 2] }, A1 = { h: c, el: el1, sh: [-5, -8], ...(th1 ? { th: th1 } : {}) }; const r1 = mk(b, vw || v(148, 1.15, 4.2, .1), props, single ? one(b, A0, A1) : two(A0, A1), single ? RT : {}); r1.k[1].pr = lean1; return r1;
}
function assistedPull({ w, th, el1 }) { const Y = 2.12, a = fromS(Y - .6, -.02, 2), c = fromS(Y - .2, -.13, -8), l = { t: [.1, -1, 0], s: [0, -.03, -1], fp: -56 }, x = b => ({ k: [0, b.p[1] - .5, b.p[2] - .14, 0, 0, 0] });
  return { first: 'con', view: v(145, 1.25, 4.6), props: [{ t: 'pullbar', h: Y, z: 0, w: .62 }, { t: 'pad', s: [.44, .07, .34], on: 'x:k' }, { t: 'lever', piv: [0, .75, .95], to: 'x:k' }, tower([0, 0, .95], 2.1), { t: 'stack', p: [0, 0, 1.12], r: [0, 180, 0], h: 1.8, inv: 1 }, { t: 'beam', a: [-.62, .03, 0], b: [-.62, .03, .95], sq: 1, m: 1 }, { t: 'beam', a: [-.62, .03, .95], b: [.62, .03, .95], sq: 1 }, ...(th === BK ? [{ t: 'grip' }, { t: 'beam', a: [-w, Y, -.12], b: [-w, Y, .12], w: .03, c: 'steel', m: 1 }] : [])],
    k: [{ p: a.p, pr: 2, l, a: { h: [w, Y, 0], th, el: th === PRO ? [1, -.5, .1] : th === SUP ? [.2, -.3, 1] : [.5, -.4, .8], sh: [8, 0] }, x: x(a) }, { p: c.p, pr: -8, nk: -8, a: { el: el1, sh: [-4, -8] }, x: x(c) }] }; }
const straightArm = (b, vw, props, a, c, o = {}) => mk(b, vw, props, o.single ? one(b, a, c) : two(a, c), o.single ? RT : {});
// ---- แลนด์ไมน์: ปลายบาร์อยู่ที่มือ ----
function landmine(b, vw, piv, h0, h1, o) { const P = h => { const q = o.x ? [(o.two ? 0 : -h[0]), h[1], h[2]] : [0, h[1], h[2]], X = o.two ? 0 : -h[0], d = nrm([piv[0] - X, piv[1] - h[1], piv[2] - h[2]]), c = [X, h[1], h[2]], at = .2; return { e: [X - d[0] * .03, h[1] - d[1] * .03, h[2] - d[2] * .03, 0, 0, 0], d: [c[0] + d[0] * at, c[1] + d[1] * at, c[2] + d[2] * at, 0, Math.atan2(-d[2], d[0]) / D, asin(d[1]) / D] }; };
  const pr = [{ t: 'beam', a: piv, b: 'x:e', w: .046, c: 'steel' }, { t: 'disc', on: 'x:d', rad: .17 }, { t: 'box', s: [.24, .06, .24], p: [piv[0], .03, piv[2]] }, { t: 'cyl', p: piv, w: .1, rad: .04 }], H = (h, e, t) => ({ h, th: t || o.th, el: e || o.el, ...(o.fd ? { fd: o.fd, g: o.g } : {}) });
  const ks = [[h0, o.el], ...(o.hm ? [[o.hm, o.el]] : []), [h1, o.el1 || o.el]].map(([h, e], i) => ({ x: P(h), ...(o.two ? { a: H(h, e, i && o.th1) } : { aR: H(h, e, i && o.th1), ...(i ? {} : { aL: hipHand(b) }) }) })); return mk(b, vw, pr, ks, o.two ? {} : RT); }

// ---- ท่าเฉพาะ ----
function benchDip(l, far) { const a = far ? body([0, .46, .34], -14) : body([0, .465, .24], 0), c = far ? body([0, .25, .25], 0) : body([0, .24, .27], 4); return ecc(v(62, .55, 3.4, .2), [{ t: 'bench', r: [0, 90, 0], p: [.2, 0, -.03] }], [{ p: a.p, pr: a.pr, l, a: { h: [.22, .46, .07], fd: [0, -.35, 1], th: [-1, 0, 0], g: .25, el: [.2, 0, -1], sh: [-5, 0] } }, { p: c.p, pr: c.pr, a: { sh: [6, 0] } }]); }
function triMachine() { const b = machine(.45, 84), S = b.S, u = [0, -.5, .87], E = [.155, S[1] + u[1] * .285, S[2] + u[2] * .285], q = [S[1] + u[1] * .22, S[2] + u[2] * .22], a = 30; return elbow(b, v(58, .85, 3.5), [{ t: 'pad', s: [.5, .05, .2], p: [0, q[0] - .08 * cos(a * D), q[1] - .08 * sin(a * D)], r: [a, 0, 0] }, { t: 'lever', piv: [-.3, E[1], E[2]], to: 'handR', o: [-.075, 0, 0], w: .035, m: 1 }, { t: 'beam', a: [-.3, 0, E[2]], b: [-.3, E[1], E[2]], sq: 1, m: 1 }, { t: 'beam', a: [-.3, .03, E[2]], b: [-.3, .03, -.7], sq: 1, m: 1 }, { t: 'grip' }], { u, d0: 118, d1: 8, kind: 'pro', lat: 0 }); }
function shoulderMachine(th, w, w2, el) { const b = machine(.45, 82), S = b.S, a = [w, S[1] + .09, S[2] + .13], c = [w2, S[1] + .57, S[2] + .05]; return con(v(30, .95, 4), [...b.props, ...levers(a, c, { back: 1, len: .8, x: .42, post: -.95, o: th === BK ? [0, 0, -.075] : [-.075, 0, 0] }), { t: 'grip' }], [{ ...base(b), a: { h: a, th, el } }, { a: { h: c, el: [1, -.2, .2], sh: [4, 0] } }]); }
function latMachine() {
  const b = machine(.45, 84), S = b.S, u0 = [.18, -1, .06], u1 = [1, -.05, .1], P = (u, q) => { const e = nrm(u), X = .155 + e[0] * .21 + cos(q * D) * .085, Y = S[1] + e[1] * .21 + sin(q * D) * .085, Z = S[2] + e[2] * .21; return { r: [-X, Y, Z, 0, 0, -q], l: [X, Y, Z, 0, 0, q] }; }, um = [.72, -.7, .09];
  return mk({ ...b, l: b.l, nk: 0 }, v(22, .95, 3.7), [{ t: 'pad', s: [.05, .15, .13], on: 'x:r' }, { t: 'pad', s: [.05, .15, .13], on: 'x:l' }, ...['r', 'l'].map((n, i) => ({ t: 'lever', piv: [(i ? 1 : -1) * .2, S[1] + .0, S[2] - .2], to: 'x:' + n, o: [0, 0, 0], w: .04 })), { t: 'beam', a: [-.2, 0, S[2] - .2], b: [-.2, S[1], S[2] - .2], sq: 1, m: 1 }],
    [[u0, 0], [um, 45], [u1, 88]].map(([u, q]) => ({ a: arm(u, [.02, -.05, 1], [0, 1, 0]), x: P(u, q) }))); }
function reversePec() { const b = body([0, .55, 0], 4); b.l = { h: [.2, 0, .3], to: 14 }; b.nk = 0; const S = b.S, top = 1.95; b.props = [{ t: 'pad', s: [.38, .07, .38], p: [0, .42, 0] }, { t: 'beam', a: [0, 0, 0], b: [0, .4, 0], sq: 1 }, { t: 'pad', s: [.26, .5, .07], p: [0, .92, .21], r: [4, 0, 0] }, { t: 'beam', a: [0, .03, -.2], b: [0, .03, .75], sq: 1 }, { t: 'beam', a: [0, 0, .5], b: [0, top, .5], sq: 1 }, { t: 'beam', a: [0, .92, .25], b: [0, .92, .5], sq: 1 }, { t: 'beam', a: [0, top, .5], b: [0, top, S[2]], sq: 1 }, { t: 'beam', a: [-.16, top, S[2]], b: [.16, top, S[2]], sq: 1 }, { t: 'stack', p: [0, 0, .75], r: [0, 180, 0], h: 1.6 }];
  return mk(b, v(148, 1, 3.9), [{ t: 'lever', piv: [-.16, top, S[2]], to: 'handR', o: [0, .06, 0], w: .045, m: 1 }, { t: 'grip' }], two(arm([.12, -.06, 1], [-.12, -.02, 1], UP), arm([1, -.05, -.08], [1, -.03, .15], UP, { sh: [0, -14] }))); }
const upright = (props, vw, w, z, y = 1.14) => mk(stand(0), vw, props, two({ h: [w, .75, z], th: PRO, el: [1, 0, -.3] }, { h: [w, y, z + .02], el: [1, .45, -.05], sh: [4, 0] }));
const rotate0 = ext => { const b = stand(0), u = [.12, -1, .02], x = ext ? .85 : -.85; return arcs(b, v(-20, 1, 3.6), [uno([x, 1.05, .2], [x * 1.1, 0, .2], 1.6), { t: 'roll', p: [-.21, 1.12, -.02], rad: .03, w: .05 }].flat(), arm(u, ext ? [-.75, .02, .65] : [.75, .02, .65], UP), arm(u, ext ? [.72, .02, .7] : [-.75, .02, .65], UP), { single: 1 }); };
const arcsS = (b, vw, props, a, c) => mk(b, vw, props, [{ aR: a, aL: b.pl === -90 ? { u: [.7, -.03, .7], f: [.1, .08, -1], th: [-1, 0, 0], g: .1 } : { u: [0, -.55, .85], f: [-.3, -.9, .2], th: [-.8, .1, .6], g: .3 } }, { aR: c }], RT); // ตะแคง: x ของแขนขวา = -x โลก
function sideRaise(inc, u1, f1, th1, u0 = [1, .2, .22], f0 = [1, .1, .3]) { const b = side(inc), T = th1; if (inc) { u0 = [.75, -.5, .35]; f0 = [.75, -.6, .4]; } const w = q => [q[0] * (q === u1 || q === f1 ? 1 : 1), q[1], q[2]]; return arcsS(b, v(inc ? 12 : 15, inc ? .7 : .7, 3.6, 0, 12), TOOL.dbR, arm(w(u0), w(f0), T === PRO ? [0, .3, 1] : u0[2] > .9 ? [-1, 0, 0] : [0, .2, 1], u0[2] > .9 ? { el: [1, 0, 0] } : {}), arm(w(u1), w(f1), T === PRO ? [0, 0, 1] : u0[2] > .9 ? [-1, 0, 0] : [0, .1, 1])); }
function carry() { const S = stand(0).S, p = y => [0, y, 0], top = { h: [.19, S[1] + .585, S[2] + .02], th: BK, el: [1, -.3, .3], sh: [4, 0] }, K = (q, sw) => ({ p: p(sw ? .79 : .8), py: 0, aR: { ...top, h: [.19, S[1] + (sw ? .635 : .645), S[2] + .02] }, aL: { u: [.12, -1, -q * .3], f: [.1, -1, -q * .3 + .2], th: NEU, g: .5 } });
  const st = z => ({ h: [.09, 0, z], fp: z > .2 ? 14 : z < -.25 ? -22 : 0, to: 6 }), sw = { h: [.09, .07, .0], fp: -14, to: 6 };
  return { first: 'con', mode: 'cycle', dur: 2.2, view: v(-38, 1.1, 4.5), props: TOOL.dbR, side: 'R', both: ['rectus_abdominis', 'external_oblique', 'gluteus'], k: [{ ...K(1, 1), lR: st(.24), lL: { ...st(-.27), h: [.09, .055, -.27] } }, { ...K(0), lR: st(0), lL: sw }, { ...K(-1, 1), lR: { ...st(-.27), h: [.09, .055, -.27] }, lL: st(.24) }, { ...K(0), lR: sw, lL: st(0) }] }; }
function proneFloor(u0, u1, th, f0) { const b = body([0, .125, -.1], 90); return mk({ ...b, sp: [-4, 0, 0], nk: -6, props: [{ t: 'mat', p: [0, .004, .1] }], l: { t: [.08, -.05, -1], s: [.02, -.06, -1], fp: -56 } }, v(40, .2, 3.5, .1, 24), [], [{ a: arm(u0, f0, th, { g: .2, el: [0, -1, 0] }) }, { a: arm(u1, u1, th, { g: .2, sh: [0, -14] }), sp: [-12, 0, 0] }]); }
const pdBase = pr => { const b = body([0, .57, 0], pr); b.l = { h: [.15, 0, .36], to: 8 }; b.props = [{ t: 'pad', s: [.36, .07, .36], p: [0, .43, 0] }, { t: 'beam', a: [0, 0, 0], b: [0, .4, 0], sq: 1 }, { t: 'beam', a: [0, .03, -.3], b: [0, .03, 1], sq: 1 }, { t: 'roll', p: [0, .705, .27], w: .5, rad: .055 }, { t: 'beam', a: [0, .7, .27], b: [0, .62, 1], sq: 1, w: .05 }]; return b; };
function pike(foot, dz) { // สะโพกสูงเป็นตัว V กลับหัว
  const a = foot ? body([0, 1.13, -.02], 172) : body([0, .81, 0], 138), H = foot ? [.27, .03, a.S[2] + .08] : [.24, .03, a.S[2] + .47], c = foot ? body([0, .84, .02], 165) : body([0, .7, .13], 146), l = foot ? { b: [.09, foot, -.53], fp: -48, kn: [0, 0, 1] } : { b: [.09, 0, -.18], fp: -30, kn: [0, 0, 1] };
  return ecc(v(68, .55, 3.7, .1, 10), foot ? [{ t: 'box', s: [.6, foot, .4], p: [0, foot / 2, -.64], c: 'wood' }] : [], [{ p: a.p, pr: a.pr, nk: 0, l, a: { h: H, th: PRO, fd: [0, 0, 1], g: 0, el: [.7, .2, -1], sh: [6, 0] } }, { p: c.p, pr: c.pr, nk: -15 }]); }
function handstand(push) { const Y = .03 + (push ? .588 : .61), a = body([0, Y + .518, 0], 180), hz = a.S[2] + .0, c = body([0, .24 + .518, -.03], 180), L = p => ({ t: [.03, 1, -.02], s: [.0, 1, -.12], fp: -45 }), wall = { t: 'box', s: [1.5, 2.2, .06], p: [0, 1.1, -.29], c: 'wood' };
  const k = [{ p: a.p, pr: 180, nk: -10, l: { t: [.03, 1, -.02], s: [0, 1, -.1], fp: -45 }, a: { h: [push ? .27 : .19, .03, hz + .08], th: PRO, fd: [0, 0, 1], g: 0, el: [.8, .3, -1], sh: [push ? 4 : 10, 0] } }]; if (push) { k.push({ p: c.p, pr: 178, nk: -8, l: { t: [.03, 1, -.01], s: [0, 1, -.06] } }); return ecc(v(60, .95, 4.6), [wall, { t: 'mat' }], k); } return { ...ecc(v(60, .95, 4.6), [wall, { t: 'mat' }], [k[0], { p: mv(a.p, [0, .006, 0]) }]), mode: 'hold' }; }
function invRow() { const Y = .95, D2 = q => { const an = [.09, 0], t = asin((q - .12) / 1.25), pr = -(90 - t / D); return { t, pr }; }, mkb = Sy => { const { t, pr } = D2(Sy), p = [0, .1 + .745 * sin(t), .0]; const hz = .745 * cos(t); return { p, pr, foot: hz }; };
  const heel = .745, f = Sy => { const { t, pr } = D2(Sy), p = [0, .1 + .75 * sin(t), heel - .75 * cos(t)]; return body(p, pr); }, a = f(Y - .55), c = f(Y - .235), H = [.38, Y, a.S[2] + .03];
  return { first: 'con', view: v(48, .6, 3.8, -.1, 12), props: [{ t: 'rack', z: H[2], h: 1.3, w: .62 }, { t: 'cyl', p: [0, Y, H[2]], w: 1.4, rad: .0145 }], k: [{ p: a.p, pr: a.pr, l: { h: [.09, .0, heel + .02], fp: 62, to: 5 }, a: { h: H, th: PRO, el: a.dir(1, .1, -.3) } }, { p: c.p, pr: c.pr, l: { fp: 50 }, a: { el: [1, -.35, -.05], sh: [0, -14] } }] }; }
const shrugP = (b, vw, props) => { const u = [.08, -1, .0]; return mk(b, vw, props, two({ u, f: u, th: PRO, sh: [0, 14] }, { sh: [10, -20] })); };
function concentration(props) { const b = sit(38, .45, { w: .27, fz: .36 }); b.sp = [14, 0, -4]; b.rest = { h: [.225, .545, .27], fd: [.1, -.5, 1], th: [-1, 0, 0], g: .25, el: [1, .2, -.4] }; return curl(b, props, { u: [-.06, -1, .06], u2: [-.06, -1, .06], d0: 6, d1: 125, lat: -.05, lat2: -.15, single: 1, vw: v(-28, .7, 3.2, .15) }); }
function benchPreacher(kind) { const inc = 58, b = body([0, .72, -.12], 16), S = b.S, u = [0, -sin(inc * D), cos(inc * D)], q = [S[1] + u[1] * .2, S[2] + u[2] * .2], e = [.43 + .78 * sin(inc * D), -.78 * cos(inc * D)], n = [cos(inc * D), sin(inc * D)]; // จุดบนพนัก = ใต้ต้นแขน
  const off = [q[0] - n[0] * .05, q[1] - n[1] * .05], z0 = off[1] + (off[0] - .43) / Math.tan(inc * D); b.lr = { lR: { b: [.13, 0, -.5], fp: -30 }, lL: { h: [.16, 0, .02], to: 10 } }; b.props = [{ t: 'bench', inc, p: [-.155, 0, z0] }]; 
  return curl(b, TOOL.dbR, { u, u2: u, d0: 8, d1: 118, lat: 0, single: 1, kind, vw: v(-62, .8, 3.6, .1) }); }
const twist = (dir, props, yaw) => { const b = stand(0), u = [.1, -1, .05], f = [.02, .02, 1]; return mk(b, v(yaw, 1, 3.2, .1), [...props, { t: 'dhandle', s: 'R' }], one(b, { u, f, th: UP }, { th: dir > 0 ? [-1, .12, 0] : [1, .12, 0] }), RT); };
const deviate = (props, t0, t1) => { const u = [.16, -1, .0]; return wrist(props, { th: t0 }, { th: t1 }, { u, single: 1, vw: v(-70, .8, 2.9) }); };
function roller(th, fixed) { const b = stand(0), y = fixed ? 1.12 : 1.22, z = fixed ? .36 : .48, S = b.S, H = { h: [.17, y, z], th, el: th === SUP ? [.2, -1, 0] : [.3, -1, -.2] }, s = th === SUP ? 1 : -1, n = 5, k = []; for (let i = 0; i < n; i++) { const w = i % 2 ? 26 : -22; k.push({ aR: { ...H, wx: w * s }, aL: { ...H, wx: -w * s }, x: { d: [0, .32 + (y - .22 - .32) * i / (n - 1), z + .02, 0, 0, 0] } }); }
  return mk(b, v(42, .95, 3.7, .15), [{ t: 'cyl', p: [0, y, z], w: .5, rad: .018 }, { t: 'beam', a: [0, y, z + .02], b: 'x:d', w: .008, c: 'rope' }, { t: 'disc', on: 'x:d', rad: .11 }, ...(fixed ? [{ t: 'beam', a: [-.27, y, z], b: [-.27, y, z + .5], sq: 1, w: .05, m: 1 }, { t: 'beam', a: [-.27, 0, z + .5], b: [-.27, y, z + .5], sq: 1, m: 1 }, { t: 'beam', a: [-.27, y, z + .5], b: [.27, y, z + .5], sq: 1 }] : [])], k); }
function pulloverMachine() { const b = machine(.45, 80), S = b.S, piv = S[2], P = u => { const e = nrm(u); return [0, S[1] + e[1] * .3, piv + e[2] * .3]; }, as = [[.05, 1, -.25], [.08, .15, 1], [.1, -1, .22]], q = u => { const e = nrm([0, u[1], u[2]]); return Math.atan2(-e[1], e[2]) / D; };
  return mk({ ...b, nk: 0 }, v(65, 1, 3.9), [{ t: 'pad', s: [.5, .05, .12], on: 'x:p' }, { t: 'lever', piv: [-.32, S[1], piv], to: 'x:a', w: .045 }, { t: 'lever', piv: [.32, S[1], piv], to: 'x:b', w: .045 }, { t: 'beam', a: 'x:a', b: 'x:b', w: .035 }, { t: 'beam', a: [-.32, S[1], piv], b: [-.32, S[1], -.55], sq: 1, m: 1 }, { t: 'beam', a: [-.32, 0, -.55], b: [-.32, S[1], -.55], sq: 1, m: 1 }],
    as.map(u => { const e = nrm(u), a = q(u), n = [cos(a * D), sin(a * D)], s = -1, c = [0, S[1] + e[1] * .26 + s * n[0] * .07, piv + e[2] * .26 + s * n[1] * .07], h = hinge(u, 80, 'pro', -.15), ez = [S[1] + e[1] * .285 + h.f[1] * .3, piv + e[2] * .285 + h.f[2] * .3]; return { a: h, x: { p: [...c, a, 0, 0], a: [-.32, ...ez, 0, 0, 0], b: [.32, ...ez, 0, 0, 0] } }; })); }
function isoPull(th, plate) { const b = pdBase(-4), S = b.S, w = plate ? .4 : .32, a = [w, S[1] + .52, .18], c = [plate ? .34 : .3, S[1] - .04, .14]; b.props = b.props.slice(0, 5); const L = levers(a, c, { back: 1, len: .85, x: plate ? .44 : .36, post: -1.0, o: th === BK ? [0, .03, -.068] : [-.075, 0, 0] }); const P = [...L.slice(0, 4), L[4], { t: 'grip' }]; const pv = L[0].piv; if (plate) P.push({ t: 'disc', p: [pv[0] - .1, pv[1] + .02, pv[2] - .12], rad: .2, m: 1 }); else P.push({ t: 'stack', p: [0, 0, -1.2], h: 1.7 }); b.props = b.props.map(q => q.t === 'beam' && q.b[2] === 1 ? { ...q, b: [0, q.b[1], .55] } : q).concat({ t: 'beam', a: [0, 0, .55], b: [0, .64, .55], sq: 1 });
  return mk(b, v(142, 1.05, 4.3, -.1), P, two({ h: a, th, el: [1, -.8, 0], sh: [8, 2] }, { h: c, el: [.4, -1, -.4], sh: [-5, -8], ...(th === BK ? { th: [0, .8, -.6] } : {}) })); }

export const A = {
  // อก: เครื่อง
  'm-seated-chest-press': () => mpress({}),
  'm-neutral-grip-chest-press': () => mpress({ neu: 1, w: .24, w2: .2, tuck: 1.4 }),
  'm-incline-machine-press': () => mpress({ inc: 62, al: -.08, al2: -.08, fr: .15, up: 1 }),
  'm-decline-machine-press': () => mpress({ al: -.17, al2: -.32, w: .34 }),
  'm-wide-chest-press': () => mpress({ al: -.1, al2: -.24, w: .46, w2: .34, tuck: .2, plate: 1 }),
  'm-lying-lever-bench-press': () => { const b = lie(0), a = b.sho(.34, -.12, .16), c = b.sho(.3, -.08, .54); const L = levers(a, c, { back: 1, post: -1.4, x: .42, len: .75, o: [-.072, 0, 0] }); return con(LV(b), [...b.props, ...L.slice(0, 5), ...PLATES, { t: 'grip' }], [{ ...base(b), a: { h: a, th: PRO, el: b.dir(1, -.5, -.6), sh: [-3, -8] }, x: onLever(L[0].piv, a, .3) }, { a: { h: c }, x: onLever(L[0].piv, c, .3) }]); },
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
  'd-fly-press': () => { const b = lie(0), T = b.dir(0, 1, 0); return ecc(LV(b), [...b.props, ...TOOL.db], [{ ...base(b), a: arm(b.dir(.12, 0, 1), b.dir(-.2, 0, 1), T, { sh: [-3, -4] }) }, { a: arm(b.dir(1, -.25, -.12), b.dir(.45, -.15, .85), T, { sh: [-3, -8] }) }]); },
  'd-pullover': () => { const b = lie(0); return ecc(v(65, .6, 3.4, -.3, 10), [...b.props, CUP], cupArc(b.S, -6, 76, 18, 30).map((a, i) => ({ ...(i ? {} : base(b)), a }))); },
  'd-deficit-push-up': () => plank({ w: .26, hand: .06, up: .56, dn: .1, dz: 0, g: 1, th: [0, 0, 1], props: [{ t: 'db' }] }),
  'd-standing-upward-fly': () => arcs(stand(-2), VS, TOOL.db, arm([.35, -1, -.08], [.3, -1, .12], [.6, 0, .8]), arm([.2, .02, 1], [-.15, .22, 1], [.38, .9, 0])),
  // อก + หลังแขน: ฟรีเวท
  'm-smith-incline-push-up': () => plank({ w: .32, hand: .78, up: .57, dn: .24, g: 1, fp: -40, props: z => [{ t: 'smith', z }], vw: v(28, .8, 4.3, .55) }),
  'm-assisted-chest-dip': () => dip({ assist: 1, lean: 28, lean1: 18, w: .29 }),
  'm-lever-chest-dip': () => { const b = split(16), a = [.29, 1.12, .16], c = [.26, .8, .1]; return con(v(48, .95, 3.8, .2), [...levers(a, c, { fwd: 1, post: 1.15, len: .75, x: .34, o: [0, .03, .06] }), { t: 'disc', p: [.44, .98, .78], rad: .2, m: 1 }, { t: 'grip' }].map(q => q), [{ ...B0(b), a: { h: a, th: [0, .5, 1], el: [.7, .1, -1], sh: [4, -4] } }, { a: { h: c, sh: [-5, 2] } }]); },
  'f-barbell-bench-press': () => press({ tool: 'bar' }),
  'f-incline-barbell-bench-press': () => press({ tool: 'bar', inc: 30, al: -.05 }),
  'f-decline-barbell-bench-press': () => press({ tool: 'bar', inc: -20, al: -.16 }),
  'f-wide-grip-bench-press': () => press({ tool: 'bar', w: .44, tuck: .25, al: -.1 }),
  'f-reverse-grip-bench-press': () => press({ tool: 'bar', th: SUP, w: .24, tuck: 1.6, al: -.22, fr: .2 }),
  'f-barbell-floor-press': () => press({ tool: 'bar', floor: 1, w: .32, fr: .26 }),
  'f-close-grip-bench-press': () => press({ tool: 'bar', w: .17, tuck: 1.6, al: -.2 }),
  'f-jm-press': () => { const b = lie(0); return skull(b, [...TOOL.bar, { t: 'rack', z: b.S[2] - .24, hook: b.S[1] + .44, h: 1.25 }], { u: [0, 1, 0], u2: [.08, .35, .94], d1: 126, lat2: -.04, vw: LV(b) }); },
  'f-push-up': () => plank({}),
  'f-knee-push-up': () => plank({ knees: 1, props: [{ t: 'mat', p: [0, .004, .5] }], vw: v(62, .3, 3, .5, 12) }),
  'f-incline-push-up': () => plank({ hand: .443, w: .25, up: .505, props: z => [{ t: 'bench', r: [0, 90, 0], p: [.2, 0, z + .02] }] }),
  'f-decline-push-up': () => plank({ foot: .43, dn: .24, props: () => [{ t: 'bench', r: [0, 90, 0], p: [.2, 0, .02] }] }),
  'f-wide-push-up': () => plank({ w: .4, el: [1, .3, -.3], fd: [.25, 0, 1], th: [-1, 0, .25] }),
  'f-diamond-push-up': () => plank({ w: .06, dz: .06, dn: .19, el: [1, .2, -.8], fd: [-.35, 0, 1], th: [-1, 0, -.35] }),
  'f-weighted-push-up': () => plank({ props: [{ t: 'disc', on: 'chest', rad: .17, th: .045, r: [0, 90, 0], o: [0, -.03, -.105] }] }),
  'f-chest-dip': () => dip({ lean: 34, lean1: 24, w: .29 }),
  'f-triceps-dip': () => dip({ lean: 6, w: .22, legs: { t: [.06, -1, .05], s: [0, -1, -.25], fp: -30 } }),
  'f-bench-dip': () => benchDip({ h: [.12, 0, .55], to: 5 }),
  'f-ez-bar-skull-crusher': () => skull(lie(0), TOOL.ez, { kind: 'semip' }),
  'f-ez-bar-behind-head-extension': () => skull(lie(0), TOOL.ez, { kind: 'semip', u: [0, 1, -.55], d1: 115 }),
  'f-incline-ez-triceps-extension': () => skull(lie(38), TOOL.ez, { kind: 'semip', u: [0, 1, -.1] }),
  'f-decline-ez-triceps-extension': () => skull(lie(-18), TOOL.ez, { kind: 'semip', u: [0, 1, -.1] }),
  'f-seated-ez-overhead-extension': () => overhead(sitBack(82), v(48, 1.05, 3.9), TOOL.ez, { kind: 'semip', lat: -.1, first: 0 }),
  'f-standing-barbell-overhead-extension': () => overhead(stand(0), v(150, 1.2, 4.7), TOOL.bar, { kind: 'pro', lat: -.05 }),
  'f-plate-overhead-triceps-extension': () => { const b = stand(0), hs = [122, 95, 65, 35, 6].map(d => { const h = hinge([.27, 1, .12], d, 'neu', 0); return { ...h, th: nrm(mv(h.th, [-.35, 0, 0])), g: .3 }; }); return mk(b, v(140, 1.2, 4.4), [{ t: 'disc', on: 'hands', r: [0, 0, 90], rad: .148, th: .035 }], two(...hs)); },
  'f-bodyweight-triceps-extension': () => plank({ w: .17, hand: .95, up: .53, dn: .16, along: .2, g: 1, fp: -40, el: [.1, -1, .5], props: z => [{ t: 'rack', z, h: 1.5, w: .75 }, { t: 'cyl', p: [0, .95, z], w: 1.6, rad: .015 }], vw: v(28, .75, 4.1, .55) }),
  'f-svend-press': () => mk(stand(0), v(40, 1, 3.5), [{ t: 'disc', on: 'hands', lvl: 1, rad: .13, th: .045 }], two({ h: [.036, 1.2, .27], th: [0, 1, .35], fd: [0, -.35, 1], g: .08, el: [1, -.15, -.2] }, { h: [.036, 1.27, .5], el: [1, -.4, 0] })),
  'f-landmine-chest-press': () => landmine(stand(12), v(55, .9, 4, .4), [0, .05, 1.75], [.036, 1.14, .3], [.036, 1.52, .5], { two: 1, th: [0, .62, -.78], el: [.8, -1, -.3], el1: [1, -.6, 0], fd: [-.15, .78, .62], g: .3 }),
  'f-barbell-pullover': () => { const b = lie(0); return ecc(v(65, .6, 3.6, -.3, 10), [...b.props, { t: 'bar', len: 1.4, plates: [.12] }], [{ ...base(b), a: hinge([.04, 1, .05], 15, 'pro') }, { a: hinge([.04, .15, -1], 22, 'pro') }]); },
  // หลังแขน: เครื่อง/เคเบิล
  'm-cable-pushdown-straight-bar': () => pushdown({ t: 'straight', len: .62 }, { kind: 'pro' }),
  'm-cable-pushdown-v-bar': () => { const b = stand(11, { dip: .01 }), hs = [105, 78, 50, 22, -4].map(d => ({ h: [.155, 1.025 - .298 * cos(d * D), .085 + .298 * sin(d * D)], th: [-.84, .54, 0], el: [.45, -.3, -1] })); return mk(b, v(60, 1.05, 3.7, .15), front(2.0, .5, { t: 'straight', len: .18, bend: 1, o: [0, .045, 0] }), two(...hs)); }, // มืออยู่บนปลายบาร์ที่ลาดลงทั้งสองข้าง
  'm-cable-pushdown-rope': () => pushdown(ropeTo([0, 2.0, .5], [0, 1, .3]), { kind: 'neu', lat: -.35, lat2: .18 }),
  'm-cable-pushdown-reverse-grip': () => pushdown({ t: 'straight', len: .62 }, { kind: 'sup' }),
  'm-cable-pushdown-single-arm': () => elbow(stand(10, { dip: .01 }), v(-60, 1.05, 3.7, .15), uno([-.17, 2, .55], [-.17, 0, .65], 2.1), { u: [.1, -1, .05], d0: 105, d1: 3, kind: 'pro', single: 1 }),
  'm-cable-crossbody-extension': () => { const b = stand(0); return mk(b, v(-42, 1.1, 3.9, .2), uno([.38, 1.95, .75], [.38, 0, .85], 2.1), one(b, arm([.35, -1, .25], [-1, .45, .55], [.2, 1, 0]), arm([.42, -1, .06], [.5, -1, .1], [-.3, .2, 1])), RT); },
  'm-cable-overhead-rope-extension': () => overhead(split(10), v(72, 1.1, 4, -.1), [tower([0, 0, -.85], 2.1), cab([0, .75, -.75], 'hands', { o: [0, -.07, -.1] }), { t: 'rope', o: [0, -.07, -.1] }], { u: [.04, 1, .16], lat2: -.1 }),
  'm-cable-overhead-extension-high-pulley': () => overhead(split(42), v(72, 1, 4, 0), [tower([0, 0, -.95], 2.1), cab([0, 1.75, -.85], 'hands', { o: [0, .04, -.12] }), { t: 'rope', o: [0, .04, -.12] }], { u: [.04, .45, 1], lat2: -.1, d0: 115 }),
  'm-cable-overhead-extension-single-arm': () => overhead(split(5), v(-72, 1.1, 4, -.1), uno([-.15, .3, -.75], [-.15, 0, -.85]), { single: 1, u: [.06, 1, .1], lat: -.05 }),
  'm-cable-overhead-extension-seated': () => overhead(sitBack(82), v(72, 1, 4, -.1), [tower([0, 0, -.95], 1.9), cab([0, .7, -.85], 'hands', { o: [0, -.04, -.12] }), { t: 'rope', o: [0, -.04, -.12] }], { lat2: -.1 }),
  'm-cable-overhead-extension-kneeling-bench': () => { const b = body([0, .455, -.35], 62); b.l = { ...SH, t: [.12, -1, 0] }; b.nk = -15; const e = b.S; b.props = [{ t: 'mat', p: [0, .004, -.6] }, { t: 'bench', h: e[1] - .11, r: [0, 90, 0], p: [.2, 0, e[2] + .26], seat: .36 }]; return overhead(b, v(72, .75, 4, 0), [tower([0, 0, -1.25], 1.9), cab([0, 1.25, -1.15], 'hands', { o: [0, .02, -.13] }), { t: 'rope', o: [0, .02, -.13] }], { u: [.02, -.08, 1], d0: 118, lat2: -.1 }); },
  'm-cable-lying-extension': () => skull(lie(0), [tower([0, 0, -1.55], 1.3), cab([0, .3, -1.45], 'hands'), { t: 'straight' }], { u: [0, 1, -.2], ecc: 1 }),
  'm-cable-triceps-kickback': () => { const b = split(62); b.p = [0, .75, -.12]; b.rest = { h: [.092, .5, .108], fd: [0, -.875, .485], th: [-1, 0, 0], g: .3, el: [1, .3, -.3] }; const c = body(b.p, 62); return kick({ ...c, props: [], lr: SPLIT, nk: -15, rest: b.rest }, v(-85, .85, 3.9, .1), uno([-.19, .35, .95], [-.19, 0, 1.05], 1.6), { single: 1 }); },
  'm-machine-triceps-extension': () => triMachine(),
  'm-machine-overhead-extension': () => { const b = machine(.45, 82), S = b.S; return overhead(b, v(72, .95, 3.9, -.1), [{ t: 'lever', piv: [-.3, S[1] + .28, S[2] + .04], to: 'handR', o: [-.075, 0, 0], w: .035, m: 1 }, { t: 'beam', a: [-.3, S[1] + .28, S[2] + .04], b: [-.3, S[1] + .28, -.55], sq: 1, m: 1 }, { t: 'beam', a: [-.3, 0, -.55], b: [-.3, S[1] + .28, -.55], sq: 1, m: 1 }, { t: 'grip' }], { d0: 112, lat: -.05, kind: 'pro' }); },
  'm-machine-seated-dip': () => { const b = machine(.45, 84), a = [.25, .8, .14], c = [.25, .6, .16]; return con(v(48, .8, 3.6), [...b.props, ...levers(a, c, { back: 1, up: 1, len: .7, x: .3, post: -.6, o: [0, -.02, -.064] }), { t: 'grip' }], [{ ...base(b), a: { h: a, th: [0, .35, 1], el: [.35, 0, -1], sh: [4, -4] } }, { a: { h: c, sh: [-6, 0] } }]); },
  'm-assisted-dip-triceps': () => dip({ assist: 1, lean: 6, w: .22 }),
  'm-smith-close-grip-bench-press': () => press({ smith: 1, tool: 'smith', w: .17, tuck: 1.6, al: -.18 }),
  'm-smith-jm-press': () => { const b = lie(0); return skull(b, smithZ(b.S[2] + .02), { u: [0, 1, 0], u2: [.08, .35, .94], d1: 126, lat2: -.04, vw: LV(b) }); },
  // หลังแขน: ดัมเบล
  'd-lying-triceps-extension': () => skull(lie(0), TOOL.db, { kind: 'neu', lat: 0 }),
  'd-incline-lying-triceps-extension': () => skull(lie(38), TOOL.db, { kind: 'neu', lat: 0, u: [0, 1, -.1], d1: 125 }),
  'd-decline-lying-triceps-extension': () => skull(lie(-20), TOOL.db, { kind: 'neu', lat: 0, u: [0, 1, -.05] }),
  'd-cross-body-lying-triceps-extension': () => { const b = lie(0); return { ...mk(b, v(-50, .65, 3.3, -.3, 14), TOOL.dbR, [{ aR: arm([-.05, 1, 0], [-.05, 1, 0], [-.6, 0, -.8]), aL: { h: [-.115, b.S[1] + .15, b.S[2] + .05], fd: [-1, .1, 0], th: [.1, 1, 0], el: [.4, -.1, 1], g: .35 } }, { aR: arm([-.05, 1, 0], [-1, -.3, -.12], [0, .15, -1]) }], RT), first: 'ecc' }; },
  'd-floor-triceps-extension': () => skull(floorLie(), TOOL.db, { kind: 'neu', lat: 0, u: [0, 1, -.12], d1: 110 }),
  'd-rolling-triceps-extension': () => { const b = lie(0); return ecc(v(65, .65, 3.4, -.3, 10), [...b.props, ...TOOL.db], [{ ...base(b), a: hinge([0, 1, .02], 4, 'neu', 0) }, { a: hinge([.03, 1, -.05], 95, 'neu', 0) }, { a: hinge([.08, 1, -.6], 112, 'neu', .06) }]); },
  'd-seated-overhead-triceps-extension': () => { const b = sitBack(84); return mk(b, v(118, 1.05, 3.8), [CUP], two(...cupArc(b.S, -6, -4, 122, 14))); },
  'd-standing-overhead-triceps-extension': () => { const b = split(2); return mk(b, v(118, 1.12, 4.2), [CUP], two(...cupArc(b.S, -6, -4, 122, 14))); },
  'd-single-arm-overhead-triceps-extension': () => { const b = stand(0); b.rest = { h: [-.13, b.S[1] + .1, b.S[2] + .085], fd: [-.85, .5, 0], th: [.5, .85, 0], el: [.3, -1, .8], g: .3 }; return overhead(b, v(-140, 1.15, 3.6), TOOL.dbR, { single: 1, lat: -.55, lat2: 0, d0: 122 }); },
  'd-incline-seated-overhead-triceps-extension': () => overhead(lie(52), v(72, .85, 3.6, -.2), TOOL.db, { u: [.04, 1, -.45], lat: .02, d0: 118 }),
  'd-one-arm-triceps-kickback': () => { const b = body([0, .79, -.1], 80); b.sp = [0, 0, 0]; b.nk = -25; b.lr = { lR: { h: [.14, 0, -.12], to: 8 }, lL: { t: [0, -1, .12], s: [0, -.03, -1], fp: -56 } }; b.props = [{ t: 'bench', p: [.1, 0, .36], h: .37, back: .78 }]; b.props[0].r = [0, 0, 0]; b.rest = { h: [.13, .4, b.S[2] + .02], th: [-1, 0, 0], fd: [0, 0, 1], g: 0, el: [.4, 0, -1] }; return kick(b, v(-85, .75, 3.6, .1), TOOL.dbR, { single: 1 }); },
  'd-bent-over-two-arm-kickback': () => kick(stand(66, { dip: .05 }), v(80, .85, 3.6, .1), TOOL.db),
  'd-chest-supported-incline-kickback': () => kick(prone(35, .12), v(80, .7, 3.6, .1), TOOL.db),
  'd-tate-press': () => { const b = lie(0), y = [.57, .53, .45, .34, .215]; return ecc(LV(b), [...b.props, ...TOOL.db], y.map((dy, i) => { const q = i * 22.5 * D; return { ...(i ? {} : base(b)), a: { h: [.1525 * cos(q) + .057 * sin(q) + .004, b.S[1] + dy, b.S[2] + .03], th: [-cos(q), -sin(q), 0], el: [1, -.3, .1], sh: [-3, -4] } }; })); }, // หัวดัมเบลด้านในแตะกันตลอดทาง
  'd-jm-press': () => skull(lie(0), TOOL.db, { u: [0, 1, 0], u2: [.08, .35, .94], d1: 126, lat2: -.04, kind: 'neu', lat: 0 }),
  'd-close-grip-floor-press': () => press({ floor: 1, th: 'neu', w: .19, wt: .16, tuck: .8, al: -.24, fr: .26 }),
  'f-bench-dip-straight-leg': () => benchDip({ h: [.1, 0, 1.008], to: 5, fp: 28 }, 1),
  'f-incline-close-grip-push-up': () => plank({ hand: .443, w: .13, up: .495, el: [.8, .2, -1], fd: [.1, 0, 1], th: [-1, 0, .1], dn: .2, dz: .05, props: z => [{ t: 'bench', r: [0, 90, 0], p: [.2, 0, z + .02] }] }),
  // ไหล่: เครื่อง/เคเบิล
  'm-machine-shoulder-press': () => shoulderMachine(PRO, .34, .28, [.7, -1, .1]),
  'm-machine-shoulder-press-neutral': () => shoulderMachine(BK, .24, .2, [.15, -1, .5]),
  'm-smith-seated-shoulder-press': () => { const b = sitBack(80), z = b.S[2] + .17; return ohp(b, v(35, 1, 4), smithZ(z), { w: .32, z0: .17, z1: .17, y0: .06 }); },
  'm-smith-standing-shoulder-press': () => { const b = stand(0), z = b.S[2] + .16; return ohp(b, v(35, 1.1, 4.4), smithZ(z), { w: .3, z0: .16, z1: .16 }); },
  'm-cable-shoulder-press': () => ohp(split(2), v(28, 1.05, 4.6), duo(.65, .2, -.3), { w: .32, wt: .2, z0: .09 }),
  'm-machine-lateral-raise': () => latMachine(),
  'm-cable-lateral-raise': () => { const b = stand(0); b.rest = { h: [.45, 1.12, .1], th: UP, el: [.3, -1, -.3] }; return arcs(b, VSR, [...post(.1), tower([.56, 0, .1], 1.9), cab([.5, .14, .16], 'handR'), { t: 'dhandle', s: 'R' }], arm([.0, -1, .32], [-.15, -1, .32], NEU), LAT1, { single: 1 }); },
  'm-cable-behind-back-lateral-raise': () => { const b = stand(0); b.rest = { h: [.45, 1.12, -.15], th: UP, el: [.3, -1, -.3] }; return arcs(b, v(-155, 1, 3.8), [...post(-.15, -.42), tower([.56, 0, -.42], 1.9), cab([.5, .2, -.46], 'handR'), { t: 'dhandle', s: 'R' }], arm([.12, -1, -.38], [-.05, -1, -.28], NEU), arm([1, -.06, .05], [1, -.08, .1], NEU), { single: 1 }); },
  'm-cable-front-raise': () => arcs(stand(3, { w: .2 }), v(50, 1, 4, -.1), [tower([0, 0, -.42], 1.4), cab([0, .12, -.32], 'hands'), { t: 'straight' }], FR0, FR1),
  'm-cable-single-arm-front-raise': () => arcs(split(4), v(-55, 1, 4, -.1), uno([-.24, .14, -.75], [-.24, 0, -.85], 1.4), arm([.12, -1, -.05], [.1, -1, .1], NEU), arm([.08, 0, 1], [.03, .1, 1], UP), { single: 1 }),
  'm-cable-y-raise': () => arcs(stand(3), v(150, 1.05, 4.3), [{ ...tower([.42, 0, .8], 2.0), m: 1 }, { ...cab([.42, .16, .74], 'handR'), m: 1 }, { t: 'dhandle' }, { t: 'beam', a: [-.42, 2, .8], b: [.42, 2, .8], sq: 1 }], arm([-.1, -1, .4], [-.35, -1, .42], [0, .4, 1]), arm([.62, .9, .32], [.6, 1, .2], [.1, .2, -1]), {}),
  'm-reverse-pec-deck': () => reversePec(),
  'm-cable-reverse-fly': () => arcs(split(0), v(150, 1.05, 4.3), [{ ...tower([.5, 0, .8], 2.0), m: 1 }, { ...cab([.48, 1.5, .74], 'handR'), m: 1 }, { t: 'beam', a: [-.5, 2, .8], b: [.5, 2, .8], sq: 1 }, { t: 'dhandle' }], arm([-.3, .05, 1], [-.5, .05, 1], UP), arm([1, -.03, -.05], [1, -.02, .2], UP, { sh: [0, -14] })),
  'm-cable-face-pull': () => { const b = split(-4), r = { t: 'rope', o: [0, -.17, .27] }; return mk(b, v(40, 1.1, 3.9, .1), [tower([0, 0, 1.0], 2.1), cab([0, 1.32, .9], 'hands', { o: r.o }), r], two({ h: [.09, 1.5, .47], th: [.3, .7, -.62], el: [.6, -1, -.2] }, { h: [.31, 1.58, .06], th: [.25, .35, -.8], el: [1, -.35, -.4], sh: [0, -12] })); },
  'm-cable-rear-delt-row': () => { const b = body([0, .5, 0], 0); b.l = { h: [.12, .14, .62], fp: 50, to: 5 }; b.props = [{ t: 'pad', s: [.38, .07, .6], p: [0, .365, -.05] }, { t: 'beam', a: [0, .03, -.3], b: [0, .03, 1.2], sq: 1 }, { t: 'beam', a: [0, 0, -.1], b: [0, .33, -.1], sq: 1 }, { t: 'box', s: [.5, .3, .03], p: [0, .222, .709], r: [40, 0, 0] }]; return mk(b, v(140, .85, 4.2, .2), [...front(1.0, 1.15, { t: 'straight', len: .95 })], two({ h: [.36, 1.0, .53], th: PRO, el: [1, .2, -.2] }, { h: [.38, 1.0, .1], el: [1, .15, -.9], sh: [0, -14] })); },
  'm-cable-upright-row': () => upright(low({ t: 'straight', len: .6 }, .42), v(35, 1, 3.8), .2, .125),
  'm-smith-upright-row': () => upright(smithZ(.13), v(35, 1, 4), .27, .13, 1.13),
  'm-smith-shrug': () => shrug(stand(0), v(28, 1.05, 4), smithZ(.105), [.1, -1, .23], [.08, -1, .23], PRO),
  'm-smith-behind-back-shrug': () => shrug(stand(0), v(152, 1.05, 4), smithZ(-.225), [.12, -1, -.34], [.08, -1, -.3], PRO, { ret: -10 }),
  'm-cable-shrug': () => shrug(stand(0), v(35, 1.05, 3.7), low({ t: 'straight', len: .6 }, .45), [.08, -1, .22], [.05, -1, .22], PRO),
  'm-machine-shrug': () => shrug(stand(0), v(28, 1, 3.9), [{ t: 'lever', piv: [-.34, .8, -.75], to: 'handR', o: [0, 0, -.07], m: 1 }, { t: 'beam', a: [-.34, 0, -.75], b: [-.34, 1.2, -.75], sq: 1, m: 1 }, { t: 'beam', a: [-.34, 1.2, -.75], b: [.34, 1.2, -.75], sq: 1 }, { t: 'beam', a: [-.34, .03, -.75], b: [-.34, .03, .3], sq: 1, m: 1 }, { t: 'grip' }, { t: 'disc', on: 'handR', r: [0, 90, 90], o: [0, 0, 0], rad: .001 }, { t: 'disc', p: [-.42, .8, -.62], rad: .2, m: 1 }], [.22, -1, .02], [.18, -1, .02], NEU),
  'm-cable-external-rotation': () => rotate0(1),
  'm-cable-internal-rotation': () => rotate0(0),
  'm-cable-external-rotation-90': () => { const b = stand(0); return arcs(b, v(-40, 1.1, 3.8, .1), uno([-.4, 1.3, .85], [-.4, 0, .95], 1.9), arm([1, 0, .1], [.05, -.12, 1], PRO), arm([1, 0, .1], [.05, 1, .02], PRO), { single: 1 }); },
  // ไหล่: ดัมเบล
  'd-seated-shoulder-press': () => ohp(sitBack(82), v(28, .95, 4), TOOL.db, { w: .36, wt: .2, z0: .04, y0: .08 }),
  'd-standing-shoulder-press': () => ohp(stand(0), v(28, 1.1, 4.4), TOOL.db, { w: .36, wt: .2, z0: .04, y0: .08 }),
  'd-neutral-grip-shoulder-press': () => ohp(sitBack(82), v(40, .95, 4), TOOL.db, { w: .21, wt: .18, z0: .15, y0: .06, th: BK, el: [.2, -1, .5] }),
  'd-arnold-press': () => { const r = ohp(sitBack(82), v(28, .95, 4), TOOL.db, { w: .17, wt: .2, z0: .24, y0: .0, wm: 0, th: SUP, th2: PRO, el: [.1, -1, .4] }), S = r.k[0].a.h; r.k.splice(1, 0, { a: { h: [.36, S[1] + .16, S[2] - .16], th: [-.55, 0, -.85], el: [.9, -1, .2] } }); return r; },
  'd-one-arm-shoulder-press': () => ohp(stand(0), v(-28, 1.1, 4.4), TOOL.dbR, { single: 1, w: .33, wt: .18, z0: .04, y0: .08 }),
  'd-half-kneeling-press': () => ohp(halfKneel(0), v(-40, .85, 4), TOOL.dbR, { single: 1, w: .22, wt: .17, z0: .14, y0: .06, th: BK, el: [.3, -1, .4] }),
  'd-z-press': () => ohp(longSit(), v(38, .6, 3.8, .2), TOOL.db, { w: .24, wt: .18, z0: .14, y0: .06, th: BK, el: [.4, -1, .3] }),
  'd-push-press': () => ohp(stand(0), v(38, 1.05, 4.5), TOOL.db, { w: .22, wt: .18, z0: .16, y0: .08, th: BK, el: [.2, -1, .6], dip: 1 }),
  'd-high-incline-press': () => ohp(lie(60), v(45, .85, 3.9, -.1), TOOL.db, { w: .35, wt: .2, z0: .1, y0: .08, z1: .02, el: [1, -1, .1] }),
  'd-lateral-raise': () => arcs(stand(6), VS, TOOL.db, LAT0, LAT1),
  'd-seated-lateral-raise': () => arcs(sit(2, .45), v(25, .85, 3.6), TOOL.db, arm([.22, -1, .0], [.16, -1, .14], NEU), LAT1),
  'd-incline-side-lying-lateral-raise': () => sideRaise(45, [.55, .85, .12], [.75, .7, .12], PRO),
  'd-side-lying-lateral-raise': () => sideRaise(0, [.55, 1, .1], [.6, 1, .1], [.8, -.6, 0]),
  'd-chest-supported-lateral-raise': () => { const b = prone(62, .16); return arcs(b, v(150, .8, 3.7), TOOL.db, LAT0, arm(b.dir(1, .05, .1), b.dir(1, .05, .3), [0, .1, 1])); },
  'd-upright-row': () => upright(TOOL.db, v(28, 1, 3.8), .17, .14, 1.12),
  'd-front-raise': () => arcs(stand(0), v(50, 1, 3.8), TOOL.db, FR0, FR1),
  'd-hammer-front-raise': () => arcs(stand(0), v(50, 1, 3.8), TOOL.db, arm([.12, -1, .02], [.1, -1, .15], NEU), arm([.05, -.02, 1], [.02, .06, 1], UP)),
  'd-incline-front-raise': () => { const b = lie(45); return arcs(b, v(62, .75, 3.6, -.1), TOOL.db, arm([.14, -1, .1], [.1, -1, .22], PRO), arm([.08, .72, .7], [0, .76, .66], PRO)); },
  'd-scaption-raise': () => arcs(stand(0), VS, TOOL.db, LAT0, arm([.8, -.02, .6], [.78, .02, .68], UP)),
  'd-bent-over-reverse-fly': () => { const b = stand(72, { dip: .05 }); return arcs(b, v(35, .85, 3.8, .1, 14), TOOL.db, ...REV(b)); },
  'd-seated-bent-over-rear-raise': () => { const b = sit(66, .45, { w: .06, fz: .4 }); return arcs(b, v(35, .7, 3.4, .1, 16), TOOL.db, ...REV(b)); },
  'd-chest-supported-reverse-fly': () => { const b = prone(38, .12); return arcs(b, v(145, .7, 3.7, 0, 16), TOOL.db, ...REV(b)); },
  'd-incline-rear-delt-row': () => wideRow(prone(45, .12), v(145, .75, 3.7, 0, 14), TOOL.db, { w: .42, x0: .2 }),
  'd-bent-over-rear-delt-row': () => wideRow(stand(68, { dip: .05 }), v(35, .85, 3.8, .1, 14), TOOL.db, { w: .42, x0: .2 }),
  'd-side-lying-rear-delt-raise': () => sideRaise(0, [0, 1, 0], [0, 1, .06], [-1, 0, 0], [-.03, .05, 1], [-.03, -.15, 1]),
  'd-incline-w-raise': () => { const b = prone(38, .14); return arcs(b, v(145, .75, 3.6, 0, 14), TOOL.db, arm([.15, -1, .05], [.1, -1, .12], NEU), arm(b.dir(.75, -.35, .45), b.dir(.3, .2, 1), b.dir(0, 1, -.2)), arm(b.dir(.9, -.55, -.12), b.dir(.45, 1, .0), b.dir(0, 0, -1), { sh: [-2, -14] })); },
  'd-side-lying-external-rotation': () => { const b = side(0); return arcsS(b, v(15, .6, 3.2, 0, 14), TOOL.dbR, { u: [1, .12, .05], f: [0, -.55, 1], th: [-1, 0, 0], sh: [0, 0] }, { u: [1, .12, .05], f: [0, .85, .55], th: [-1, 0, 0] }); },
  'd-prone-external-rotation-90': () => { const b = body([0, .555, -.35], 90); b.nk = -10; b.l = { b: [.12, 0, -.92], fp: -35, kn: [0, -1, .2] }; b.rest = { h: [.26, .13, .25], u: undefined, th: NEU, el: [1, 0, 0], g: .4 }; b.props = [{ t: 'bench', h: .43, seat: .3, r: [0, 180, 0], p: [0, 0, -.55], back: 1.05 }, { t: 'pad', s: [.34, .05, .16], p: [-.3, .425, .18] }, { t: 'beam', a: [-.4, 0, .18], b: [-.4, .4, .18], sq: 1, w: .04 }]; delete b.rest.u; return arcs(b, v(-35, .6, 3.4, 0, 16), TOOL.dbR, arm([1, .0, .0], [.0, -1, .08], PRO), arm([1, .0, .0], [0, .05, 1], PRO), { single: 1 }); },
  'd-seated-knee-supported-external-rotation': () => { const b = body([0, .53, 0], 12); b.sp = [8, 0, 0]; b.props = [{ t: 'bench', p: [.05, 0, -.1], seat: .5 }]; b.lr = { lR: { h: [.16, .43, .27], to: 5 }, lL: { h: [.22, 0, .42], to: 14 } }; b.rest = thighHand; return arcs(b, v(-40, .75, 3.4, .1), TOOL.dbR, arm([.32, -.42, .85], [-.75, -.55, .35], [-.4, .1, -.8]), arm([.32, -.42, .85], [.0, 1, .25], [-1, 0, -.1]), { single: 1 }); },
  'd-lying-internal-rotation': () => { const b = side(0); return { ...mk(b, v(15, .6, 3.2, 0, 14), [{ t: 'db', s: 'L' }], [{ aL: { u: [-.75, .1, .7], f: [-.1, .02, 1], th: [1, 0, 0] }, aR: { u: [1, -.05, .1], f: [1, -.1, .15], th: NEU, g: .2 } }, { aL: { u: [-.75, .1, .7], f: [0, 1, .25], th: [1, 0, 0] } }], { side: 'L' }) }; },
  'd-prone-full-can': () => { const b = body([0, .555, -.3], 90); b.nk = -10; b.l = { b: [.12, 0, -.87], fp: -35, kn: [0, -1, .2] }; b.props = [{ t: 'bench', h: .43, seat: .3, r: [0, 180, 0], p: [0, 0, -.55], back: .85 }]; return arcs(b, v(35, .55, 3.6, 0, 16), TOOL.db, arm([.1, -1, .0], [.05, -1, .02], NEU, { el: [0, 0, -1] }), arm([1, .02, .3], [1, .04, .3], [0, 1, 0], { sh: [0, -8], el: [0, -1, 0] })); },
  'd-cuban-press': () => { const b = stand(0), S = b.S; return mk(b, v(28, 1.1, 4.3), TOOL.db, two(arm([.14, -1, .05], [.05, -1, .12], PRO), arm([1, -.02, .08], [.02, -1, .12], PRO), arm([1, .0, .05], [.02, 1, .1], PRO), arm([.12, 1, .05], [.02, 1, .02], PRO, { sh: [4, 0] }))); },
  'd-overhead-carry': () => carry(),
  // ไหล่: ฟรีเวท
  'f-barbell-overhead-press': () => ohp(stand(0), v(30, 1.1, 4.5), TOOL.bar, { w: .3, z0: .15, y0: .02, el: [.3, -1, .35] }),
  'f-barbell-seated-overhead-press': () => { const b = sitBack(80); return ohp(b, v(35, .95, 4.1), [{ t: 'bar' }], { w: .3, z0: .16, y0: .04 }); },
  'f-barbell-push-press': () => ohp(stand(0), v(42, 1.05, 4.6), TOOL.bar, { w: .27, z0: .18, y0: .04, el: [.2, -1, .6], dip: 1 }),
  'f-barbell-z-press': () => ohp(longSit(), v(38, .6, 4, .2), [{ t: 'bar' }], { w: .27, z0: .15, el: [.3, -1, .35] }),
  'f-barbell-upright-row': () => upright(TOOL.bar, v(35, 1, 4), .27, .14, 1.13),
  'f-barbell-front-raise': () => arcs(stand(0), v(50, 1, 4), [{ t: 'bar', len: 1.5, plates: [.13] }], FR0, FR1),
  'f-plate-front-raise': () => mk(stand(0), v(45, 1, 3.8), [{ t: 'disc', on: 'x:d', rad: .155 }], [[.8, .2, 15], [1.06, .44, 50], [1.33, .5, 88]].map(([y, z, q]) => ({ a: { h: [.17, y, z], th: [0, sin(q * D), cos(q * D)], el: [1, -.6, -.3] }, x: { d: [0, y, z, -q, -90, 0] } }))),
  'f-plate-steering-wheel': () => { const S = []; for (const q of [0, 45, 0, -45]) { const c = .17 * cos(q * D), s = .17 * sin(q * D); S.push({ aR: { h: [c, 1.32 + s, .47], th: [-s, c, 0], el: [1, -.7, 0] }, aL: { h: [c, 1.32 - s, .47], th: [s, c, 0], el: [1, -.7, 0] }, x: { d: [0, 1.32, .47, 0, 90, q] } }); } return { ...mk(stand(0), v(28, 1.1, 3.6), [{ t: 'disc', on: 'x:d', rad: .155 }, { t: 'box', s: [.02, .26, .046], on: 'x:m', c: 'ac' }], S.map((k, i) => ({ ...k, x: { ...k.x, m: [0, 1.32, .47, 0, 0, -[0, 45, 0, -45][i]] } }))), mode: 'cycle', dur: 4 }; },
  'f-barbell-rear-delt-row': () => wideRow(stand(66, { dip: .05 }), v(35, .85, 4, .1, 14), TOOL.bar, { w: .38 }),
  'f-barbell-incline-rear-delt-row': () => wideRow(prone(38, .16, .5), v(145, .75, 4, 0, 14), [{ t: 'bar', len: 1.7, plates: [.13] }], { w: .38, h1: [.38, .76, .54] }),
  'f-landmine-half-kneeling-press': () => landmine(halfKneel(4), v(-55, .7, 4, .4), [-.17, .05, 1.7], [.19, .98, .2], [.17, 1.38, .48], { x: 1, th: [0, .53, -.85], th1: [0, .74, -.68], el: [.4, -1, -.2] }),
  'f-landmine-standing-one-arm-press': () => landmine(split(12), v(-55, .95, 4.2, .4), [-.17, .05, 1.8], [.2, 1.26, .22], [.17, 1.66, .55], { x: 1, th: [0, .61, -.79], th1: [0, .79, -.61], el: [.4, -1, -.2] }),
  'f-landmine-lateral-raise': () => landmine(stand(0, { w: .15 }), v(-20, .95, 4.1), [.7, .05, 1.15], [.03, .84, .26], [.66, 1.26, .17], { x: 1, hm: [.44, .95, .27], th: [-.35, -.2, .9], th1: [-.55, -.45, .65], el: [.6, .1, -.6], el1: [.1, .2, -1] }),
  'f-pike-push-up': () => pike(0, .06),
  'f-elevated-pike-push-up': () => pike(.5, .0),
  'f-wall-handstand-push-up': () => handstand(1),
  'f-wall-handstand-hold': () => handstand(0),
  'f-prone-y-raise': () => proneFloor([.55, .08, 1], [.5, .3, 1], UP, [.55, .0, 1]),
  'f-prone-t-raise': () => proneFloor([1, -.1, 0], [1, .12, 0], UP, [1, -.06, .02]),
  'f-inverted-row-high-elbow': () => invRow(),
  'f-barbell-shrug': () => shrug(stand(0), v(28, 1.05, 4), TOOL.bar, [.1, -1, .23], [.08, -1, .23], PRO),
  'f-behind-back-barbell-shrug': () => shrug(stand(0), v(150, 1.05, 4), TOOL.bar, [.12, -1, -.34], [.08, -1, -.3], PRO, { ret: -10 }),
  'f-trap-bar-shrug': () => shrug(stand(0), v(28, 1, 4), [{ t: 'trap' }], [.22, -1, .06], [.2, -1, .06], NEU),
  'f-overhead-barbell-shrug': () => shrug(stand(0), v(28, 1.15, 4.6), TOOL.bar, [.42, 1, .02], [.42, 1, .02], PRO),
  'f-incline-barbell-shrug': () => { const b = prone(38, .16, .5); return shrugP(b, v(145, .75, 4, 0, 14), [{ t: 'bar', len: 1.6, plates: [.13] }]); },
  'f-barbell-high-pull': () => { const b = body([0, .7, -.17], 45); b.l = { h: [.11, 0, -.03], to: 8 }; b.nk = -20; b.props = []; const r = mk(b, v(48, 1, 4.3), TOOL.bar, two({ h: [.25, .5, .13], th: PRO, el: [1, 0, -.4] }, { h: [.25, .8, .125] }, { h: [.27, 1.24, .15], el: [1, .5, -.1], sh: [12, 0] })); Object.assign(r.k[1], { p: [0, .8, -.02], pr: 8, nk: 0, l: { h: [.11, 0, -.03] } }); r.k[0].l = r.k[1].l = { b: [.11, 0, .1], fp: 0, to: 8 }; Object.assign(r.k[2], { p: [0, .862, .02], pr: -4, l: { fp: -24 } }); return r; },
  // หน้าแขน: เครื่อง/เคเบิล
  'm-cable-curl-straight-bar': () => curl(stand(0), low({ t: 'straight', len: .6 })),
  'm-cable-curl-ez-bar': () => curl(stand(0), low({ t: 'straight', len: .3, bend: 1, lvl: 0, r: [180, 0, 0], o: [0, -.032, 0] }), { kind: 'semi', lat: .07, lat2: .07 }),
  'm-cable-rope-hammer-curl': () => { const ks = [18, 45, 75, 102, 128].map((d, i) => { const h = hinge([.08, -1, .04 * i], d, 'neu', -.2), u = h.u, y = 1.333 + u[1] * .285 + h.f[1] * .315, z = -.034 + u[2] * .285 + h.f[2] * .315, e = nrm([0, y - .15, z - .5]), q = nrm(mv(h.th, e)); return { a: { ...h, th: nrm(mv(h.th, q.map(v => v * .5))) }, x: { c: [0, y - q[1] * .17, z - q[2] * .17] } }; }); return mk(stand(0), VC, [tower([0, 0, .6], 1.3), cab([0, .15, .5], 'x:c'), { t: 'rope', from: 'x:c', o: [0, 0, 0] }], ks); },
  'm-one-arm-cable-curl': () => curl(stand(0), uno([-.2, .15, .55], [-.2, 0, .65], 1.4), { single: 1 }),
  'm-bayesian-curl': () => curl(split(6), uno([-.22, .2, -.85], [-.22, 0, -.95], 1.5), { single: 1, u: [.1, -1, -.42], u2: [.1, -1, -.3], vw: v(-62, .95, 4, -.1) }),
  'm-high-cable-curl': () => { const b = stand(0); return mk(b, v(12, 1.1, 4.4), duo(1.1, 1.75, .0), two(arm([1, .05, .1], [1, .2, .1], [0, .1, -1], { el: [0, -1, 0] }), arm([1, .06, .12], [-.55, .95, .1], [0, .0, -1]))); },
  'm-seated-high-pulley-curl': () => { const b = pdBase(0); return curl(b, [tower([0, 0, 1.0], 2.2), cab([0, 2.05, .9], 'hands'), { t: 'straight', len: .6 }], { u: [.02, .1, 1], u2: [.02, .12, 1], d0: 10, d1: 128, lat: .02, vw: v(60, 1.05, 4.2, .3) }); },
  'm-lying-high-cable-curl': () => curl(lie(0), [tower([0, 0, -1.35], 2.1), { t: 'beam', a: [0, 2.05, -1.35], b: [0, 2.05, -.75], sq: 1 }, cab([0, 2.0, -.8], 'hands'), { t: 'straight', len: .6 }], { u: [.02, 1, .1], u2: [.02, 1, .1], d0: 8, d1: 125, lat: .02, vw: v(65, .85, 4.2, -.3) }),
  'm-lying-low-cable-curl': () => { const b = floorLie(); b.l = { h: [.14, 0, .68], to: 5, fp: 20 }; return curl(b, [tower([0, 0, 1.15], 1.3), cab([0, .12, 1.05], 'hands'), { t: 'straight', len: .6 }], { u: [.1, .2, 1], u2: [.1, -.05, 1], d0: 25, d1: 132, vw: v(55, .4, 3.7, .2, 16) }); },
  'm-cable-preacher-curl': () => preacher([tower([0, 0, 1.15], 1.3), cab([0, .15, 1.05], 'hands'), { t: 'straight', len: .5 }]),
  'm-preacher-curl-machine': () => preacher([], { mach: 1 }),
  'm-seated-curl-machine-high-pad': () => preacher([], { mach: 1, high: 1 }),
  'm-iso-lateral-curl-machine': () => preacher([], { mach: 1, single: 'iso' }),
  'm-cable-concentration-curl': () => concentration(uno([-.1, .15, .95], [-.1, 0, 1.05], 1.3)),
  'm-incline-cable-curl': () => curl(lie(52), [{ ...tower([.42, 0, -1.05], 1.3), m: 1 }, { ...cab([-.4, .15, -.97], 'handR'), m: 1 }, { t: 'dhandle' }], { u: [.14, -1, -.12], u2: [.14, -1, .0], vw: v(62, .75, 3.9, -.2) }),
  'm-cable-drag-curl': () => drag(low({ t: 'straight', len: .6 }, .4)),
  'm-cable-reverse-curl': () => curl(stand(0), low({ t: 'straight', len: .6 }), { kind: 'pro', d1: 122 }),
  'm-reverse-preacher-curl-machine': () => preacher([], { mach: 1, kind: 'pro', d1: 115 }),
  'm-cable-wrist-curl': () => forearm(low({ t: 'straight', len: .5 }, 1.05), {}),
  'm-cable-reverse-wrist-curl': () => forearm(low({ t: 'straight', len: .5 }, 1.05), { kind: 'pro' }),
  'm-smith-behind-back-wrist-curl': () => wrist(smithZ(-.225), { wx: 12, th: PRO }, { wx: -45 }, { u: [.1, -1, -.34], vw: v(140, .85, 3.4) }),
  'm-cable-pronation': () => twist(1, [tower([-.95, 0, .3], 1.4), cab([-.88, 1.05, .3], 'handR', { o: [0, .0, 0] })], -40),
  'm-cable-supination': () => twist(-1, [tower([.8, 0, .3], 1.4), cab([.73, 1.05, .3], 'handR')], -30),
  'm-cable-radial-deviation': () => deviate(uno([-.24, .15, -.7], [-.24, 0, -.8], 1.3), [0, -.25, 1], [0, .32, 1]),
  'm-cable-ulnar-deviation': () => deviate(uno([-.24, .15, .7], [-.24, 0, .8], 1.3), [0, .25, 1], [0, -.5, 1]),
  'm-wrist-roller-station': () => roller(PRO, 1),
  'm-gripper-machine': () => { const b = sit(4, .45), S = b.S, u = nrm([.05, -1, .12]), f = nrm([-.02, -.12, 1]), y = S[1] + u[1] * .285 + f[1] * .3 - .012, z = S[2] + u[2] * .285 + f[2] * .3 + .02, g = q => ({ g: [0, y, z + q, 0, 0, 0] }); b.props.push({ t: 'beam', a: [0, 0, .7], b: [0, y - .1, .7], sq: 1 }, { t: 'beam', a: [0, y - .1, z - .12], b: [0, y - .1, .7], sq: 1 }, { t: 'pad', s: [.5, .05, .16], p: [0, y - .05, z - .16] }, { t: 'cyl', p: [0, y, z - .02], w: .52, rad: .013 }, { t: 'beam', a: [-.25, y, z - .02], b: [-.25, y, .7], w: .025, m: 1 }, { t: 'cyl', on: 'x:g', w: .46, rad: .013, c: 'ac' }, { t: 'beam', a: 'x:g', b: [0, y, .8], w: .008, c: 'cable' }, { t: 'stack', p: [0, 0, .85], r: [0, 180, 0], h: 1.1, lift: .08 }); const A = { u, f, th: perp(PRO, f) }; return mk(b, v(48, .75, 2.8, .25), [], [{ a: { ...A, g: .4 }, x: g(.075) }, { a: { g: .95 }, x: g(.025) }]); },
  // หน้าแขน: ดัมเบล
  'd-standing-supinating-curl': () => { const u = [.14, -1, 0], w = [.14, -1, .1], n = hinge(w, 55, 'neu', .1).th; return mk(stand(0), VC, TOOL.db, two(hinge(u, 8, 'neu', .1), hinge(w, 55, nrm([.8, n[1] * .6, n[2] * .6]), .08), hinge(w, 95, 'sup', .05), hinge([.14, -1, .16], 132, 'sup', .05))); },
  'd-seated-curl': () => curl(sit(0, .45), TOOL.db, { u: [.2, -1, 0], u2: [.18, -1, .14], vw: v(38, .85, 3.4) }),
  'd-incline-curl': () => curl(lie(52), TOOL.db, { u: [.16, -1, .0], u2: [.16, -1, .05], vw: v(58, .75, 3.5, -.1) }),
  'd-concentration-curl': () => concentration(TOOL.dbR),
  'd-incline-bench-preacher-curl': () => benchPreacher('sup'),
  'd-spider-curl': () => curl(prone(50, .24), TOOL.db, { u: [.08, -1, .02], u2: [.08, -1, .06], vw: v(62, .8, 3.6, .1) }),
  'd-lying-supine-curl': () => curl(lie(0, .56), TOOL.db, { u: [.32, -1, .12], u2: [.32, -1, .2], d0: 6, d1: 112, lat2: .2, vw: v(50, .65, 3.5, -.2, 12) }),
  'd-drag-curl': () => { const r = drag(TOOL.db); r.k[0].a.h[0] = r.k[1].a.h[0] = .21; return r; },
  'd-wide-curl': () => curl(stand(0), TOOL.db, { u: [.12, -1, -.02], lat: .25, lat2: .5, vw: v(20, .95, 3.6) }),
  'd-waiter-curl': () => mk(stand(0), v(38, 1, 3.4), [{ t: 'dbv', o: [0, -.09, 0] }], two({ h: [.055, .92, .3], fd: [-.45, .05, 1], th: [1, 0, .45], g: .1, el: [.6, -1, -.5] }, { h: [.055, 1.28, .27], fd: [-.45, .25, .8], th: [1, 0, .5], el: [.5, -1, -.1] })),
  'd-hammer-curl': () => curl(stand(0), TOOL.db, { kind: 'neu', u: [.14, -1, 0] }),
  'd-cross-body-hammer-curl': () => curl(stand(0), TOOL.db, { kind: 'neu', u: [.14, -1, 0], u2: [.14, -1, .25], lat2: -.85, single: 1, d1: 125, vw: v(-25, .95, 3.5) }),
  'd-incline-hammer-curl': () => curl(lie(52), TOOL.db, { kind: 'neu', u: [.16, -1, .0], u2: [.16, -1, .05], vw: v(58, .75, 3.5, -.1) }),
  'd-preacher-hammer-curl': () => benchPreacher('neu'),
  'd-zottman-curl': () => { const u = [.14, -1, 0], w = [.12, -1, .15]; return { ...mk(stand(0), VC, TOOL.db, two(hinge(u, 8, 'sup', .06), hinge(w, 80, 'sup', .05), hinge(w, 128, 'sup', .05), hinge(w, 126, 'neu', .15), hinge(w, 122, 'pro', .22), hinge(w, 70, 'pro', .22), hinge(u, 10, 'pro', .15), hinge(u, 8, 'neu', .06))), mode: 'cycle', dur: 6 }; },
  'd-reverse-curl': () => curl(stand(0), TOOL.db, { kind: 'pro', d1: 118, u: [.14, -1, 0], lat: .1, lat2: .22 }),
  'd-wrist-curl': () => forearm(TOOL.db, { fx: .12 }),
  'd-reverse-wrist-curl': () => forearm(TOOL.db, { kind: 'pro', fx: .28 }),
  'd-behind-back-wrist-curl': () => wrist(TOOL.db, { wx: 12, th: PRO }, { wx: -45 }, { u: [.14, -1, -.34], vw: v(140, .85, 3.2) }),
  'd-finger-curl': () => forearm(TOOL.db, { w0: 30, w1: -18, g0: .4, fx: .12 }),
  'd-pronation': () => forearm([{ t: 'db', s: 'R', len: .2, o: [.04, 0, 0] }], { single: 1, w0: 0, w1: 0, th0: [1, .15, 0], th1: [-1, .1, 0] }),
  'd-supination': () => forearm([{ t: 'db', s: 'R', len: .2, o: [.04, 0, 0] }], { single: 1, w0: 0, w1: 0, th0: [-1, .1, 0], th1: [1, .15, 0] }),
  'd-radial-deviation': () => deviate([{ t: 'db', s: 'R', len: .2, o: [.04, 0, 0] }], [0, -.3, 1], [0, .32, 1]),
  'd-ulnar-deviation': () => deviate([{ t: 'db', s: 'R', len: .2, o: [-.04, 0, 0] }], [0, .25, 1], [0, -.5, 1]),
  'd-head-pinch-hold': () => { const u = [.24, -1, .0]; return hold(stand(0), v(28, .85, 3.6), ['R', 'L'].map(s => ({ t: 'db', s, rad: .036, r: [0, 90, 0], o: [0, .018, s === 'L' ? .12 : -.12] })), { a: { u, f: u, th: perp([0, 0, 1], u), g: .6 } }); },
  // หน้าแขน: ฟรีเวท
  'f-barbell-curl': () => curl(stand(0), TOOL.bar),
  'f-ez-bar-curl': () => curl(stand(0), EZW, { kind: 'semi', lat: .17, lat2: .17 }),
  'f-wide-grip-barbell-curl': () => flat(curl(stand(0), TOOL.bar, { u: [.2, -1, 0], lat: .32, lat2: .32 })),
  'f-close-grip-ez-curl': () => curl(stand(0), EZC, { kind: 'semi', lat: -.13, lat2: -.13, d0: 20 }),
  'f-drag-curl': () => drag(TOOL.bar),
  'f-strict-curl': () => { const b = body([0, .81, 0], -2); b.l = { h: [.11, 0, .1], to: 8 }; b.props = [{ t: 'box', s: [1.3, 2.1, .06], p: [0, 1.05, -.17], c: 'wood' }]; return curl(b, TOOL.bar, { vw: v(55, .95, 3.8) }); },
  'f-seated-barbell-curl': () => curl(sit(0, .45), TOOL.bar, { u: [.1, -1, .08], d0: 72, u2: [.1, -1, .2], vw: v(42, .85, 3.6) }),
  'f-preacher-curl': () => preacher(EZC, { kind: 'semi', lat: -.05 }),
  'f-spider-curl': () => curl(prone(45, .26), EZC, { kind: 'semi', lat: -.1, lat2: -.1, u: [.05, -1, .02], u2: [.05, -1, .06], vw: v(62, .8, 3.7, .1) }),
  'f-reverse-curl': () => curl(stand(0), TOOL.bar, { kind: 'pro', d1: 122 }),
  'f-reverse-preacher-curl': () => preacher(EZC, { kind: 'semip', d1: 112, lat: -.05 }),
  'f-thick-bar-curl': () => curl(stand(0), [{ t: 'bar' }, { t: 'cyl', on: 'hands', lvl: 1, w: 1.25, rad: .022 }]),
  'f-plate-curl': () => { const A = (y, z, th) => ({ h: [.17, y, z], th, el: [.4, -1, -.7] }); return mk(stand(0), v(45, .95, 3.5), [{ t: 'disc', on: 'x:d', rad: .155 }], [{ a: A(.8, .2, [0, .25, 1]), x: { d: [0, .8, .2, -14, -90, 0] } }, { a: A(.98, .32, [0, .75, .65]), x: { d: [0, .98, .32, -49, -90, 0] } }, { a: A(1.24, .25, [0, .9, -.45]), x: { d: [0, 1.24, .25, -116, -90, 0] } }]); },
  'f-barbell-wrist-curl': () => forearm([{ t: 'bar', len: 1.3, plates: [.11] }], {}),
  'f-barbell-reverse-wrist-curl': () => forearm([{ t: 'bar', len: 1.3, plates: [.11] }], { kind: 'pro' }),
  'f-behind-back-wrist-curl': () => wrist(TOOL.bar, { wx: 12, th: PRO }, { wx: -45 }, { u: [.1, -1, -.34], vw: v(140, .85, 3.6) }),
  'f-barbell-finger-curl': () => forearm([{ t: 'bar', len: 1.3, plates: [.11] }], { w0: 30, w1: -12, g0: .4 }),
  'f-wrist-roller-flexion': () => roller(SUP),
  'f-wrist-roller-extension': () => roller(PRO),
  'f-plate-pinch': () => { const u = [.26, -1, .0]; return hold(stand(0), v(28, .85, 3.6), ['R', 'L'].map(s => ({ t: 'disc', on: 'hand' + s, r: [0, 0, 90], o: [0, .01, s === 'L' ? .13 : -.13], rad: .16, th: .026 })), { a: { u, f: u, th: perp([0, 0, 1], u), g: .36 } }); },
  'f-barbell-static-hold': () => { const u = [.08, -1, .23]; return hold(stand(0), v(28, .95, 4.1), [{ t: 'bar' }, { t: 'rack', z: -.02, w: .6, pins: .6, h: 1.7 }], { a: { u, f: u, th: PRO } }); },
  'f-suitcase-barbell-hold': () => { const b = stand(0), u = [.24, -1, .02]; return hold(b, v(-35, .85, 4.3), [{ t: 'bar', on: 'handR', lvl: 0, len: 1.7, plates: [.17] }], { aR: { u, f: u, th: perp(NEU, u) }, aL: { u: [.3, -1, 0], f: [.28, -1, .1], th: NEU, g: .4 } }, RT); },
  // หลัง: ดึงลง
  'm-lat-pulldown-wide-pronated': () => pulldown({ w: .42 }),
  'm-lat-pulldown-shoulder-pronated': () => pulldown({ w: .24, el1: [.3, -1, -.5] }),
  'm-lat-pulldown-supinated': () => pulldown({ w: .19, th: SUP, el0: [.4, -1, .6], el1: [.05, -1, -.6], att: { t: 'straight', len: .7 } }),
  'm-lat-pulldown-close-neutral': () => pulldown({ w: .07, th: BK, el0: [.6, -1, .6], el1: [.3, -1, -.5], att: { t: 'vhandle', o: [0, .13, .02] }, lean1: -20, y1: -.05, th1: [0, .6, -.8] }),
  'm-lat-pulldown-wide-neutral': () => pulldown({ w: .3, el1: [.35, -1, -.4], att: { t: 'vhandle', o: [0, .13, .02] }, y1: -.02, th: [0, .3, -1], el0: [.8, -1, .3], th1: [0, .65, -.75] }),
  'm-lat-pulldown-dual-handle': () => pulldown({ w: .15, w1: .27, th: BK, th1: [0, 1, -.4], el0: [.6, -1, .4], el1: [.25, -1, -.6], y1: -.1, att: { t: 'dhandle' }, props: [tower([0, 0, .7], 2.3), { t: 'beam', a: [0, 2.28, .7], b: [0, 2.28, .2], sq: 1 }, { ...cab([-.04, 2.22, .24], 'handR'), m: 1 }, { t: 'dhandle' }, { t: 'stack', p: [0, 0, .95], r: [0, 180, 0], h: 1.7, lift: .4 }] }),
  'm-single-arm-pulldown-seated': () => pulldown({ single: 1, w: .16, w1: .24, th: BK, th1: [0, 1, -.4], el0: [.4, -1, .4], el1: [.2, -1, -.6], y1: -.14, vw: v(-145, 1.15, 4.2, .1), props: [tower([0, 0, .7], 2.3), { t: 'beam', a: [0, 2.28, .7], b: [0, 2.28, .2], sq: 1 }, cab([-.08, 2.22, .24], 'handR'), { t: 'dhandle', s: 'R' }, { t: 'stack', p: [0, 0, .95], r: [0, 180, 0], h: 1.7, lift: .4 }] }),
  'm-half-kneeling-single-arm-pulldown': () => { const b = halfKneel(8); return pulldown({ b, single: 1, h0: [.17, b.S[1] + .4, b.S[2] + .42], w1: .23, y1: -.18, z1: .12, th: [0, .75, -.65], th1: [0, 1, -.15], el0: [.4, -1, 0], el1: [.15, -.7, -1], lean1: 2, vw: v(-125, .95, 4.4, .3), props: uno([-.17, 2.05, .95], [-.17, 0, 1.05], 2.15) }); },
  'm-kneeling-dual-cable-pulldown': () => pulldown({ b: kneel(2), w: .42, w1: .27, z0: .12, z1: .12, y1: -.16, th: [-.8, 0, -.6], th1: [-.3, 1, -.2], el1: [.3, -1, -.5], lean1: -3, vw: v(152, 1, 4.6), props: duo(.85, 2.1, .25, 2.2) }),
  'm-straight-arm-pulldown-bar': () => straightArm(stand(28, { dip: .02 }), v(75, 1.05, 4.1, .2), front(2.0, .85, { t: 'straight', len: .6 }), hinge([.06, .42, 1], 12, 'pro'), hinge([.08, -1, .02], 12, 'pro', undefined, { sh: [-5, -6] })),
  'm-straight-arm-pulldown-rope': () => straightArm(stand(28, { dip: .02 }), v(75, 1.05, 4.1, .2), front(2.0, .85, { t: 'rope', o: [0, .1, .09] }), hinge([.02, .42, 1], 12, 'neu', -.1), hinge([.18, -1, -.12], 12, 'neu', .15, { sh: [-5, -8], th: [0, .45, 1] })),
  'm-single-arm-straight-arm-pulldown': () => { const b = stand(28, { dip: .02 }); b.rest = { h: [.12, .68, .09], fd: [0, -1, .3], th: [-1, 0, 0], g: .3, el: [1, .2, -.4] }; return straightArm(b, v(-75, 1.05, 4.1, .2), uno([-.17, 2.0, .85], [-.17, 0, .95], 2.1), hinge([.06, .42, 1], 12, 'neu'), hinge([.1, -1, -.15], 12, 'neu', undefined, { sh: [-5, -8] }), { single: 1 }); },
  'm-lying-cable-pullover': () => straightArm(lie(0), v(65, .65, 4, -.45, 10), [tower([0, 0, -1.75], 1.3), cab([0, .3, -1.65], 'hands'), { t: 'straight', len: .6 }], hinge([.05, .2, -1], 16, 'pro'), hinge([.05, 1, .22], 16, 'pro')),
  'm-pullover-machine': () => pulloverMachine(),
  'm-plate-loaded-iso-lat-pulldown': () => isoPull(PRO, 1),
  'm-lever-lat-pulldown': () => isoPull(BK, 0),
  'm-assisted-pull-up': () => assistedPull({ w: .36, th: PRO, el1: [1, -1, -.1] }),
  'm-assisted-chin-up': () => assistedPull({ w: .18, th: SUP, el1: [.15, -1, .3] }),
  'm-assisted-neutral-pull-up': () => assistedPull({ w: .22, th: BK, el1: [.4, -1, .2] }),
};
// องศาข้อมือสูงสุดของท่าที่จับของอิสระ (ด้ามเอียงในมือได้)
for (const [i, w] of Object.entries({'f-svend-press': 80, 'd-arnold-press': 36, 'f-plate-steering-wheel': 38, 'm-cable-face-pull': 36})) { const f = A[i]; A[i] = () => ({ ...f(), wm: w }); }
export const specs = ids => Object.fromEntries((ids || Object.keys(A)).filter(i => A[i]).map(i => [i, A[i]()]));
