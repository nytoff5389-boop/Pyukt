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
const FEET = { h: [.1, 0, -.03] }, HIP = { th: [-.54, .61, .59], fd: [-.06, -.72, .69], el: [1, .1, -.6], g: .6 };
const hipHand = b => ({ ...HIP, h: b.loc(.143, .137, .047) });
const SPLIT = { lR: { h: [.1, 0, -.3], fp: 0, to: 12 }, lL: { h: [.1, 0, .2], to: 4 } }, PS = [0, .775, -.05];
// ---- จลนศาสตร์แขนแบบเดียวกับ engine.js (ข้างขวา): หาตำแหน่งมือจากข้อไหล่จริงหลังสะบักเลื่อน ----
const BN = { lum: [-0.00046, 0.13255, -0.00187], tho: [0, 0.09876, -0.00023], ch: [0, 0.1496, -0.03683], cl: [-0.01692, 0.14338, 0.07822], sc: [-0.12707, 0.01521, -0.06998], hu: [-0.01127, -0.0304, 0.01323], S: [-0.0543, -0.27787, -0.01007], F: [-0.05366, -0.22851, 0.04621], ra: [-0.02175, -0.01077, 0.0019], ha: [-0.03191, -0.21774, 0.04431], tx: [-0.03279, -0.98095, 0.19149], TH: [-0.96864, -0.24253, -0.05406], FD: [0.22184, -0.94208, 0.25155], gr: [0.00617, -0.09119, 0.05052] };
const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], qc = q => [-q[0], -q[1], -q[2], q[3]], qr = (q, w) => { const t = crs(q, w).map(x => x * 2); return add(add(w, t, q[3]), crs(q, t)); }, qx = (a, d) => { const s = sin(d * D / 2); return [a[0] * s, a[1] * s, a[2] * s, cos(d * D / 2)]; };
const frm = (d, a) => { const z = nrm(d), x = nrm(add(a, z, -dot(a, z))); return [x, crs(z, x), z]; }, aln = (d0, a0, d, a) => { const A = frm(d0, a0), C = frm(d, a), m = (i, j) => A[0][j] * C[0][i] + A[1][j] * C[1][i] + A[2][j] * C[2][i], t = m(0, 0) + m(1, 1) + m(2, 2); let q; if (t > 0) q = [m(2, 1) - m(1, 2), m(0, 2) - m(2, 0), m(1, 0) - m(0, 1), 1 + t]; else { const i = m(1, 1) > m(0, 0) ? (m(2, 2) > m(1, 1) ? 2 : 1) : m(2, 2) > m(0, 0) ? 2 : 0, j = (i + 1) % 3, k = (i + 2) % 3; q = []; q[i] = 1 + m(i, i) - m(j, j) - m(k, k); q[j] = m(j, i) + m(i, j); q[k] = m(k, i) + m(i, k); q[3] = m(k, j) - m(j, k); } const l = hypot(...q); return q.map(x => x / l); };
export function kin(b, a, wm = 0) { // b = {p, pr, py, pl, sp}, a = แขน {h, th, el, sh, fd} หรือ {u, f, ...} -> จุดข้อ (ข้างขวา x กลับเครื่องหมายแล้ว) + มุมงอศอก
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], m = q => [-q[0], q[1], q[2]], [fl, si, ro] = b.sp || [0, 0, 0], part = w => qm(qm(qx(Y, ro * w), qx(X, fl * w)), qx(Z, si * w)), sh = a.sh || [0, 0];
  let q = qm(qm(qx(Y, b.py || 0), qx(X, b.pr || 0)), qx(Z, b.pl || 0)), w = add(b.p, qr(q, BN.lum)); q = qm(q, part(.35)); w = add(w, qr(q, BN.tho)); q = qm(q, part(.35)); w = add(w, qr(q, BN.ch)); q = qm(q, part(.3));
  const CQ = q, C = add(w, qr(CQ, BN.cl)), down = qr(CQ, [0, -1, 0]), u0 = nrm(BN.S), f0 = nrm(BN.F), l1 = hypot(...BN.S), l2 = hypot(...BN.F), pole = m(a.el || [.4, -.6, -.6]), th = a.th && nrm(m(a.th)); let H, E, G, Wh, hq, TW;
  const sho = d => { const e = Math.acos(Math.max(-1, Math.min(1, dot(d, down)))) / D, lt = qr(qc(CQ), d)[2], el = Math.max(0, e - 25) * .16 + sh[0], pro = Math.max(-.6, lt) * 12 * Math.min(1, e / 60) + sh[1], c = qm(qm(CQ, qx(Y, pro)), qx(Z, -el)), s = qm(qm(CQ, qx(Y, pro * .8)), qx(Z, -(el * .2 + Math.max(0, e - 30) * .33))); H = add(add(C, qr(c, BN.sc)), qr(s, BN.hu)); };
  const ik = (to, L2) => { let d = sub(to, H), L = hypot(...d); const mx = (l1 + L2) * .9995, ov = Math.max(0, L - mx); L = Math.min(mx, Math.max(Math.abs(l1 - L2) + .01, L)); d = nrm(d); let p = add(pole, d, -dot(pole, d)); p = nrm(dot(p, p) < 1e-6 ? [.01, 0, 1] : p); const c = (l1 * l1 + L * L - L2 * L2) / (2 * l1 * L), u = add(d.map(x => x * c), p, sqrt(Math.max(0, 1 - c * c))); return [u, nrm(add(d.map(x => x * L), u, -l1)), ov]; };
  const place = (u, f) => { sho(u); let ax = crs(f, u); if (hypot(...ax) < .08) { const p = !a.h && !a.el ? qr(CQ, [0, 0, -1]) : pole, o = nrm(crs(u, p)); ax = hypot(...ax) > .02 ? add(nrm(ax).map(x => x / 2), o, .5) : o; } const hu = aln(u0, X, u, ax), fo = aln(f0, X, f, ax); E = add(H, qr(hu, BN.S)); const t = th || qr(fo, BN.TH), k = a.fd ? m(a.fd) : f, kk = add(k, t, -dot(k, t));
    hq = a.fd ? aln(BN.FD, BN.TH, k, t) : aln(BN.TH, BN.FD, t, dot(kk, kk) < .02 ? X : kk); const r = qm(qc(fo), hq); let tw = 2 * Math.atan2(dot(r, BN.tx), r[3]) / D; tw = -((-tw - 80 + 900) % 360 - 100); TW = -tw; const nt = qm(fo, qx(BN.tx, tw)); let dq = qm(qc(nt), hq); if (dq[3] < 0) dq = dq.map(x => -x); const an = 2 * Math.acos(Math.min(1, dq[3])) / D, lm = wm || (a.fd ? 180 : Math.max(36, an - 13)); if (an > lm) hq = qm(nt, qx(nrm(dq.slice(0, 3)), lm)); Wh = add(add(E, qr(fo, BN.ra)), qr(nt, BN.ha)); G = add(Wh, qr(hq, BN.gr)); };
  if (a.h) { const T = m(a.h); let u = nrm(sub(T, C)), g = T, f, ov; sho(u); for (let i = 0; i < 14; i++) { [u, f, ov] = ik(g, l2 + (i ? 0 : .08)); place(u, f); const e = sub(T, G); g = i ? add(g, e, .9) : add(Wh, e); if (hypot(...e) < .0008) break; } } else place(nrm(m(a.u)), nrm(m(a.f || a.u)));
  const s1 = sub(E, H), s2 = sub(Wh, E), c = dot(s1, s2) / hypot(...s1) / hypot(...s2); return { S: m(H), E: m(E), W: m(Wh), G: m(G), err: a.h ? hypot(...sub(m(a.h), G)) : 0, deg: Math.acos(Math.max(-1, Math.min(1, c))) / D, hq, tw: TW };
}
// เลื่อนมือ a.h ไปตามทิศ d จนศอกงอเหลือ deg องศา (มือไม่เกินที่แขนถึง)
// d เป็นฟังก์ชัน s => [ลำตัว, แขน] ได้ เมื่อมืออยู่กับที่แล้วตัวเป็นฝ่ายเลื่อน (คืนค่าคู่นั้น)
export function far(b, a, d, deg = 12, o = {}) { const fn = typeof d === 'function', n = fn || nrm(d), at = fn ? d : s => [b, { ...a, h: add(a.h, n, s) }], h = o.hi ?? .5; let s = o.lo ?? -.2, best = [1e9, s], ok = 0; const tr = s => { const k = kin(...at(s), o.wm), bad = k.err > .0035, e = Math.abs(k.deg - deg) + (bad ? 999 : 0); if (e < best[0]) best = [e, s]; ok ||= !bad; return ok && (bad || k.deg < Math.max(48, deg + 30)); }; while (s < h && !tr(s)) s += .02; const s0 = s - .02; for (let i = 0; i < 40; i++) tr(s0 + i * .0025); const c = best[1]; for (let i = -4; i <= 4; i++) tr(c + i * .0005); return fn ? at(best[1]) : at(best[1])[1]; } // ใกล้แขนสุดเอนจินบางช่วงไม่ลู่เข้า จึงไล่ทีละนิดแล้วเลือกจุดที่มือถึงจริง
const tws = (b, a, deg) => { const n = nrm(a.f), t = perp(a.th, n), w = crs(n, t); let r = [999, t]; for (let q = 0; q < 72; q++) { const c = cos(q * 5 * D), s = sin(q * 5 * D), th = t.map((x, i) => x * c + w[i] * s), e = Math.abs(kin(b, { ...a, th }).tw - deg); if (e < r[0]) r = [e, th]; } return { ...a, th: r[1] }; }; // หมุนปลายแขนให้หงาย(0)-คว่ำ(180)ตามองศา
const toE = (b, e) => { let u = nrm(sub(e, b.S)); for (let i = 0; i < 4; i++) u = nrm(sub(e, kin(b, { u, f: u, th: PRO }).S)); return u; }; // ทิศต้นแขนที่ศอกตกจุด e
const sink = pr => .034 + .0006 * Math.max(-20, Math.min(18, pr)) - Math.max(0, pr - 42) * .0005; // ก้นจมเบาะตามมุมเอนลำตัว ให้ผิวก้นแตะเบาะพอดี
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
  b.sp = [0, 0, 0]; b.inc = inc; b.h = h; b.props = [{ t: 'bench', h, inc, w: .21, ...(inc > 0 ? {} : { seat: .2, back: .86 }) }];
  b.l = { h: [.25, 0, .42], to: 15 };
  if (inc < 0) { b.l = { t: [.12, .12, 1], s: [0, -.9, .42], fp: -5 }; const t = nrm(b.l.t), s = nrm(b.l.s), at = (q, d) => [0, b.p[1] + t[1] * .405 + s[1] * q - s[2] * d, b.p[2] + t[2] * .405 + s[2] * q + s[1] * d], R1 = at(.055, .125), R2 = at(.29, -.085); b.props.push({ t: 'roll', p: R1, w: .5, rad: .055 }, { t: 'roll', p: R2, w: .5, rad: .045 }, { t: 'beam', a: [0, 0, R1[2]], b: R1, sq: 1, w: .05 }, { t: 'beam', a: [0, .06, .2], b: [0, .06, R1[2]], sq: 1, w: .05 }, { t: 'beam', a: [-.22, .03, R1[2]], b: [.22, .03, R1[2]], sq: 1, w: .05 }, { t: 'beam', a: R1, b: R2, w: .035 }); } // ลูกกลิ้งแตะหลังเข่าและหน้าแข้ง
  if (inc > 0) b.l.h = [.22, 0, .47];
  return b;
}
function floorLie() { const b = body([0, .115, .1], -90); b.sp = [0, 0, 0]; b.props = [{ t: 'mat', p: [0, .004, -.1] }]; b.l = { h: [.16, .0125, .52], to: 8 }; b.h = 0; b.floor = 1; b.inc = 0; return b; }
const base = b => ({ p: b.p, pr: b.pr, sp: b.sp || [0, 0, 0], ...(b.l ? { l: b.l } : {}) });
const LV = b => v(b.floor ? 50 : 52, b.floor ? .4 : b.inc > 20 ? .75 : .6, b.floor ? 3.2 : 3.6, -.15, b.floor ? 18 : 12);

// ---- ดัน (นอน/เอียง/พื้น) ----
function press({ inc = 0, floor, tool = 'db', w = tool === 'db' || tool === 'cable' ? .36 : .32, wt, th = PRO, tuck = .5, al = -.12, fr, topz = .06, props = [], one, smith, el, sh = -8, view, k3 }) {
  const b = floor ? floorLie() : lie(inc), bar = tool !== 'db' && tool !== 'cable', T = th === 'neu' ? b.dir(0, 1, 0) : th; wt = wt ?? (bar ? w : Math.min(w, .22));
  let lo = b.sho(w, al, fr ?? (bar ? (inc > 10 ? .165 : .18) : .14)); if (floor) lo[1] = Math.max(lo[1], .372);
  const S = b.S, tz = smith ? lo[2] : S[2] + topz + .02;
  const E = el || b.dir(1, -tuck, -.6), hand = h => ({ h, th: T, el: E, sh: [-3, sh] }), hi = far(b, hand([wt, S[1] + .35, tz]), UP).h;
  const K = (h, side) => one ? { aR: hand(h), aL: { h: [.17, b.h - .04, b.p[2] + .02], th: UP, el: [1, .3, -.4] } } : { a: hand(h) };
  const pr = [...b.props, ...(smith ? [{ t: 'smith', z: lo[2] }] : TOOL[one ? 'dbR' : tool] || []), ...props];
  if (bar && !smith && !floor) pr.push({ t: 'rack', z: S[2] - .24, hook: S[1] + .44, h: Math.max(1.2, S[1] + .7) });
  if (tool === 'cable') pr.push(...duo(1.0, .22, S[2] + .02, 1.5).slice(0, 3));
  return (tool === 'cable' ? con : ecc)(view || (one ? { ...LV(b), yaw: -50 } : LV(b)), pr, tool === 'cable' ? [{ ...base(b), ...K(lo) }, K(hi)] : [{ ...base(b), ...K(hi) }, K(lo)], one ? { side: 'R' } : {});
}
// งอศอกด้วยความเร็วสม่ำเสมอ: แทรกคีย์กลางให้มุมศอก (ไม่ใช่ระยะมือ) เปลี่ยนเป็นเส้นตรง
function evenElbow(r, b, n = 5) { const [k0, k1] = r.k, h0 = k0.a.h, h1 = k1.a.h, S = b.S, M = .615, D3 = h => hypot(h[0] - .165, h[1] - S[1], h[2] - S[2]), ph = h => 2 * Math.acos(Math.min(.9999, D3(h) / M)), p0 = ph(h0), p1 = ph(h1), mid = []; for (let i = 1; i < n - 1; i++) { const t = i / (n - 1), d = M * Math.cos((p0 + (p1 - p0) * t) / 2), x = h0[0] + (h1[0] - h0[0]) * t, z = h0[2] + (h1[2] - h0[2]) * t; mid.push({ a: { ...k1.a, h: [x, S[1] + sqrt(Math.max(.001, d * d - (x - .165) ** 2 - (z - S[2]) ** 2)), z] } }); } return { ...r, k: [k0, ...mid, k1] }; }
const jm = o => evenElbow(press({ topz: -.03, ...o }), lie(0));
// ---- ฟลาย ----
function fly({ inc = 0, floor, cable, bend = .42, low = -.05 }) {
  const b = floor ? floorLie() : lie(inc), T = b.dir(0, 1, 0), open = arm(b.dir(1, -.18, floor ? .0 : low), b.dir(.9, -.15, floor ? .3 : bend), T, { sh: [-3, -8] }), shut = arm([.16, 1, .02], [-.34, .95, .02], T, { sh: [-3, 0] });
  const pr = [...b.props, ...(cable ? duo(1.05, .2, b.S[2], 1.5).slice(0, 3) : TOOL.db)], k0 = base(b);
  return cable ? con(LV(b), pr, [{ ...k0, a: open }, { a: shut }]) : ecc(LV(b), pr, [{ ...k0, a: shut }, { a: open }]);
}
// ---- เครื่องนั่งดัน: คานหมุนคำนวณให้ความยาวคงที่ ----
function machine(h, inc = 82, o = {}) { const b = body([0, h + .1 - sink(inc - 88), .085 - (82 - inc) * .0005], inc - 90 + 2); b.sp = [0, 0, 0]; b.l = { h: [.17, 0, .45], to: 10 }; b.h = h; b.props = [{ t: 'bench', h, inc, back: o.back || .8, seat: .32 }]; if (o.stack !== 0) b.props.push({ t: 'stack', p: [0, 0, -.72], h: 1.6, lift: o.lift ?? .3 }); return b; }
function levers(a, c, { up = 1, len = .75, x, m = 1, post = -.55, back, fwd, s = 'R', o = [0, 0, 0] } = {}) { // a,c = จุดมือเริ่ม/จบ [out,y,z]
  const dy = c[1] - a[1], dz = c[2] - a[2], L = hypot(dy, dz) || 1; let n = [dz / L, -dy / L]; if (fwd ? n[1] < 0 : back ? n[1] > 0 : (n[0] < 0) === (up > 0)) n = n.map(q => -q); const r = sqrt(Math.max(.02, len * len - L * L / 4)), X = x ?? (a[0] + c[0]) / 2 + .1, sx = s === 'R' ? -1 : 1;
  const pv = [sx * X, (a[1] + c[1]) / 2 + n[0] * r, (a[2] + c[2]) / 2 + n[1] * r], P = [{ t: 'lever', piv: pv, to: 'hand' + s, o, m }];
  P.push({ t: 'beam', a: pv, b: [sx * .3, pv[1], post], sq: 1, w: .05, m }, { t: 'beam', a: [sx * .3, 0, post], b: [sx * .3, Math.max(pv[1], .4), post], sq: 1, w: .06, m }, { t: 'beam', a: [-.3, Math.max(pv[1], .4), post], b: [.3, Math.max(pv[1], .4), post], sq: 1, w: .06 }, { t: 'beam', a: [-.3, .03, post], b: [.3, .03, post], sq: 1, w: .06 }, { t: 'beam', a: [0, .03, post], b: [0, .03, .3], sq: 1, w: .06 }); return P;
}
const PLATES = [{ t: 'disc', on: 'x:dr', rad: .19, th: .05 }, { t: 'disc', on: 'x:dl', rad: .19, th: .05 }], onLever = (pv, h, q = .38) => { const p = [Math.abs(pv[0]) + (h[0] + .072 - Math.abs(pv[0])) * q + .06, pv[1] + (h[1] - pv[1]) * q, pv[2] + (h[2] - pv[2]) * q]; return { dr: [-p[0], p[1], p[2], 0, 0, 0], dl: [...p, 0, 0, 0] }; }; // แผ่นน้ำหนักติดบนคาน เคลื่อนตามมือ
function mpress({ h = .42, inc = 82, w = .32, w2, al = -.14, al2 = -.1, fr = .15, fr2 = .55, neu, tuck = .5, view = v(38, .8, 3.4), up = -1, plate }) {
  const b = machine(h, inc, plate ? { stack: 0 } : {}), S = b.S, a = b.sho(w, al, fr), W2 = w2 ?? w - .05, th = neu ? b.dir(0, 1, 0) : PRO, el = b.dir(1, -tuck, -.7), e = far(b, { h: b.sho(W2, al2, .4), th, el, sh: [-3, -4] }, b.dir(0, 0, 1)).h;
  const L = levers(a, e, { up, o: neu ? [0, -.07, 0] : [-.072, 0, 0] }), X = plate ? [a, e].map(h => ({ x: onLever(L[0].piv, h) })) : [{}, {}];
  return con(view, [...b.props, ...L, { t: 'grip' }, ...(plate ? PLATES : [])], [{ ...base(b), a: { h: a, th, el, sh: [-3, -4] }, ...X[0] }, { a: { h: e }, ...X[1] }]);
}
function mfly({ pads }) { // เพ็คเด็ค / ฟลายเครื่อง
  const b = machine(.42, 84), T = UP, top = 1.95, piv = [-.2, top, b.S[2]], pr = [...b.props, { t: 'beam', a: [-.2, top, -.72], b: [-.2, top, .1], sq: 1, m: 1 }, { t: 'beam', a: [-.3, top, -.72], b: [.3, top, -.72], sq: 1 }, { t: 'beam', a: [-.3, 0, -.72], b: [-.3, top, -.72], sq: 1, m: 1 }];
  if (pads) { // แขนตั้งฉาก ฝ่ามือกับปลายแขนด้านในแนบเบาะตลอดช่วง (มุมปลายแขนคงที่ ไม่บิด)
    pr.push({ t: 'pad', s: [.05, .34, .16], on: 'x:r' }, { t: 'pad', s: [.05, .34, .16], on: 'x:l' }, { t: 'lever', piv, to: 'x:r', o: [0, .14, 0], w: .045 }, { t: 'lever', piv: [.2, top, piv[2]], to: 'x:l', o: [0, .14, 0], w: .045 });
    const F = a => { const c = cos(a * D), s = sin(a * D), u = nrm([c, -.12, s]), K = [.155 + u[0] * .285, b.S[1] + u[1] * .285, b.S[2] + u[2] * .285], X = K[0] - s * .091, Y = K[1] + .155, Z = K[2] + c * .091; return { a: arm(u, [s * .09, 1, -c * .09], [-c, 0, -s], { g: .7, sh: [0, -8 + 10 * s] }), x: { r: [-X, Y, Z, 0, a - 90, 0], l: [X, Y, Z, 0, 90 - a, 0] } }; };
    return con(v(30, .95, 3.4), pr, [0, 21, 42, 63, 84].map((a, i) => ({ ...(i ? {} : base(b)), ...F(a) }))); }
  pr.push({ t: 'lever', piv, to: 'handR', o: [0, .06, 0], w: .045, m: 1 }, { t: 'grip' });
  return con(v(30, .95, 3.4), pr, [{ ...base(b), a: arm([1, -.2, -.02], [.95, -.12, .35], T, { sh: [-2, -8] }) }, { a: arm([.18, -.2, 1], [-.36, -.02, .95], T) }]);
}
// ---- เคเบิลยืน: ฟลาย/ดัน ----
function cfly({ pr = 10, y, z = -.3, o, c, th = UP, one, prs, x = 1.05 }) {
  const b = body(PS, pr), k0 = { p: PS, pr, nk: -pr * .5, ...SPLIT }, open = prs ? { h: b.sho(.3, -.1, .1), th: PRO, el: [1, -.45, -.8] } : arm(...o.map(q => b.dir(...q)), th), shut = prs ? far(b, { h: b.sho(.2, -.06, .4), th: [-1, .1, -.3], el: [1, -.45, -.2] }, b.dir(0, .05, 1)) : arm(...c.map(q => b.dir(...q)), th);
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
const sit = (pr = 0, h = .42, o = {}) => { const b = body([0, h + .1 - sink(pr), 0], pr); b.h = h; b.l = { h: [o.w || .13, 0, o.fz || .43], to: 8 }; b.props = o.seat === 0 ? [] : [{ t: 'bench', h, p: [0, 0, -.2] }]; b.nk = pr > 25 ? -pr * .4 : 0; return b; };
const sitBack = (inc = 82, h = .42, back) => { const b = machine(h, inc, { stack: 0 }); if (back) b.props[0].back = back; return b; }; // back = พนักเตี้ย
const SH = { t: [0, -1, 0], s: [0, -.03, -1], fp: -56 };
const halfKneel = (pr = 4) => { const b = body([0, .455, -.02], pr); b.l = null; b.lr = { lR: { t: [0, -1, -.06], s: [0, -.03, -1], fp: -56 }, lL: { h: [.1, .0125, .4], to: 4 } }; b.props = [{ t: 'mat' }]; return b; };
const kneel = (pr = 2) => { const b = body([0, .455, 0], pr); b.l = { ...SH, t: [.12, -1, 0] }; b.props = [{ t: 'mat', p: [0, .004, -.2] }]; return b; };
const longSit = () => { const b = body([0, .077, 0], 0); b.l = { t: [.35, -.025, 1], s: [.35, -.07, 1], fp: 0 }; b.props = [{ t: 'mat', p: [0, .004, .3] }]; return b; };
function prone(inc = 35, al = .1, h = .43) { // คว่ำอกพิงเบาะเอียง
  const c = cos(inc * D), s = sin(inc * D), d = .112, b = body([0, h + c * d + s * al, -s * d + c * al], 90 - inc); b.sp = [0, 0, 0]; b.inc = inc; b.nk = -10; b.props = [{ t: 'bench', h, inc, seat: 0, r: [0, 180, 0] }];
  const fy = .125, r = .7; b.l = { b: [.15, 0, b.p[2] - sqrt(Math.max(.02, r * r - (b.p[1] - fy) ** 2)) - .03], fp: -42, to: 5 }; return b;
}
function side(inc = 0) { // นอนตะแคงซ้าย มือขวาอยู่บน หัวไป +x
  const h = .43, b = { p: [0, h + .149, 0], pr: 0, pl: -83.5 }; b.props = [{ t: 'bench', h, r: [0, -90, 0], p: [.0, 0, 0], inc, ...(inc ? { seat: 0 } : {}) }, ...(inc ? [] : [{ t: 'pad', s: [.2, .1, .22], p: [.7, h + .05, .02] }])];
  b.lr = { lR: { t: [.62, -.17, .8], s: [.7, -.12, -.75], fp: -20 }, lL: { t: [-.62, -.1, .8], s: [-.7, -.02, -.75], fp: -20 } }; b.S = [-.518, h + .165 + .155, -.034]; b.nk = 5;
  if (inc) { const a = inc * D; b.pl = inc - 84; b.p = [.005, h + .17 * cos(a) + .075, 0]; b.lr = { lR: { h: [.5, 0, .1], to: 0, kn: [.2, .1, 1] }, lL: { h: [-.5, 0, -.06], to: 0, kn: [-.2, .1, 1] } }; }
  return b;
}
const B0 = b => ({ p: b.p, pr: b.pr, ...(b.pl ? { pl: b.pl } : {}), sp: b.sp || [0, 0, 0], nk: b.nk || 0, ...(b.l ? { l: b.l } : {}), ...(b.lr || {}) });
const sh0 = k => { for (const g of ['a', 'aR', 'aL']) if (k[0][g] && !k[0][g].sh && k.some(f => f[g]?.sh)) k[0][g] = { ...k[0][g], sh: [0, 0] }; return k; }; // เฟรมแรกต้องมีค่าสะบัก ไม่อย่างนั้นเอนจินจะไม่แทรกค่าให้เฟรมถัดไป
const mk = (b, vw, props, arms, o = {}) => ({ first: 'con', view: vw, props: [...b.props, ...props], k: sh0(arms.map((a, i) => ({ ...(i ? {} : B0(b)), ...a }))), ...o });
const two = (...as) => as.map(a => ({ a })), one = (b, ...as) => as.map((a, i) => i ? { aR: a } : { aR: a, aL: b.rest || hipHand(b) });
const RT = { side: 'R' };
const thighHand = { h: [.14, .64, .28], fd: [0, -.15, 1], th: [-1, 0, 0], g: .25, el: [1, 0, -.4] };

// ---- เหยียดศอก (pushdown / overhead / skull crusher / kickback) ----
const elbow = (b, vw, props, { u, u2 = u, d0, d1, kind, lat, lat2 = lat, single, sh, ecc: E, kind2 = kind }) => { const a = hinge(u, d0, kind, lat, sh ? { sh } : {}), c = hinge(u2, d1, kind2, lat2); const r = mk(b, vw, props, single ? one(b, a, c) : two(a, c), single ? RT : {}); if (E) r.first = 'ecc'; return r; };
const VT = v(118, 1, 3.6), VTR = v(-118, 1, 3.6);
const pushdown = (att, o = {}) => { const b = stand(11, { dip: .01 }); return elbow(b, v(75, 1.05, 3.7, .15), front(2.0, .5, att), { u: [.1, -1, .06], d0: 105, d1: 3, ...o }); };
const overhead = (b, vw, props, o = {}) => elbow(b, vw, props, { u: [.04, 1, .12], d0: 125, d1: 6, kind: 'neu', lat: -.2, ...o });
const skull = (b, props, o = {}) => elbow(b, o.vw || v(65, b.floor ? .4 : .65, 3.3, -.3, 10), props, { u: [0, 1, -.12], d0: 3, d1: 120, kind: 'pro', lat: -.05, ecc: 1, ...o });
const kick = (b, vw, props, o = {}) => elbow(b, vw, props, { u: b.dir(.3, -1, -.1), u2: b.dir(.28, -1, -.22), d0: 92, d1: 3, kind: 'neu', lat: .26, lat2: .2, ...o });

// ดัมเบลลูกเดียวสองมือ: ฝ่ามือหงายรองใต้หัวบน นิ้วโป้งกับนิ้วชี้โอบด้ามเป็นรูปข้าวหลามตัด (pts = จุดใต้หัวบน [y, z])
const CUP = { t: 'dbv', o: [0, -.09, 0] }, cup = ([y, z], el) => ({ h: [.052, y, z], fd: [.17, 0, -.98], th: [-.98, 0, -.17], g: .16, el, sh: [0, 0] });
const cupArc = (b, a0, a1, d0, d1, n = 5, w = .5) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = (a0 + (a1 - a0) * t) * D, d = d0 + (d1 - d0) * t, el = [w, cos(a - 1.2), -sin(a - 1.2)]; let r = .58 - d * .0021, q = a + d * D / 2, A; for (let j = 0; j < 40; j++) { A = cup([b.S[1] + r * cos(q), b.S[2] - r * sin(q)], el); const k = kin(b, A, 95); r += Math.max(-.02, Math.min(.02, (k.deg - d) * .0012)); if (r > .7) r = .7; q -= (Math.atan2(k.S[2] - k.E[2], k.E[1] - k.S[1]) - a) * .6; } return A; }); // a = มุมต้นแขนจากแนวตั้งไปทางหลัง, d = งอศอก
// ---- เคิร์ล ----
const CF = { u: [.08, -1, .13], u2: [.08, -1, .17] }, thin = b => (b.props[0] = { ...b.props[0], w: .2 }, b); // CF = บาร์พ้นหน้าต้นขา, thin = พนักแคบ แขนห้อยข้างได้
const VC = v(38, .95, 3.6), VCR = v(-38, .95, 3.6);
const curl = (b, props, { u = [.08, -1, .0], u2 = mv(u, [0, 0, .16]), d0 = 8, d1 = 132, kind = 'sup', kind2 = kind, lat = d0 < 20 ? u[0] : .05, lat2 = .05, single, vw, sh, g } = {}) => mk(b, vw || (single ? VCR : VC), props, (single ? q => one(b, ...q) : q => two(...q))([hinge(u, d0, kind, lat, { ...(sh ? { sh } : {}), ...(g !== undefined ? { g } : {}) }), hinge(u2, d1, kind2, lat2)]), single ? RT : {});
const EZC = [{ t: 'ez', lvl: 0, o: [0, -.0115, 0] }], EZW = [{ t: 'ez', lvl: 0, r: [180, 0, 0], o: [0, .0175, 0] }]; // บาร์ EZ หมุนตามฝ่ามือ: จับแคบ (มือห่าง .14) / จับปกติ (.23)
const flat = r => { r.k.forEach(k => k.a.th = k.a.th[0] > 0 ? SUP : PRO); return r; }; // มือขนานบาร์ตรงพอดี
const low = (att, z = .5, y = .15) => front(y, z, att);
const drag = props => mk(stand(0), v(60, .95, 3.4), props, two(far(stand(0), { h: [.19, .95, .125], th: SUP, el: [.2, -.2, -1], sh: [0, 0] }, [0, -1, 0], 15), { h: [.19, 1.1, .16], el: [.15, -.3, -1], sh: [2, -5] }));
function preacher(props, { kind = 'sup', single, d0 = 5, d1 = 122, lat = .0, mach, high, kind2 = kind } = {}) {
  const b = body([0, .558 - sink(high ? 0 : 8), 0], high ? 0 : 8); b.l = { h: [.2, 0, .4], to: 12 }; const S = b.S, u = high ? [0, -.1, 1] : [.0, -.68, .73], q = [S[1] + u[1] * .325, S[2] + .05 + u[2] * .325], a = Math.atan2(-u[1], u[2]) / D;
  b.props = [{ t: 'pad', s: [.34, .08, .34], p: [0, .42, -.02] }, { t: 'beam', a: [0, 0, -.02], b: [0, .4, -.02], sq: 1 }, { t: 'pad', s: [.56, .06, .22], p: [0, q[0] - .085 * cos(a * D), q[1] - .085 * sin(a * D)], r: [a, 0, 0] }, { t: 'beam', a: [0, 0, .34], b: [0, q[0] - .12, q[1] - .05], sq: 1 }, { t: 'beam', a: [0, .03, -.3], b: [0, .03, .68], sq: 1 }, { t: 'beam', a: [-.25, .03, .68], b: [.25, .03, .68], sq: 1 }];
  const E = [.155, S[1] + u[1] * .285, S[2] + .03 + u[2] * .285]; if (mach) props = [{ t: 'lever', piv: [-.3, E[1], E[2]], to: 'handR', o: [-.06, 0, 0], w: .035, m: 1 }, { t: 'beam', a: [-.3, E[1], E[2]], b: [-.3, 0, E[2]], sq: 1, m: 1 }, { t: 'beam', a: [-.3, .03, E[2]], b: [.3, .03, E[2]], sq: 1 }, { t: 'stack', p: [0, 0, .85], h: 1.2, r: [0, 180, 0] }, { t: 'grip' }, ...props];
  const o = { sh: [0, 14] }, A0 = hinge(u, d0, kind, lat, o), A1 = hinge(u, d1, kind2, lat); const k = single === 'iso' ? [{ aR: A0, aL: A1 }, { aR: A1 }] : single ? [{ aR: A0, aL: { h: [.2, q[0] - .02, q[1] + .02], fd: [0, u[1], u[2]], th: [-1, 0, 0], g: .1, el: [1, 0, 0] } }, { aR: A1 }] : two(A0, A1);
  return mk(b, single ? v(-50, .85, 3.3, .1) : v(50, .85, 3.3, .1), props, k, single ? RT : {});
}
// ปลายแขนวางบนต้นขา: กระดกข้อมือ
function forearm(props, { kind = 'sup', w0 = kind === 'pro' ? -45 : 40, w1 = kind === 'pro' ? 40 : -38, g0, th0, th1, single, fx = -.04 } = {}) {
  const b = sit(46, .42, { w: .15, fz: .44 }); b.sp = [12, 0, 0]; const f = [fx, -.1, 1], u = toE(b, [.135, .533, .275]), t = kind === 'pro' ? PRO : SUP, A0 = { u, f, th: perp(th0 || t, f), wx: w0, ...(g0 !== undefined ? { g: g0 } : {}) }, A1 = { th: perp(th1 || t, f), wx: w1, ...(g0 !== undefined ? { g: 1 } : {}) };
  return mk(b, single ? v(-50, .7, 2.7, .25) : v(50, .7, 2.7, .25), props, single ? [{ aR: A0, aL: { u: toE(b, [.21, .545, .235]), f: [.3, -.12, 1], th: PRO, g: .2 } }, { aR: A1 }] : two(A0, A1), single ? RT : {});
}
const wrist = (props, w0, w1, { b = stand(0), u = [.08, -1, .0], th, single, vw } = {}) => mk(b, vw || v(single ? -60 : 60, .85, 3), props, (single ? q => one(b, ...q) : q => two(...q))([{ u, f: u, ...w0 }, w1]), single ? RT : {});
const hold = (b, vw, props, a, o = {}) => ({ ...mk(b, vw, props, [a, { ...(a.aR ? { aR: { sh: [1.5, -2] } } : { a: { sh: [1.5, -2] } }) }], o), mode: 'hold' });

// ---- ดันเหนือศีรษะ ----
function ohp(b, vw, props, { w = .3, wt = w, th = PRO, th2 = th, y0 = .03, z0 = .12, z1 = 0, el = [.6, -1, .15], single, dip, wm } = {}) {
  const S = b.S, lo = { h: [w, S[1] + y0, S[2] + z0], th, el, sh: [0, 0] }, hi = far(b, { h: [wt, S[1] + .4, S[2] + z1], th: th2, el: th2 === BK ? [.3, -.4, 1] : [.6, -.8, .15], sh: [4, 0] }, UP), dy = hi.h[1] - S[1];
  const wr = single ? q => one(b, ...q) : q => two(...q); if (!dip) return mk(b, vw, props, wr(wm === 0 ? [lo, hi] : [lo, { h: [wm ?? (w === wt ? w : th === BK ? w + .05 : .4), S[1] + y0 + (dy - y0) * .5, S[2] + (z0 + z1) * .5 + (w === wt ? 0 : .02)], el: th === BK ? [.6, -.5, .8] : w === wt ? [.5, -.6, 1] : [1, -.3, .2], sh: [2, 0] }, hi]), single ? RT : {}); // กลางทาง: ข้อศอกอยู่ใต้มือ
  const d = [0, -.1, -.02], l = b.l, up = { b: [.1, 0, .09], fp: -14 }; const lo2 = { ...lo, h: mv(lo.h, d) }, mid = { h: [(w + wt) / 2, S[1] + .2, S[2] + z0 * .8], sh: [2, 0] };
  const r = mk(b, vw, props, two(lo, lo2, mid, hi)); r.k[1].p = mv(b.p, d); r.k[2].p = mv(b.p, [0, .008, 0]); r.k[3].p = b.p; return r;
}
const smithZ = z => [{ t: 'smith', z }];
// ---- ยกแขน ----
const arcs = (b, vw, props, a, c, o = {}) => mk(b, vw, props, o.single ? one(b, a, c) : two(a, c), o.single ? RT : {});
const post = (z, tz = z) => [{ t: 'cyl', p: [.45, 1.12, z], ax: 'y', w: .26, rad: .015 }, ...[1.0, 1.24].map(y => ({ t: 'beam', a: [.45, y, z], b: [.56, y, tz], w: .024, c: 'steel' }))]; // ราวจับข้างเสาสำหรับมือที่พัก
const VS = v(25, 1, 3.7), VSR = v(-25, 1, 3.7), VB = v(150, 1, 3.7), VBR = v(-150, 1, 3.7);
const LAT0 = arm([.16, -1, .02], [.1, -1, .16], NEU), LAT1 = arm([1, -.06, .38], [1, -.08, .54], [0, 0, 1]);
const FR0 = arm([.1, -1, .2], [.06, -1, .3], PRO), FR1 = arm([.08, -.02, 1], [-.02, .06, 1], PRO), FD0 = arm([.12, -1, .22], [.14, -1, .34], [-1, 0, .3]), FD1 = arm([.1, -.02, 1], [.1, .06, 1], PRO);
const REV = (b, th = b.dir(0, 1, 0)) => [arm([.08, -1, .05], [-.08, -1, .05], [0, 0, 1]), arm(b.dir(1, .0, -.05), b.dir(1, 0, .2), th, { sh: [0, -14] })]; // ฟลายหลัง
const shrug = (b, vw, props, u, f, th, o = {}) => mk(b, vw, props, two({ u, f, th: Math.abs(th[0]) === 1 ? th : perp(th, f), sh: [-2, 0] }, { sh: [22, o.ret || -2] }));
// ---- ดึงแถวศอกกาง ----
const wideRow = (b, vw, props, { w = .38, x0 = w, h1 } = {}) => mk(b, vw, props, two(far(b, { h: [x0, b.S[1] - .4, b.S[2] + .02], th: PRO, el: b.dir(1, .1, -.3), sh: [0, 0] }, [0, -1, 0]), { h: h1 || [w, b.S[1] - .27, b.S[2] - .02], el: b.dir(1, 0, -.8), sh: [0, -14] }));
// ---- พุชอัพ: หมุนรอบปลายเท้า ----
const LG = .756, LP = .757; // สะโพกถึงข้อเท้าเกือบตึง
function plank({ w = .27, hand = .014, foot = 0, dn = .155, dz = .05, knees, el = [1, .3, -.8], props = [], fd = [0, -.05, 1], g = .08, th = PRO, vw, fp = -72, along = -.2 }) {
  const ph = -fp * D, ay = foot + .0667 * cos(ph) + .0995 * sin(ph), az = .0667 * sin(ph) - .0995 * cos(ph);
  const at = (Sy) => { if (knees) { const L = .405 + .5, t = asin((Sy - .06) / L), pr = 90 - t / D, p = [0, .055 + .405 * sin(t), .405 * cos(t)]; return body(p, pr); } const an = [ay, az], L = LP + .52, t = asin((Sy - an[0] + .03) / L); return body([0, an[0] + LP * sin(t), an[1] + LP * cos(t)], 90 - t / D); }, AR = z => ({ h: [w, hand, z], th, el, g, ...(g < .5 ? { fd } : {}), sh: [0, 6] });
  let a, c, m, hz; if (hand < .6) { const T = s => { const b = at(hand + .5 + s); return [b, AR(b.S[2] + dz)]; }; a = far(0, 0, T)[0]; c = at(hand + dn); m = at((a.S[1] + c.S[1]) / 2); hz = a.S[2] + dz; } else { // จับบาร์สูง: แขนตั้งฉากลำตัว หามุมด้วยการแบ่งครึ่ง
    const T = t => body([0, ay + LP * sin(t), az + LP * cos(t)], 90 - t / D), root = f => { let l = .1, h = 1.45; for (let i = 0; i < 40; i++) { const m = (l + h) / 2; f(T(m)) < 0 ? l = m : h = m; } return T(l); };
    const Up = s => root(b => b.sho(0, along, .5 + s)[1] - hand); let u0 = 0; a = far(0, 0, s => { const b = Up(s); u0 = s; return [b, AR(b.sho(0, along, .5 + s)[2])]; })[0]; hz = a.sho(0, along, (hand - a.S[1] - along * a.dir(0, 1, 0)[1]) / a.dir(0, 0, 1)[1])[2]; c = root(b => { const f = b.dir(0, 0, 1); return (hand - b.S[1]) * f[1] + (hz - b.S[2]) * f[2] - dn; }); m = T((180 - a.pr - c.pr) / 2 * D); }
  const H = { h: [w, hand, hz], th, el, g, ...(g < .5 ? { fd } : {}) }, l = knees ? { t: a.dir(.1, -1, 0), s: [0, .25, -1], fp: -50 } : { b: [.08, foot, 0], fp, kn: [0, -1, 0], to: 0 };
  const mv0 = q => knees ? q.p : q.p; const D0 = { p: mv0(a), pr: a.pr, nk: -12, l, a: { ...H, sh: [0, 6] } }, D1 = { p: mv0(c), pr: c.pr, ...(knees ? { l: { t: c.dir(.1, -1, 0) } } : {}), a: { sh: [0, -8] } };
  return ecc(vw || v(62, .35 + hand * .5, 3.6, .72, 10), typeof props === 'function' ? props(hz, a, c) : props, [D0, { p: m.p, pr: m.pr, ...(knees ? { l: { t: m.dir(.1, -1, 0) } } : {}), a: { sh: [0, -1] } }, D1]);
}
// ---- ดิป ----
function dip({ lean = 8, lean1 = lean, assist, w = .25, legs, dy = .3 }) {
  const Y = 1.2, AT = { h: [w, Y, 0], th: NEU, el: [lean > 20 ? .6 : .15, 0, -1], sh: [-6, 0] }, a = far(0, 0, s => [fromS(Y + .5 + s, .03 + lean1 * .002, lean1), AT])[0], c = fromS(Y + dy, .1 + lean * .003, lean), l = assist ? { t: [.1, -1, 0], s: [0, -.03, -1], fp: -56 } : legs || { t: [.06, -1, .02], s: [0, -.45, -1], fp: -40 }, P = [{ t: 'dipbars', h: Y - .002, w, z: 0 }], X = {};
  if (assist) { P.push({ t: 'pad', s: [.44, .07, .34], on: 'x:k' }, { t: 'lever', piv: [0, .5, .95], to: 'x:k', w: .05 }, { t: 'tower', p: [0, 0, .95], h: 1.9 }, { t: 'stack', p: [0, 0, 1.12], r: [0, 180, 0], h: 1.75, lift: .3 }); }
  const K = b => assist ? { x: { k: [0, b.p[1] - .405 - .072, b.p[2] - .16, 0, 0, 0] } } : {};
  const r = ecc(assist ? v(130, 1, 4.1) : v(62, 1.15, 4), P, [{ p: a.p, pr: lean1, l, a: AT, ...K(a) }, { p: c.p, pr: lean, nk: 0, ...K(c) }]); return r;
}
// ---- ดึงลง ----
function pulldown({ th1, w = .4, w1 = w, th = PRO, att = { t: 'straight', len: 1.1, bend: 1 }, b, el0 = [1, -.6, -.2], el1 = [.5, -1, -.3], single, z1 = .2, y1 = .1, lean = -6, lean1 = -12, props, vw, h0, z0 = .2 }) {
  b = b || (() => { const q = body([0, .565 - sink(lean), 0], lean); q.l = { h: [.15, 0, .36], to: 8 }; q.props = [{ t: 'pad', s: [.36, .07, .36], p: [0, .43, 0] }, { t: 'beam', a: [0, 0, 0], b: [0, .4, 0], sq: 1 }, { t: 'beam', a: [0, .03, -.3], b: [0, .03, .7], sq: 1 }, { t: 'roll', p: [0, .575, .25], w: .5, rad: .055 }, { t: 'beam', a: [0, .57, .25], b: [0, .55, .7], sq: 1, w: .05 }]; q.rest = thighHand; return q; })();
  const S = b.S, e = body(b.p, lean1), c = [w1, e.S[1] + y1, e.S[2] + z1];
  props = props || [tower([0, 0, .7], 2.3), { t: 'beam', a: [0, 2.28, .7], b: [0, 2.28, .2], sq: 1 }, cab([0, 2.22, .24], 'hands', att.t === 'vhandle' ? { o: att.o } : {}), { t: 'stack', p: [0, 0, .95], r: [0, 180, 0], h: 1.7, lift: .4 }, att];
  const A0 = far(b, { h: h0 || [w, S[1] + .35, z0], th, el: el0, sh: [9, 2] }, h0 ? sub(h0, [h0[0], S[1], S[2]]) : UP, 14), A1 = { h: c, el: el1, sh: [-5, -8], ...(th1 ? { th: th1 } : {}) }; const r1 = mk(b, vw || v(148, 1.15, 4.2, .1), props, single ? one(b, A0, A1) : two(A0, A1), single ? RT : {}); r1.k[1].pr = lean1; return r1;
}
function assistedPull({ w, th, el1 }) { const Y = 2.12, AT = { h: [w, Y, 0], th, el: th === PRO ? [1, -.5, .1] : th === SUP ? [.2, -.3, 1] : [.5, -.4, .8], sh: [8, 0] }, a = far(0, 0, s => [fromS(Y - .45 - s, -.02, 2), AT], 14)[0], c = fromS(Y - .07 - (th === PRO ? .05 : 0), -.17, -14), l = { t: [.1, -1, 0], s: [0, -.03, -1], fp: -56 }, x = b => ({ k: [0, b.p[1] - .477, b.p[2] - .14, 0, 0, 0] });
  return { first: 'con', view: v(145, 1.25, 4.6), props: [{ t: 'pullbar', h: Y, z: 0, w: .62 }, { t: 'pad', s: [.44, .07, .34], on: 'x:k' }, { t: 'lever', piv: [0, .75, .95], to: 'x:k' }, tower([0, 0, .95], 2.1), { t: 'stack', p: [0, 0, 1.12], r: [0, 180, 0], h: 1.8, inv: 1 }, { t: 'beam', a: [-.62, .03, 0], b: [-.62, .03, .95], sq: 1, m: 1 }, { t: 'beam', a: [-.62, .03, .95], b: [.62, .03, .95], sq: 1 }, ...(th === BK ? [{ t: 'grip' }, { t: 'beam', a: [-w, Y, -.12], b: [-w, Y, .12], w: .03, c: 'steel', m: 1 }] : [])],
    k: [{ p: a.p, pr: 2, l, a: AT, x: x(a) }, { p: c.p, pr: -14, nk: 0, a: { el: el1, sh: [-4, -8] }, x: x(c) }] }; }
const straightArm = (b, vw, props, a, c, o = {}) => mk(b, vw, props, o.single ? one(b, a, c) : two(a, c), o.single ? RT : {});
const saEnd = (r, pr = 12) => { const b = stand(pr); Object.assign(r.k[1], { p: b.p, pr, nk: 0 }); return r; }; // ยืดตัวขึ้นขณะกวาดแขนลง
// ---- แลนด์ไมน์: ปลายบาร์อยู่ที่มือ ----
const arcTo = (p, h, b, a) => { const r = hypot(h[1] - p[1], h[2] - p[2]), q = Math.atan2(h[1] - p[1], p[2] - h[2]); return far(0, 0, s => [b, { ...a, h: [h[0], p[1] + r * sin(q + s), p[2] - r * cos(q + s)] }], 14, { lo: .02, hi: .8 }).slice(1)[0].h; }; // มือเลื่อนตามวงโคจรของปลายบาร์จนแขนเหยียด
function landmine(b, vw, piv, h0, h1, o) { const P = h => { const q = o.x ? [(o.two ? 0 : -h[0]), h[1], h[2]] : [0, h[1], h[2]], X = o.two ? 0 : -h[0], d = nrm([piv[0] - X, piv[1] - h[1], piv[2] - h[2]]), c = [X, h[1], h[2]], at = .2; return { e: [X - d[0] * .03, h[1] - d[1] * .03, h[2] - d[2] * .03, 0, 0, 0], d: [c[0] + d[0] * at, c[1] + d[1] * at, c[2] + d[2] * at, 0, Math.atan2(-d[2], d[0]) / D, asin(d[1]) / D] }; };
  const pr = [{ t: 'beam', a: piv, b: 'x:e', w: .046, c: 'steel' }, { t: 'disc', on: 'x:d', rad: .17 }, { t: 'box', s: [.24, .06, .24], p: [piv[0], .03, piv[2]] }, { t: 'cyl', p: piv, w: .1, rad: .04 }], H = (h, e, t) => ({ h, th: t || o.th, el: e || o.el, ...(o.fd ? { fd: o.fd, g: o.g } : {}) });
  const ks = [[h0, o.el], ...(o.hm ? [[o.hm, o.el]] : []), [h1, o.el1 || o.el]].map(([h, e], i) => ({ x: P(h), ...(o.two ? { a: H(h, e, i && o.th1) } : { aR: H(h, e, i && (h === o.hm ? [-.45, -.32, .8] : o.th1)), ...(i ? {} : { aL: hipHand(b) }) }) })); return mk(b, vw, pr, ks, o.two ? {} : RT); }

// ---- ท่าเฉพาะ ----
function benchDip(l, ft) { const AT = { h: [.22, .46, .07], fd: [.3, -.45, 1], th: [-1, 0, .3], g: .25, el: [.3, 0, -1], sh: [-5, 0] }, a = far(0, 0, s => [ft ? body([0, .4 + s, .384], -22) : body([0, .42 + s, .21], 0), AT], 10)[0], c = ft ? body([0, .315, .258], -8) : body([0, .315, .25], 2); return ecc(v(62, .55, 3.4, .2), [{ t: 'bench', r: [0, 90, 0], p: [.2, 0, -.03] }], [{ p: a.p, pr: a.pr, l, a: AT }, { p: c.p, pr: c.pr, a: { sh: [6, 0] } }]); }
function triMachine() { const b = machine(.42, 84), S = b.S, u = [0, -.5, .87], E = [.155, S[1] + u[1] * .285, S[2] + u[2] * .285], q = [S[1] + u[1] * .22, S[2] + u[2] * .22], a = 30; return elbow(b, v(58, .85, 3.5), [{ t: 'pad', s: [.5, .05, .2], p: [0, q[0] - .08 * cos(a * D), q[1] - .08 * sin(a * D)], r: [a, 0, 0] }, { t: 'lever', piv: [-.3, E[1], E[2]], to: 'handR', o: [-.075, 0, 0], w: .035, m: 1 }, { t: 'beam', a: [-.3, 0, E[2]], b: [-.3, E[1], E[2]], sq: 1, m: 1 }, { t: 'beam', a: [-.3, .03, E[2]], b: [-.3, .03, -.7], sq: 1, m: 1 }, { t: 'grip' }], { u, d0: 118, d1: 8, kind: 'pro', lat: 0 }); }
function shoulderMachine(th, w, w2, el) { const b = machine(.42, 82), S = b.S, a = [w, S[1] + .09, S[2] + .13], c = far(b, { h: [w2, S[1] + .4, S[2] + .05], th, el: [1, -.2, .2], sh: [4, 0] }, UP).h; return con(v(30, .95, 4), [...b.props, ...levers(a, c, { back: 1, len: .8, x: .42, post: -.95, o: th === BK ? [0, 0, -.075] : [-.075, 0, 0] }), { t: 'grip' }], [{ ...base(b), a: { h: a, th, el, sh: [0, 0] } }, { a: { h: c, el: [1, -.2, .2], sh: [4, 0] } }]); }
function latMachine() {
  const b = machine(.42, 84), S = b.S, u0 = [.18, -1, .06], u1 = [1, -.05, .1], P = (u, q) => { const e = nrm(u), X = .155 + e[0] * .21 + cos(q * D) * .085, Y = S[1] + e[1] * .21 + sin(q * D) * .085, Z = S[2] + e[2] * .21; return { r: [-X, Y, Z, 0, 0, -q], l: [X, Y, Z, 0, 0, q] }; }, um = [.72, -.7, .09];
  return mk({ ...b, l: b.l, nk: 0 }, v(22, .95, 3.7), [{ t: 'pad', s: [.05, .15, .13], on: 'x:r' }, { t: 'pad', s: [.05, .15, .13], on: 'x:l' }, ...['r', 'l'].map((n, i) => ({ t: 'lever', piv: [(i ? 1 : -1) * .2, S[1] + .0, S[2] - .2], to: 'x:' + n, o: [0, 0, 0], w: .04 })), { t: 'beam', a: [-.2, 0, S[2] - .2], b: [-.2, S[1], S[2] - .2], sq: 1, m: 1 }],
    [[u0, 0], [um, 45], [u1, 88]].map(([u, q]) => ({ a: arm(u, [.02, -.05, 1], [0, 1, 0]), x: P(u, q) }))); }
function reversePec() { const b = body([0, .555 - sink(4), 0], 4); b.l = { h: [.2, 0, .3], to: 14 }; b.nk = 0; const S = b.S, top = 1.95; b.props = [{ t: 'pad', s: [.38, .07, .38], p: [0, .42, 0] }, { t: 'beam', a: [0, 0, 0], b: [0, .4, 0], sq: 1 }, { t: 'pad', s: [.26, .5, .07], p: [0, .92, .21], r: [4, 0, 0] }, { t: 'beam', a: [0, .03, -.2], b: [0, .03, .75], sq: 1 }, { t: 'beam', a: [0, 0, .5], b: [0, top, .5], sq: 1 }, { t: 'beam', a: [0, .92, .25], b: [0, .92, .5], sq: 1 }, { t: 'beam', a: [0, top, .5], b: [0, top, S[2]], sq: 1 }, { t: 'beam', a: [-.16, top, S[2]], b: [.16, top, S[2]], sq: 1 }, { t: 'stack', p: [0, 0, .75], r: [0, 180, 0], h: 1.6 }];
  return mk(b, v(148, 1, 3.9), [{ t: 'lever', piv: [-.16, top, S[2]], to: 'handR', o: [0, .06, 0], w: .045, m: 1 }, { t: 'grip' }], two(arm([.02, -.06, 1], [-.12, -.02, 1], UP), arm([1, -.05, -.08], [1, -.03, .15], UP, { sh: [0, -14] }))); }
const upright = (props, vw, w, z, y = 1.1, w1 = w) => mk(stand(0), vw, props, two(far(stand(0), { h: [w, .95, z], th: PRO, el: [1, 0, -.3], sh: [0, 0] }, [0, -1, 0]), { h: [w1, y, z + .02], el: [1, .45, -.05], sh: [4, 0] }));
const rotate0 = ext => { const b = stand(0), u = [.24, -1, .02], x = ext ? .85 : -.85; return arcs(b, v(-20, 1, 3.6), [uno([x, 1.05, .2], [x * 1.1, 0, .2], 1.6), { t: 'roll', p: [-.158, 1.1, -.03], rad: .03, w: .045 }].flat(), arm(u, ext ? [-.75, .02, .65] : [.75, .02, .65], UP), arm(u, ext ? [.72, .02, .7] : [-.75, .02, .65], UP), { single: 1 }); };
const arcsS = (b, vw, props, a, c) => mk(b, vw, props, [{ aR: a, aL: b.pl === -83.5 ? { u: [.1, .07, 1], f: [.35, -1, .45], th: [-1, -.2, 0], g: .3 } : { u: [.35, .1, 1], f: [.3, -1, .1], th: [-1, -.2, 0], g: .3 } }, { aR: c }], RT); // ตะแคง: x ของแขนขวา = -x โลก
const PL = { t: [.1, -.02, -1], s: [.03, .02, -1], fp: -60 }; // คว่ำเหยียดขาบนเบาะ
function sideRaise(inc, u1, f1, th1, u0 = [1, .2, .22], f0 = [1, .1, .3]) { const b = side(inc), T = th1; if (inc) { u0 = [.75, -.5, .35]; f0 = [.75, -.6, .4]; } const w = q => q; return arcsS(b, v(inc ? 12 : 15, .7, 3.6, 0, 12, .15), TOOL.dbR, arm(w(u0), w(f0), T === PRO ? [0, .3, 1] : u0[2] > .9 ? [-1, 0, 0] : [0, .2, 1], u0[2] > .9 ? { el: [1, 0, 0] } : {}), arm(w(u1), w(f1), T === PRO ? [0, 0, 1] : u0[2] > .9 ? [-1, 0, 0] : [0, .1, 1])); }
function carry() { const S = stand(0).S, p = y => [0, y, 0], top = far(stand(0), { h: [.19, S[1] + .4, S[2] + .02], th: BK, el: [1, -.3, .3], sh: [4, 0] }, UP, 10), K = (q, sw) => ({ p: p(sw ? .79 : .8), py: 0, aR: { ...top, h: mv(top.h, [0, (sw ? .79 : .8) - .812, 0]) }, aL: { u: [.12, -1, -q * .3], f: [.1, -1, -q * .3 + .2], th: NEU, g: .5 } });
  const st = z => ({ h: [.09, 0, z], fp: z > .2 ? 14 : z < -.25 ? -22 : 0, to: 6 }), sw = { h: [.09, .07, .0], fp: -14, to: 6 };
  return { first: 'con', mode: 'cycle', dur: 2.2, view: v(-38, 1.1, 4.5), props: TOOL.dbR, side: 'R', both: ['rectus_abdominis', 'external_oblique', 'gluteus'], k: [{ ...K(1, 1), lR: st(.24), lL: { ...st(-.27), h: [.09, .055, -.27] } }, { ...K(0), lR: st(0), lL: sw }, { ...K(-1, 1), lR: { ...st(-.27), h: [.09, .055, -.27] }, lL: st(.24) }, { ...K(0), lR: sw, lL: st(0) }] }; }
function proneFloor(u0, u1, th, f0) { const b = body([0, .125, -.1], 90); return mk({ ...b, sp: [0, 0, 0], nk: -4, props: [{ t: 'mat', p: [0, .004, .1] }], l: { t: [.08, -.1, -1], s: [.02, -.1, -1], fp: -60 } }, v(40, .2, 3.5, .1, 24), [], [{ a: arm(u0, f0, th, { g: .2, el: [0, -1, 0] }) }, { a: arm(u1, u1, th, { g: .2, sh: [0, -14] }), sp: [-12, 0, 0] }]); }
const pdBase = pr => { const b = body([0, .565 - sink(pr), 0], pr); b.l = { h: [.15, 0, .36], to: 8 }; b.props = [{ t: 'pad', s: [.36, .07, .36], p: [0, .43, 0] }, { t: 'beam', a: [0, 0, 0], b: [0, .4, 0], sq: 1 }, { t: 'beam', a: [0, .03, -.3], b: [0, .03, 1], sq: 1 }, { t: 'roll', p: [0, .575, .25], w: .5, rad: .055 }, { t: 'beam', a: [0, .57, .25], b: [0, .55, 1], sq: 1, w: .05 }]; return b; };
function pike(foot, dz) { // สะโพกสูงเป็นตัว V กลับหัว
  const ay = foot + .0667 * cos(38 * D) + .0995 * sin(38 * D), pr = foot ? 168 : 135, AT = b => ({ h: [foot ? .27 : .24, .03, b.S[2] - (b.S[1] - .03) * Math.tan(pr * D)], th: PRO, fd: [0, 0, 1], g: 0, el: [.7, .2, -1], sh: [6, 0] }), [a, H] = far(0, 0, s => { const b = body([0, (foot ? 1.02 : .68) + s, 0], pr); return [b, AT(b)]; }, 12), hz = y => sqrt(LG * LG - (y - ay) ** 2), cy = foot ? .83 : .62, c = body([0, cy, hz(cy) - hz(a.p[1])], foot ? 165 : 135), l = { b: [.09, foot, .037 - hz(a.p[1])], fp: -38, kn: [0, 0, 1], to: 0 }; // ขาตรงหมุนรอบข้อเท้า
  return ecc(v(68, .55, 3.7, .1, 10), foot ? [{ t: 'box', s: [.6, foot, .4], p: [0, foot / 2, -.64], c: 'wood' }] : [], [{ p: foot ? mv(a.p, [0, -.012, .004]) : a.p, pr: a.pr, nk: 0, l, a: H }, ...[1, 2].map(i => { const y = a.p[1] + (cy - a.p[1]) * i / 3; return { p: [0, y, hz(y) - hz(a.p[1])], pr: a.pr + (c.pr - a.pr) * i / 3, nk: -5 * i }; }), { p: c.p, pr: c.pr, nk: -15 }]); }
function handstand(push) { const pr = 184, L = { t: [.03, 1, .1], s: [0, 1, .16], fp: -40 }, AT = { h: [push ? .27 : .19, .03, .1], th: PRO, fd: [0, 0, 1], g: 0, el: [.8, .3, -1], sh: [push ? 4 : 10, 0] }, at = y => fromS(y, .04, pr), [a, A0] = far(0, 0, s => [at(.45 + s), AT], push ? 12 : 9), c = at(.315), wall = { t: 'box', s: [1.5, 2.2, .06], p: [0, 1.1, .262], c: 'wood' }, vw = v(125, .95, 4.6);
  a.p = mv(a.p, [0, -.02, 0]); const k = [{ p: a.p, pr, nk: -10, l: L, a: A0 }]; if (push) { k.push({ p: c.p, pr, nk: -14 }); return ecc(vw, [wall, { t: 'mat' }], k); } return { ...ecc(vw, [wall, { t: 'mat' }], [k[0], { p: mv(a.p, [0, .006, 0]) }]), mode: 'hold' }; }
function invRow() { const Y = .95;
  const heel = .745, f = Sy => { const t = asin((Sy - .07) / (LG + .518)); return body([0, .07 + LG * sin(t), heel - .037 - LG * cos(t)], t / D - 90); }, AT = b => ({ h: [.38, Y, b.S[2] + .30], th: PRO, el: b.dir(1, .1, -.3), sh: [0, 0] }), [a, A0] = far(0, 0, s => { const b = f(Y - .4 - s); return [b, AT(b)]; }), c = f(Y - .19), H = A0.h;
  return { first: 'con', view: v(48, .6, 3.8, -.1, 12), props: [{ t: 'rack', z: H[2], h: 1.3, w: .62 }, { t: 'cyl', p: [0, Y, H[2]], w: 1.4, rad: .0145 }], k: [{ p: a.p, pr: a.pr, l: { h: [.09, .04, heel + .02], fp: 62, to: 5 }, a: A0 }, { p: c.p, pr: c.pr, a: { el: [1, -.35, -.05], sh: [0, -14] } }] }; }
const shrugP = (b, vw, props) => { const u = [.08, -1, .0]; return mk(b, vw, props, two({ u, f: u, th: PRO, sh: [0, 14] }, { sh: [10, -20] })); };
function concentration(props) { const b = sit(46, .42, { w: .27, fz: .36 }); b.sp = [18, 0, -6]; const u = toE(b, [.055, .5, .335]); b.rest = { h: [.225, .5, .27], fd: [.1, -.5, 1], th: [-1, 0, 0], g: .25, el: [1, .2, -.4] }; return curl(b, props, { u, u2: u, d0: 8, d1: 125, lat: u[0], lat2: -.15, single: 1, vw: v(-28, .7, 3.2, .15) }); }
function benchPreacher(kind) { const inc = 47, b = body([0, .795, -.12], 12), S = b.S, u = [0, -sin(inc * D), cos(inc * D)], q = [S[1] + u[1] * .2, S[2] + .02 + u[2] * .2], e = [.43 + .78 * sin(inc * D), -.78 * cos(inc * D)], n = [cos(inc * D), sin(inc * D)]; // จุดบนพนัก = ใต้ต้นแขน
  const off = [q[0] - n[0] * .05, q[1] - n[1] * .05], z0 = off[1] + (off[0] - .43) / Math.tan(inc * D); b.lr = { lR: { b: [.13, 0, -.4], fp: -30 }, lL: { h: [.16, 0, -.06], to: 10 } }; b.props = [{ t: 'bench', inc, w: .26, p: [-.225, 0, z0] }]; 
  return curl(b, TOOL.dbR, { u, u2: u, d0: 8, d1: 118, lat: 0, single: 1, kind, vw: v(-62, .8, 3.6, .1) }); }
const twist = (dir, props, yaw) => { const b = stand(0), u = [.1, -1, .05], f = [.02, .02, 1]; return mk(b, v(yaw, 1, 3.2, .1), [...props, { t: 'dhandle', s: 'R' }], one(b, { u, f, th: dir > 0 ? [1, .35, 0] : [-1, .35, 0] }, { th: dir > 0 ? [-1, .2, 0] : [1, .2, 0] }), RT); };
const deviate = (props, t0, t1) => { const u = [.24, -1, .0]; return wrist(props, { th: t0 }, { th: t1 }, { u, single: 1, vw: v(-70, .8, 2.9) }); };
function roller(th, fixed) { const b = stand(0), y = fixed ? 1.12 : 1.22, z = fixed ? .36 : .48, S = b.S, H = { h: [.17, y, z], th, el: th === SUP ? [.2, -1, 0] : [.3, -1, -.2] }, s = th === SUP ? 1 : -1, n = 5, k = []; for (let i = 0; i < n; i++) { const w = i % 2 ? 26 : -22; k.push({ aR: { ...H, wx: w * s }, aL: { ...H, wx: -w * s }, x: { d: [0, .32 + (y - .22 - .32) * i / (n - 1), z + .02, 0, 0, 0] } }); }
  return mk(b, v(42, .95, 3.7, .15), [{ t: 'cyl', p: [0, y, z], w: .5, rad: .018 }, { t: 'beam', a: [0, y, z + .02], b: 'x:d', w: .008, c: 'rope' }, { t: 'disc', on: 'x:d', rad: .11 }, ...(fixed ? [{ t: 'beam', a: [-.27, y, z], b: [-.27, y, z + .5], sq: 1, w: .05, m: 1 }, { t: 'beam', a: [-.27, 0, z + .5], b: [-.27, y, z + .5], sq: 1, m: 1 }, { t: 'beam', a: [-.27, y, z + .5], b: [.27, y, z + .5], sq: 1 }] : [])], k); }
function pulloverMachine() { const b = machine(.42, 80), S = b.S, piv = S[2], P = u => { const e = nrm(u); return [0, S[1] + e[1] * .3, piv + e[2] * .3]; }, as = [[.12, 1, -.02], [.14, .15, 1], [.17, -1, .22]], q = u => { const e = nrm([0, u[1], u[2]]); return Math.atan2(-e[1], e[2]) / D; };
  return mk({ ...b, nk: 0 }, v(65, 1, 3.9), [...['pr', 'pl'].map(q => ({ t: 'pad', s: [.12, .05, .14], on: 'x:' + q })), { t: 'lever', piv: [-.32, S[1], piv], to: 'x:a', w: .045 }, { t: 'lever', piv: [.32, S[1], piv], to: 'x:b', w: .045 }, { t: 'beam', a: 'x:a', b: 'x:b', w: .035 }, { t: 'beam', a: [-.32, S[1], piv], b: [-.32, S[1], -.55], sq: 1, m: 1 }, { t: 'beam', a: [-.32, 0, -.55], b: [-.32, S[1], -.55], sq: 1, m: 1 }],
    as.map(u => { const e = nrm(u), a = q(u), n = [cos(a * D), sin(a * D)], h = hinge(u, 80, 'pro', -.15), K = kin({ ...b, sp: [0, 0, 0] }, h), ez = K.G.slice(1), m = K.S.map((x, i) => x + (K.E[i] - x) * .8), c = [0, m[1] - n[0] * .066, m[2] - n[1] * .066], X = Math.abs(m[0]); return { a: h, x: { pr: [-X, c[1], c[2], a, 0, 0], pl: [X, c[1], c[2], a, 0, 0], a: [-.32, ...ez, 0, 0, 0], b: [.32, ...ez, 0, 0, 0] } }; })); }
function isoPull(th, plate) { const b = pdBase(-4), S = b.S, w = plate ? .4 : .32, a = far(b, { h: [w, S[1] + .35, .18], th, el: [1, -.8, 0], sh: [8, 2] }, UP, 14).h, c = [plate ? .34 : .3, S[1] + (plate ? .08 : .05), .2]; b.props = b.props.slice(0, 5); const L = levers(a, c, { back: 1, len: .85, x: plate ? .44 : .36, post: -1.0, o: th === BK ? [0, .03, -.068] : [-.075, 0, 0] }); const P = [...L.slice(0, 4), L[4], { t: 'grip' }]; const pv = L[0].piv; if (plate) P.push({ t: 'disc', p: [pv[0] - .1, pv[1] + .02, pv[2] - .12], rad: .2, m: 1 }); else P.push({ t: 'stack', p: [0, 0, -1.2], h: 1.7 }); b.props = b.props.map(q => q.t === 'beam' && q.b[2] === 1 ? { ...q, b: [0, q.b[1], .55] } : q).concat({ t: 'beam', a: [0, 0, .55], b: [0, .64, .55], sq: 1 });
  return mk(b, v(142, 1.05, 4.3, -.1), P, two({ h: a, th, el: [1, -.8, 0], sh: [8, 2] }, { h: c, el: [.4, -1, -.4], sh: [-5, -8], ...(th === BK ? { th: [0, .8, -.6] } : {}) })); }

export const A = {
  // อก: เครื่อง
  'm-seated-chest-press': () => mpress({}),
  'm-neutral-grip-chest-press': () => mpress({ neu: 1, w: .24, w2: .2, tuck: 1.4 }),
  'm-incline-machine-press': () => mpress({ inc: 62, al: -.06, al2: .2, fr: .16, up: 1 }),
  'm-decline-machine-press': () => mpress({ al: -.17, al2: -.32, w: .34 }),
  'm-wide-chest-press': () => mpress({ al: -.1, al2: -.15, w: .46, w2: .34, tuck: .2, plate: 1 }),
  'm-lying-lever-bench-press': () => { const b = lie(0), a = b.sho(.34, -.12, .16), c = far(b, { h: b.sho(.3, -.08, .4), th: PRO, el: b.dir(1, -.5, -.6), sh: [-3, -8] }, UP).h; const L = levers(a, c, { back: 1, post: -1.4, x: .42, len: .75, o: [-.072, 0, 0] }); return con(LV(b), [...b.props, ...L.slice(0, 5), ...PLATES, { t: 'grip' }], [{ ...base(b), a: { h: a, th: PRO, el: b.dir(1, -.5, -.6), sh: [-3, -8] }, x: onLever(L[0].piv, a, .3) }, { a: { h: c }, x: onLever(L[0].piv, c, .3) }]); },
  'm-pec-deck': () => mfly({ pads: 1 }),
  'm-lever-seated-fly': () => mfly({}),
  'm-cable-crossover-high': () => cfly({ pr: 22, y: 2.0, o: [[1, .25, 0], [.85, .3, .3]], c: [[.18, -.8, .55], [-.4, -.75, .5]], th: [0, .5, .8] }),
  'm-cable-crossover-mid': () => cfly({ pr: 8, y: 1.35, o: [[1, -.12, -.1], [.9, -.05, .35]], c: [[.16, -.15, 1], [-.36, -.02, .95]] }),
  'm-cable-fly-low-to-high': () => cfly({ pr: 4, y: .18, o: [[.55, -1, -.1], [.55, -.9, .3]], c: [[.1, -.14, 1], [-.42, .1, .95]], th: [.7, .7, -.2] }),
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
  'd-flat-bench-press': () => press({ tuck: .95 }),
  'd-incline-bench-press': () => press({ inc: 30, al: -.05 }),
  'd-decline-bench-press': () => press({ inc: -20, al: -.15 }),
  'd-floor-press': () => press({ floor: 1, w: .4 }),
  'd-neutral-grip-bench-press': () => press({ th: 'neu', w: .26, wt: .2, tuck: 1.6, al: -.16 }),
  'd-single-arm-bench-press': () => press({ one: 1, tuck: .95 }),
  'd-squeeze-press': () => press({ th: 'neu', w: .062, wt: .062, tuck: 1, al: -.12, fr: .22 }),
  'd-incline-squeeze-press': () => press({ th: 'neu', inc: 30, w: .062, wt: .062, tuck: 1, al: -.05, fr: .22 }),
  'd-reverse-grip-bench-press': () => press({ th: [.93, -.36, 0], w: .3, wt: .22, tuck: 2.4, al: -.22 }),
  'd-flat-fly': () => fly({}),
  'd-incline-fly': () => fly({ inc: 30 }),
  'd-decline-fly': () => fly({ inc: -20 }),
  'd-floor-fly': () => fly({ floor: 1 }),
  'd-fly-press': () => { const b = lie(0), T = b.dir(0, 1, 0); return ecc(LV(b), [...b.props, ...TOOL.db], [{ ...base(b), a: arm(b.dir(.12, 0, 1), b.dir(-.2, 0, 1), T, { sh: [-3, -4] }) }, { a: arm(b.dir(1, -.25, -.12), b.dir(.45, -.15, .85), T, { sh: [-3, -8] }) }]); },
  'd-pullover': () => { const b = lie(0); return ecc(v(65, .6, 3.4, -.3, 10), [...b.props, CUP], cupArc(b, -6, 76, 22, 24).map((a, i) => ({ ...(i ? {} : base(b)), a }))); },
  'd-deficit-push-up': () => plank({ w: .26, hand: .06, dn: .13, dz: .08, g: 1, th: [0, 0, 1], props: [{ t: 'db' }] }),
  'd-standing-upward-fly': () => arcs(stand(-2), VS, TOOL.db, arm([.35, -1, -.08], [.3, -1, .12], [.6, 0, .8]), arm([.2, -.14, 1], [-.15, .08, 1], [.38, .9, 0])),
  // อก + หลังแขน: ฟรีเวท
  'm-smith-incline-push-up': () => plank({ w: .32, hand: .78, dn: .18, g: 1, fp: -40, props: z => [{ t: 'smith', z }], vw: v(28, .8, 4.3, .55) }),
  'm-assisted-chest-dip': () => dip({ assist: 1, lean: 28, lean1: 18, w: .29 }),
  'm-lever-chest-dip': () => { const b = split(16), a = [.29, 1.12, .16], c = far(b, { h: [.26, .95, .1], th: [0, .5, 1], el: [.7, .1, -1], sh: [-5, 2] }, [0, -1, 0]).h; return con(v(48, .95, 3.8, .2), [...levers(a, c, { fwd: 1, post: 1.15, len: .75, x: .34, o: [0, .03, .06] }), { t: 'disc', p: [.44, .98, .78], rad: .2, m: 1 }, { t: 'grip' }].map(q => q), [{ ...B0(b), a: { h: a, th: [0, .5, 1], el: [.7, .1, -1], sh: [4, -4] } }, { a: { h: c, sh: [-5, 2] } }]); },
  'f-barbell-bench-press': () => press({ tool: 'bar' }),
  'f-incline-barbell-bench-press': () => press({ tool: 'bar', inc: 30, al: -.05 }),
  'f-decline-barbell-bench-press': () => press({ tool: 'bar', inc: -20, al: -.16 }),
  'f-wide-grip-bench-press': () => press({ tool: 'bar', w: .39, tuck: .25, al: -.1 }),
  'f-reverse-grip-bench-press': () => press({ tool: 'bar', th: SUP, w: .22, tuck: 3, al: -.19, fr: .17 }),
  'f-barbell-floor-press': () => press({ tool: 'bar', floor: 1, w: .32, fr: .26, props: [.5, -.5].flatMap(x => [{ t: 'beam', a: [x, 0, -.56], b: [x, .56, -.56], sq: 1, w: .05 }, { t: 'beam', a: [x, .52, -.56], b: [x, .52, -.44], sq: 1, w: .03 }, { t: 'beam', a: [x, .02, -.72], b: [x, .02, -.4], sq: 1, w: .05 }]) }),
  'f-close-grip-bench-press': () => press({ tool: 'bar', w: .18, tuck: 1, al: -.18, fr: .17 }),
  'f-jm-press': () => jm({ tool: 'bar', w: .19, al: .07, fr: .22, el: [.75, .3, 1] }),
  'f-push-up': () => plank({}),
  'f-knee-push-up': () => plank({ knees: 1, hand: .026, dz: .07, dn: .2, props: [{ t: 'mat', p: [0, .004, .5] }], vw: v(62, .3, 3, .5, 12) }),
  'f-incline-push-up': () => plank({ hand: .443, w: .25, dn: .205, dz: .08, props: z => [{ t: 'bench', r: [0, 90, 0], p: [.2, 0, z + .02] }] }),
  'f-decline-push-up': () => plank({ foot: .43, dn: .2, dz: .04, props: () => [{ t: 'bench', r: [0, 90, 0], p: [.2, 0, .02] }] }),
  'f-wide-push-up': () => plank({ w: .4, el: [1, .3, -.3], fd: [.25, 0, 1], th: [-1, 0, .25] }),
  'f-diamond-push-up': () => plank({ w: .075, dz: .05, dn: .175, el: [.9, .1, -1], fd: [-.35, -.05, 1], th: [-1, 0, -.35] }),
  'f-weighted-push-up': () => plank({ props: [{ t: 'disc', on: 'chest', rad: .17, th: .045, r: [0, 90, 0], o: [0, -.03, -.105] }] }),
  'f-chest-dip': () => dip({ lean: 34, lean1: 24, w: .29 }),
  'f-triceps-dip': () => dip({ lean: 6, w: .22, dy: .375, legs: { t: [.06, -1, .05], s: [0, -1, -.25], fp: -30 } }),
  'f-bench-dip': () => benchDip({ h: [.12, 0, .55], to: 5 }),
  'f-ez-bar-skull-crusher': () => skull(lie(0), TOOL.ez, { kind: 'semip' }),
  'f-ez-bar-behind-head-extension': () => skull(lie(0), TOOL.ez, { kind: 'semip', u: [0, 1, -.55], d1: 115 }),
  'f-incline-ez-triceps-extension': () => skull(lie(38), TOOL.ez, { kind: 'semip', u: [0, 1, -.1] }),
  'f-decline-ez-triceps-extension': () => skull(lie(-18), TOOL.ez, { kind: 'semip', u: [0, 1, -.1] }),
  'f-seated-ez-overhead-extension': () => overhead(sitBack(82), v(48, 1.05, 3.9), TOOL.ez, { kind: 'semip', lat: -.1, first: 0 }),
  'f-standing-barbell-overhead-extension': () => overhead(stand(0), v(150, 1.2, 4.7), TOOL.bar, { kind: 'pro', lat: -.05 }),
  'f-plate-overhead-triceps-extension': () => { const b = stand(0), hs = [122, 95, 65, 35, 6].map(d => { const h = hinge([.27, 1, .12], d, 'neu', 0); return { ...h, th: nrm(mv(h.th, [-.35, 0, 0])), g: .3 }; }); return mk(b, v(140, 1.2, 4.4), [{ t: 'disc', on: 'hands', r: [0, 0, 90], rad: .148, th: .035 }], two(...hs)); },
  'f-bodyweight-triceps-extension': () => plank({ w: .17, hand: .95, dn: .16, along: .2, g: 1, fp: -40, el: [.1, -1, .5], props: z => [{ t: 'rack', z, h: 1.5, w: .75 }, { t: 'cyl', p: [0, .95, z], w: 1.6, rad: .015 }], vw: v(28, .75, 4.1, .55) }),
  'f-svend-press': () => mk(stand(0), v(40, 1, 3.5), [{ t: 'disc', on: 'hands', lvl: 1, rad: .13, th: .045 }], two({ h: [.036, 1.2, .27], th: [0, 1, .35], fd: [0, -.35, 1], g: .08, el: [1, -.15, -.2], sh: [0, 0] }, far(stand(0), { h: [.036, 1.27, .4], th: [0, 1, .35], fd: [0, -.35, 1], g: .08, el: [1, -.4, 0], sh: [-2, 6] }, NEU, 14, { wm: 80 }))),
  'f-landmine-chest-press': () => landmine(stand(12), v(55, .9, 4, .4), [0, .05, 1.75], [.036, 1.14, .3], arcTo([0, .05, 1.75], [.036, 1.14, .3], stand(12), { th: [0, .62, -.78], el: [1, -.6, 0], fd: [-.15, .78, .62], g: .3 }), { two: 1, th: [0, .62, -.78], el: [.8, -1, -.3], el1: [1, -.6, 0], fd: [-.15, .78, .62], g: .3 }),
  'f-barbell-pullover': () => { const b = lie(0); return ecc(v(65, .6, 3.6, -.3, 10), [...b.props, { t: 'bar', len: 1.4, plates: [.12] }], [{ ...base(b), a: hinge([.04, 1, .05], 15, 'pro') }, { a: hinge([.04, .15, -1], 22, 'pro') }]); },
  // หลังแขน: เครื่อง/เคเบิล
  'm-cable-pushdown-straight-bar': () => pushdown({ t: 'straight', len: .62 }, { kind: 'pro' }),
  'm-cable-pushdown-v-bar': () => { const b = stand(11, { dip: .01 }), hs = [105, 78, 50, 22, -4].map(d => ({ h: [.155, 1.025 - .298 * cos(d * D), .085 + .298 * sin(d * D)], th: [-.84, .54, 0], el: [.25, -.3, -1] })), q = far(b, hs[4], [0, -1, 0], 12).h[1] - hs[4].h[1]; hs.forEach((a, i) => a.h[1] += q * i / 4); return mk(b, v(60, 1.05, 3.7, .15), front(2.0, .5, { t: 'straight', len: .18, bend: 1, o: [0, .045, 0] }), two(...hs)); }, // มืออยู่บนปลายบาร์ที่ลาดลงทั้งสองข้าง
  'm-cable-pushdown-rope': () => pushdown(ropeTo([0, 2.0, .5], [0, 1, .3]), { kind: 'neu', lat: -.35, lat2: .18 }),
  'm-cable-pushdown-reverse-grip': () => pushdown({ t: 'straight', len: .62 }, { kind: 'sup' }),
  'm-cable-pushdown-single-arm': () => elbow(stand(10, { dip: .01 }), v(-60, 1.05, 3.7, .15), uno([-.17, 2, .55], [-.17, 0, .65], 2.1), { u: [.1, -1, .05], u2: [.13, -1, .14], d0: 105, d1: 3, kind: 'pro', single: 1 }),
  'm-cable-crossbody-extension': () => { const b = stand(0); return mk(b, v(-42, 1.1, 3.9, .2), uno([.38, 1.95, .75], [.38, 0, .85], 2.1), one(b, arm([.35, -1, .25], [-1, .45, .55], [.2, 1, 0]), arm([.42, -1, .06], [.5, -1, .1], [-.3, .2, 1])), RT); },
  'm-cable-overhead-rope-extension': () => overhead(split(10), v(72, 1.1, 4, -.1), [tower([0, 0, -.85], 2.1), cab([0, .75, -.75], 'hands', { o: [0, -.07, -.1] }), { t: 'rope', o: [0, -.07, -.1] }], { u: [.04, 1, .16], lat2: -.1 }),
  'm-cable-overhead-extension-high-pulley': () => overhead(split(42), v(72, 1, 4, 0), [tower([0, 0, -.95], 2.1), cab([0, 1.75, -.85], 'hands', { o: [0, .04, -.12] }), { t: 'rope', o: [0, .04, -.12] }], { u: [.04, .45, 1], lat2: -.1, d0: 115 }),
  'm-cable-overhead-extension-single-arm': () => overhead(split(5), v(-72, 1.1, 4, -.1), uno([-.15, .3, -.75], [-.15, 0, -.85]), { single: 1, u: [.06, 1, .1], lat: -.05 }),
  'm-cable-overhead-extension-seated': () => overhead(sitBack(82, .42, .45), v(72, 1, 4, -.1), [tower([0, 0, -.95], 1.9), cab([0, .7, -.85], 'hands', { o: [0, -.04, -.12] }), { t: 'rope', o: [0, -.04, -.12] }], { lat2: -.1 }),
  'm-cable-overhead-extension-kneeling-bench': () => { const b = body([0, .455, -.35], 62); b.l = { ...SH, t: [.12, -1, 0] }; b.nk = -15; const e = b.S; b.props = [{ t: 'mat', p: [0, .004, -.6] }, { t: 'bench', h: e[1] - .083, r: [0, 90, 0], p: [.2, 0, e[2] + .26], seat: .36 }]; return overhead(b, v(72, .75, 4, 0), [tower([0, 0, -1.25], 1.9), cab([0, 1.75, -1.15], 'hands', { o: [0, .02, -.13] }), { t: 'rope', o: [0, .02, -.13] }], { u: [.02, -.08, 1], d0: 118, lat2: -.1 }); },
  'm-cable-lying-extension': () => skull(lie(0), [tower([0, 0, -1.55], 1.3), cab([0, .3, -1.45], 'hands'), { t: 'straight' }], { u: [0, 1, -.2], ecc: 1 }),
  'm-cable-triceps-kickback': () => { const b = split(62); b.p = [0, .75, -.12]; b.rest = { h: [.092, .5, .108], fd: [0, -.875, .485], th: [-1, 0, 0], g: .3, el: [1, .3, -.3] }; const c = body(b.p, 62); return kick({ ...c, props: [], lr: SPLIT, nk: -15, rest: b.rest }, v(-85, .85, 3.9, .1), uno([-.19, .35, .95], [-.19, 0, 1.05], 1.6), { single: 1 }); },
  'm-machine-triceps-extension': () => triMachine(),
  'm-machine-overhead-extension': () => { const b = machine(.42, 82), S = b.S; return overhead(b, v(72, .95, 3.9, -.1), [{ t: 'lever', piv: [-.3, S[1] + .28, S[2] + .04], to: 'handR', o: [-.075, 0, 0], w: .035, m: 1 }, { t: 'beam', a: [-.3, S[1] + .28, S[2] + .04], b: [-.3, S[1] + .28, -.55], sq: 1, m: 1 }, { t: 'beam', a: [-.3, 0, -.55], b: [-.3, S[1] + .28, -.55], sq: 1, m: 1 }, { t: 'grip' }], { d0: 112, lat: -.05, kind: 'pro' }); },
  'm-machine-seated-dip': () => { const b = thin(machine(.42, 84)), a = [.24, .77, .13], c = far(b, { h: [.22, .68, .1], th: [0, .35, 1], el: [.2, 0, -1], sh: [-6, 0] }, [0, -1, 0], 12).h; return con(v(48, .8, 3.6), [...b.props, ...levers(a, c, { back: 1, up: 1, len: .7, x: .3, post: -.6, o: [0, -.02, -.064] }), { t: 'grip' }], [{ ...base(b), a: { h: a, th: [0, .35, 1], el: [.25, 0, -1], sh: [4, -4] } }, { a: { h: c, el: [.2, 0, -1], sh: [-6, 0] } }]); },
  'm-assisted-dip-triceps': () => dip({ assist: 1, lean: 6, w: .22, dy: .375 }),
  'm-smith-close-grip-bench-press': () => press({ smith: 1, tool: 'smith', w: .18, tuck: 1, al: -.18, fr: .17 }),
  'm-smith-jm-press': () => jm({ smith: 1, tool: 'smith', w: .19, al: .06, fr: .22, el: [.75, .3, 1] }),
  // หลังแขน: ดัมเบล
  'd-lying-triceps-extension': () => skull(lie(0), TOOL.db, { kind: 'neu', lat: 0, lat2: .1, u2: [.05, 1, -.3] }),
  'd-incline-lying-triceps-extension': () => skull(lie(38), TOOL.db, { kind: 'neu', lat: 0, u: [0, 1, -.1], d1: 116 }),
  'd-decline-lying-triceps-extension': () => skull(lie(-20), TOOL.db, { kind: 'neu', lat: 0, lat2: .1, u: [0, 1, -.05], u2: [.05, 1, -.22] }),
  'd-cross-body-lying-triceps-extension': () => { const b = lie(0), u = [-.05, 1, 0], F = f => arm(u, f, perp([-f[1], f[0], 0], f)); return { ...mk(b, v(-50, .65, 3.3, -.3, 14), TOOL.dbR, [{ aR: F([-.05, 1, 0]), aL: { h: [-.094, b.S[1] + .225, b.S[2] - .02], fd: [-.47, .34, -.81], th: [-.17, -.94, -.3], el: [.6, 0, 1], g: .35 } }, ...[[-.35, .9, -.06], [-.75, .65, -.2], [-1, .3, -.35], [-1, .05, -.42]].map(f => ({ aR: F(f) }))], RT), first: 'ecc' }; },
  'd-floor-triceps-extension': () => skull(floorLie(), TOOL.db, { kind: 'neu', lat: 0, lat2: .08, u: [0, 1, -.12], u2: [.05, 1, -.42], d1: 104 }),
  'd-rolling-triceps-extension': () => { const b = lie(0); return ecc(v(65, .65, 3.4, -.3, 10), [...b.props, ...TOOL.db], [{ ...base(b), a: hinge([0, 1, .02], 4, 'neu', 0) }, { a: hinge([.03, 1, -.05], 95, 'neu', 0) }, { a: hinge([.08, 1, -.6], 112, 'neu', .06) }]); },
  'd-seated-overhead-triceps-extension': () => { const b = sitBack(84, .42, .45); return mk(b, v(118, 1.05, 3.8), [CUP], two(...cupArc(b, -6, -4, 122, 18))); },
  'd-standing-overhead-triceps-extension': () => { const b = split(2); return mk(b, v(118, 1.12, 4.2), [CUP], two(...cupArc(b, -6, -4, 122, 18))); },
  'd-single-arm-overhead-triceps-extension': () => { const b = stand(0); return overhead(b, v(-140, 1.15, 3.6), TOOL.dbR, { single: 1, lat: -.55, lat2: 0, d0: 122 }); },
  'd-incline-seated-overhead-triceps-extension': () => overhead(lie(52), v(72, .85, 3.6, -.2), TOOL.db, { u: [.04, 1, -.45], lat: .02, d0: 118 }),
  'd-one-arm-triceps-kickback': () => { const b = body([0, .8, -.1], 80); b.sp = [0, 0, 0]; b.nk = -25; b.lr = { lR: { h: [.14, 0, -.12], to: 8 }, lL: { t: [0, -1, .12], s: [0, -.03, -1], fp: -56 } }; b.props = [{ t: 'bench', p: [.1, 0, .46], h: .345, back: .78 }]; b.props[0].r = [0, 0, 0]; b.rest = far(b, { h: [.15, .37, b.S[2] + .02], th: [-.95, 0, .3], fd: [.3, 0, .95], g: 0, el: [.2, .6, -1], sh: [-4, 6] }, NEU, 12, { lo: 0 }); return kick(b, v(-85, .75, 3.6, .1), TOOL.dbR, { single: 1 }); },
  'd-bent-over-two-arm-kickback': () => kick(stand(66, { dip: -.012 }), v(80, .85, 3.6, .1), TOOL.db),
  'd-chest-supported-incline-kickback': () => kick(prone(35, .12), v(80, .7, 3.6, .1), TOOL.db),
  'd-tate-press': () => { const b = lie(0), y = [.655, .605, .505, .385, .28]; return ecc(LV(b), [...b.props, ...TOOL.db], y.map((dy, i) => { const q = i * 22.5 * D; return { ...(i ? {} : base(b)), a: { h: [.1525 * cos(q) + .057 * sin(q) + .004, b.S[1] + dy, b.S[2] + .03], th: [-cos(q), -sin(q), 0], el: [1, -.3, .1], sh: [-3, -4] } }; })); }, // หัวดัมเบลด้านในแตะกันตลอดทาง
  'd-jm-press': () => jm({ th: 'neu', w: .2, wt: .2, al: .05, fr: .2, el: [.7, .3, 1] }),
  'd-close-grip-floor-press': () => press({ floor: 1, th: 'neu', w: .19, wt: .16, tuck: .8, al: -.24, fr: .26 }),
  'f-bench-dip-straight-leg': () => benchDip({ h: [.1, .02, 1.005], to: 5, fp: 28 }, 1),
  'f-incline-close-grip-push-up': () => plank({ hand: .443, w: .15, el: [.2, 0, -1], fd: [.5, -.04, 1], th: [-1, 0, .5], dn: .215, dz: .11, props: z => [{ t: 'bench', r: [0, 90, 0], p: [.2, 0, z + .02] }] }),
  // ไหล่: เครื่อง/เคเบิล
  'm-machine-shoulder-press': () => shoulderMachine(PRO, .34, .28, [.7, -1, .1]),
  'm-machine-shoulder-press-neutral': () => shoulderMachine(BK, .24, .2, [.15, -1, .5]),
  'm-smith-seated-shoulder-press': () => { const b = sitBack(80), z = b.S[2] + .17; return ohp(b, v(35, 1, 4), smithZ(z), { w: .32, z0: .17, z1: .17, y0: .06 }); },
  'm-smith-standing-shoulder-press': () => { const b = stand(0), z = b.S[2] + .16; return ohp(b, v(35, 1.1, 4.4), smithZ(z), { w: .3, z0: .16, z1: .16 }); },
  'm-cable-shoulder-press': () => ohp(split(2), v(28, 1.05, 4.6), duo(.65, .2, -.3), { w: .32, wt: .2, z0: .09 }),
  'm-machine-lateral-raise': () => latMachine(),
  'm-cable-lateral-raise': () => { const b = stand(0); b.rest = { h: [.45, 1.12, .1], th: UP, el: [.3, -1, -.3] }; return arcs(b, VSR, [...post(.1), tower([.56, 0, .1], 1.9), cab([.5, .6, .16], 'handR'), { t: 'dhandle', s: 'R' }], arm([.0, -1, .32], [-.15, -1, .32], NEU), LAT1, { single: 1 }); },
  'm-cable-behind-back-lateral-raise': () => { const b = stand(0); b.rest = { h: [.45, 1.12, -.15], th: UP, el: [.3, -1, -.3] }; return arcs(b, v(-155, 1, 3.8), [...post(-.15, -.42), tower([.56, 0, -.42], 1.9), cab([.5, .6, -.46], 'handR'), { t: 'dhandle', s: 'R' }], arm([.12, -1, -.38], [-.05, -1, -.28], NEU), arm([1, -.06, .3], [1, -.08, .38], NEU), { single: 1 }); },
  'm-cable-front-raise': () => arcs(stand(3, { w: .2 }), v(50, 1, 4, -.1), [tower([0, 0, -.42], 1.4), cab([0, .12, -.32], 'hands'), { t: 'straight' }], FR0, FR1),
  'm-cable-single-arm-front-raise': () => arcs(split(4), v(-55, 1, 4, -.1), uno([-.24, .14, -.75], [-.24, 0, -.85], 1.4), arm([.12, -1, -.05], [.1, -1, .1], NEU), arm([.08, 0, 1], [.03, .1, 1], UP), { single: 1 }),
  'm-cable-y-raise': () => arcs(stand(3), v(150, 1.05, 4.3), [{ ...tower([.42, 0, .8], 2.0), m: 1 }, { ...cab([.42, .16, .74], 'handR'), m: 1 }, { t: 'dhandle' }, { t: 'beam', a: [-.42, 2, .8], b: [.42, 2, .8], sq: 1 }], arm([-.1, -1, .4], [-.35, -1, .42], [0, .4, 1]), arm([.62, .9, .32], [.6, 1, .2], [.1, .2, -1]), {}),
  'm-reverse-pec-deck': () => reversePec(),
  'm-cable-reverse-fly': () => mk(split(0), v(150, 1.05, 4.3), [{ ...tower([.5, 0, .8], 2.0), m: 1 }, { ...cab([.48, 1.5, .74], 'handR'), m: 1 }, { t: 'beam', a: [-.5, 2, .8], b: [.5, 2, .8], sq: 1 }, { t: 'dhandle' }], [{ aR: arm([-.42, .18, .9], [-.62, .18, .8], UP), aL: arm([-.42, -.04, .9], [-.62, -.04, .8], UP) }, { aR: arm([1, -.03, -.05], [1, -.02, .2], UP, { sh: [0, -14] }), aL: arm([1, -.03, -.05], [1, -.02, .2], UP, { sh: [0, -14] }) }]),
  'm-cable-face-pull': () => { const b = split(-4), r = { t: 'rope', o: [0, .02, .3] }; return mk(b, v(40, 1.1, 3.9, .1), [tower([0, 0, 1.0], 2.1), cab([0, 1.56, .93], 'hands', { o: r.o }), r], two(far(b, { h: [.09, 1.47, .3], th: [.3, .7, -.62], el: [.6, -1, -.2], sh: [0, 4] }, NEU, 14, { wm: 36 }), { h: [.29, 1.52, .06], th: [.25, .35, -.8], el: [1, -.35, -.4], sh: [0, -12] })); },
  'm-cable-rear-delt-row': () => { const b = body([0, .467, 0], 0); b.l = { h: [.12, .14, .62], fp: 50, to: 5 }; b.props = [{ t: 'pad', s: [.38, .07, .6], p: [0, .365, -.05] }, { t: 'beam', a: [0, .03, -.3], b: [0, .03, 1.2], sq: 1 }, { t: 'beam', a: [0, 0, -.1], b: [0, .33, -.1], sq: 1 }, { t: 'box', s: [.5, .3, .03], p: [0, .222, .709], r: [40, 0, 0] }, { t: 'beam', a: [0, .03, .72], b: [0, .22, .72], sq: 1 }]; return mk(b, v(140, .85, 4.2, .2), [...front(1.0, 1.15, { t: 'straight', len: .95 })], two(far(b, { h: [.36, 1.0, .3], th: PRO, el: [1, .2, -.2], sh: [0, 4] }, NEU), { h: [.38, 1.0, .1], el: [1, .15, -.9], sh: [0, -14] })); },
  'm-cable-upright-row': () => upright(low({ t: 'straight', len: .7 }, .42), v(35, 1, 3.8), .28, .125, 1.08),
  'm-smith-upright-row': () => upright(smithZ(.13), v(35, 1, 4), .34, .13, 1.08),
  'm-smith-shrug': () => shrug(stand(0), v(28, 1.05, 4), smithZ(.128), [.36, -1, .275], [.34, -1, .275], PRO),
  'm-smith-behind-back-shrug': () => shrug(stand(0), v(152, 1.05, 4), smithZ(-.225), [.12, -1, -.34], [.08, -1, -.3], PRO, { ret: -10 }),
  'm-cable-shrug': () => shrug(stand(0), v(35, 1.05, 3.7), low({ t: 'straight', len: .7 }, .45), [.16, -1, .24], [.14, -1, .24], PRO),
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
  'd-seated-lateral-raise': () => arcs(sit(2), v(25, .85, 3.6), TOOL.db, arm([.27, -1, .0], [.2, -1, .14], NEU), LAT1),
  'd-incline-side-lying-lateral-raise': () => sideRaise(45, [.55, .85, .12], [.75, .7, .12], PRO),
  'd-side-lying-lateral-raise': () => sideRaise(0, [.92, 1, .1], [.95, 1, .1], [.8, -.6, 0]),
  'd-chest-supported-lateral-raise': () => { const b = prone(62, .16); return arcs(b, v(150, .8, 3.7), TOOL.db, LAT0, arm(b.dir(1, .05, .1), b.dir(1, .05, .3), [0, .1, 1])); },
  'd-upright-row': () => upright(TOOL.db, v(28, 1, 3.8), .2, .185, 1.08, .28),
  'd-front-raise': () => arcs(stand(0), v(50, 1, 3.8), TOOL.db, FD0, FD1),
  'd-hammer-front-raise': () => arcs(stand(0), v(50, 1, 3.8), TOOL.db, arm([.12, -1, .02], [.1, -1, .15], NEU), arm([.05, -.02, 1], [.02, .06, 1], UP)),
  'd-incline-front-raise': () => { const b = lie(45); return arcs(b, v(62, .75, 3.6, -.1), TOOL.db, arm([.42, -1, .16], [.36, -1, .3], PRO, { sh: [0, 0] }), arm([.26, .72, .7], [.2, .76, .66], PRO, { sh: [0, 0] })); },
  'd-scaption-raise': () => arcs(stand(0), VS, TOOL.db, LAT0, arm([.8, -.02, .6], [.78, .02, .68], UP)),
  'd-bent-over-reverse-fly': () => { const b = stand(72, { dip: .05 }); return arcs(b, v(35, .85, 3.8, .1, 14), TOOL.db, ...REV(b)); },
  'd-seated-bent-over-rear-raise': () => { const b = sit(66, .42, { w: .06, fz: .3 }); return arcs(b, v(35, .7, 3.4, .1, 16), TOOL.db, ...REV(b)); },
  'd-chest-supported-reverse-fly': () => { const b = prone(38, .12); return arcs(b, v(145, .7, 3.7, 0, 16), TOOL.db, ...REV(b)); },
  'd-incline-rear-delt-row': () => wideRow(prone(45, .12), v(145, .75, 3.7, 0, 14), TOOL.db, { w: .42, x0: .2 }),
  'd-bent-over-rear-delt-row': () => wideRow(stand(68, { dip: .05 }), v(35, .85, 3.8, .1, 14), TOOL.db, { w: .42, x0: .2 }),
  'd-side-lying-rear-delt-raise': () => sideRaise(0, [0, 1, 0], [0, 1, .06], [-1, 0, 0], [-.03, .05, 1], [-.03, -.15, 1]),
  'd-incline-w-raise': () => { const b = prone(38, .14); return mk(b, v(145, .75, 3.6, 0, 14), TOOL.db, two(arm([.15, -1, .05], [.1, -1, .12], NEU), arm(b.dir(.8, -.75, .55), b.dir(.5, .1, 1), b.dir(-.3, 1, 0)), arm(b.dir(.9, -.62, -.08), b.dir(.5, .9, .02), b.dir(0, 0, -1), { sh: [-2, -14] }))); },
  'd-side-lying-external-rotation': () => { const b = side(0); return arcsS(b, v(15, .6, 3.3, 0, 14, .2), [...TOOL.dbR, { t: 'roll', p: [.24, .757, -.005], rad: .025, w: .1 }], { u: [1, .12, .05], f: [0, -.55, 1], th: [-1, 0, 0], sh: [0, 0] }, { u: [1, .12, .05], f: [0, .85, .55], th: [-1, 0, 0] }); },
  'd-prone-external-rotation-90': () => { const b = body([0, .531, -.35], 90); b.nk = -10; b.l = PL; b.rest = { u: [.7, -.5, .5], f: [-.45, -.75, .45], th: NEU, g: .4 }; b.props = [{ t: 'bench', h: .43, seat: .45, r: [0, 180, 0], p: [0, 0, -.6], back: 1.05 }, { t: 'pad', s: [.24, .05, .16], p: [-.27, .455, .165] }, { t: 'beam', a: [-.36, 0, .165], b: [-.36, .43, .165], sq: 1, w: .04 }]; return arcs(b, v(-35, .6, 3.4, 0, 16), TOOL.dbR, arm([1, .0, .0], [.0, -1, .08], PRO), arm([1, .0, .0], [0, .05, 1], PRO), { single: 1 }); },
  'd-seated-knee-supported-external-rotation': () => { const b = body([0, .53 - sink(20), 0], 20); b.sp = [14, 0, 0]; b.props = [{ t: 'bench', w: .3, p: [-.1, 0, -.1], seat: .5 }]; b.lr = { lR: { h: [.16, .432, .31], to: 5 }, lL: { h: [.24, 0, .42], to: 14 } }; const u = toE(b, [.17, .8, .36]), A = (f, th) => { const q = nrm(perp(f, u).map((x, i) => x * .92 - u[i] * .39)); return { u, f: q, th: perp(th, q) }; }; b.rest = thighHand; return arcs(b, v(-40, .75, 3.4, .1), TOOL.dbR, A([-1, -.05, .75], [.1, 1, -.1]), A([.1, 1, .1], [-1, .1, -.2]), { single: 1 }); },
  'd-lying-internal-rotation': () => { const b = side(0); return { ...mk(b, v(15, .6, 3.3, 0, 14, .2), [{ t: 'db', s: 'L' }], [{ aL: { u: [-.8, .04, .6], f: [.6, .02, .8], th: [.8, 0, -.6], sh: [0, 14] }, aR: { u: [1, -.05, .1], f: [1, -.1, .15], th: NEU, g: .2 } }, { aL: { u: [-.8, .04, .6], f: [.25, .9, .35], th: [.8, 0, -.6] } }], { side: 'L' }) }; },
  'd-prone-full-can': () => { const b = body([0, .751, -.3], 90); b.nk = -10; b.l = PL; b.props = [{ t: 'bench', h: .65, seat: .45, r: [0, 180, 0], p: [0, 0, -.55], back: .85 }]; return arcs(b, v(35, .65, 3.6, 0, 16), TOOL.db, arm([.18, -1, .0], [.12, -1, .02], NEU, { el: [0, 0, -1] }), arm([1, .02, .3], [1, .04, .3], [0, 1, 0], { sh: [0, -8], el: [0, -1, 0] })); },
  'd-cuban-press': () => { const b = stand(0), S = b.S; return mk(b, v(28, 1.1, 4.3), TOOL.db, two(FD0, arm([1, -.02, .08], [.02, -1, .12], PRO), arm([1, .0, .05], [.02, 1, .1], PRO), arm([.12, 1, .05], [.02, 1, .02], PRO, { sh: [4, 0] }))); },
  'd-overhead-carry': () => carry(),
  // ไหล่: ฟรีเวท
  'f-barbell-overhead-press': () => ohp(stand(0), v(30, 1.1, 4.5), TOOL.bar, { w: .3, z0: .15, y0: .02, el: [.3, -1, .35] }),
  'f-barbell-seated-overhead-press': () => { const b = sitBack(80); return ohp(b, v(35, .95, 4.1), [{ t: 'bar' }], { w: .3, z0: .16, y0: .04 }); },
  'f-barbell-push-press': () => ohp(stand(0), v(42, 1.05, 4.6), TOOL.bar, { w: .27, z0: .18, y0: .04, el: [.2, -1, .6], dip: 1 }),
  'f-barbell-z-press': () => ohp(longSit(), v(38, .6, 4, .2), [{ t: 'bar' }], { w: .27, z0: .15, el: [.3, -1, .35] }),
  'f-barbell-upright-row': () => upright(TOOL.bar, v(35, 1, 4), .34, .14, 1.08),
  'f-barbell-front-raise': () => arcs(stand(0), v(50, 1, 4), [{ t: 'bar', len: 1.5, plates: [.13] }], FR0, FR1),
  'f-plate-front-raise': () => mk(stand(0), v(45, 1, 3.8), [{ t: 'disc', on: 'x:d', rad: .155 }], [[28, 15], [60, 50], [92, 88]].map(([a, q]) => { const d = [.02, -cos(a * D), sin(a * D)], b = stand(0); return [...far(b, { h: add([.15, 1.333, -.034], d, .42), th: [0, sin(q * D), cos(q * D)], el: [1, -.6, -.3] }, d, 17).h.slice(1), q]; }).map(([y, z, q]) => ({ a: { h: [.17, y, z], th: [0, sin(q * D), cos(q * D)], el: [1, -.6, -.3] }, x: { d: [0, y, z, -q, -90, 0] } }))),
  'f-plate-steering-wheel': () => { const S = [], Z = far(stand(0), { h: [.17, 1.32, .4], th: [0, 1, 0], el: [1, -.7, 0] }, NEU, 27, { wm: 38 }).h[2]; for (const q of [0, 45, 0, -45]) { const c = .17 * cos(q * D), s = .17 * sin(q * D); S.push({ aR: { h: [c, 1.32 + s, Z], th: [-s, c, 0], el: [1, -.7, 0] }, aL: { h: [c, 1.32 - s, Z], th: [s, c, 0], el: [1, -.7, 0] }, x: { d: [0, 1.32, Z, 0, 90, q] } }); } return { ...mk(stand(0), v(28, 1.1, 3.6), [{ t: 'disc', on: 'x:d', rad: .155 }, { t: 'box', s: [.02, .26, .046], on: 'x:m', c: 'ac' }], S.map((k, i) => ({ ...k, x: { ...k.x, m: [0, 1.32, Z, 0, 0, -[0, 45, 0, -45][i]] } }))), mode: 'cycle', dur: 4 }; },
  'f-barbell-rear-delt-row': () => wideRow(stand(66, { dip: .05 }), v(35, .85, 4, .1, 14), TOOL.bar, { w: .38 }),
  'f-barbell-incline-rear-delt-row': () => wideRow(prone(38, .16, .5), v(145, .75, 4, 0, 14), [{ t: 'bar', len: 1.7, plates: [.13] }], { w: .38, h1: [.38, .76, .54] }),
  'f-landmine-half-kneeling-press': () => landmine(halfKneel(4), v(-55, .7, 4, .4), [-.17, .05, 1.7], [.19, .98, .2], arcTo([-.17, .05, 1.7], [.17, .98, .2], halfKneel(4), { th: [0, .74, -.68], el: [.4, -1, -.2] }), { x: 1, th: [0, .53, -.85], th1: [0, .74, -.68], el: [.4, -1, -.2] }),
  'f-landmine-standing-one-arm-press': () => landmine(split(12), v(-55, .95, 4.2, .4), [-.17, .05, 1.8], [.2, 1.26, .22], arcTo([-.17, .05, 1.8], [.17, 1.26, .22], split(12), { th: [0, .79, -.61], el: [.4, -1, -.2] }), { x: 1, th: [0, .61, -.79], th1: [0, .79, -.61], el: [.4, -1, -.2] }),
  'f-landmine-lateral-raise': () => { const b = stand(0, { w: .15 }), t0 = [-.35, -.2, .9], t1 = [-.55, -.45, .65], e0 = [.6, .1, -.6], e1 = [.1, .2, -1], at = (d, th, el) => far(b, { h: add(b.S, nrm(d), .35), th, el }, d, 22).h; return landmine(b, v(-20, .95, 4.1), [.7, .05, 1.15], at([-.12, -.5, .3], t0, e0), at([.5, -.06, .22], t1, e1), { x: 1, hm: at([.33, -.38, .28], [-.45, -.32, .8], e0), th: t0, th1: t1, el: e0, el1: e1 }); },
  'f-pike-push-up': () => pike(0, .06),
  'f-elevated-pike-push-up': () => pike(.5, .0),
  'f-wall-handstand-push-up': () => handstand(1),
  'f-wall-handstand-hold': () => handstand(0),
  'f-prone-y-raise': () => proneFloor([.55, -.14, 1], [.5, .3, 1], UP, [.55, -.1, 1]),
  'f-prone-t-raise': () => proneFloor([1, -.2, 0], [1, .12, 0], UP, [1, -.13, .02]),
  'f-inverted-row-high-elbow': () => invRow(),
  'f-barbell-shrug': () => shrug(stand(0), v(28, 1.05, 4), TOOL.bar, [.36, -1, .3], [.34, -1, .3], PRO),
  'f-behind-back-barbell-shrug': () => shrug(stand(0), v(150, 1.05, 4), TOOL.bar, [.12, -1, -.34], [.08, -1, -.3], PRO, { ret: -10 }),
  'f-trap-bar-shrug': () => shrug(stand(0), v(28, 1, 4), [{ t: 'trap' }], [.22, -1, .06], [.2, -1, .06], NEU),
  'f-overhead-barbell-shrug': () => shrug(stand(0), v(28, 1.15, 4.6), TOOL.bar, [.42, 1, .02], [.42, 1, .02], PRO),
  'f-incline-barbell-shrug': () => { const b = prone(38, .16, .5); return shrugP(b, v(145, .75, 4, 0, 14), [{ t: 'bar', len: 1.6, plates: [.13] }]); },
  'f-barbell-high-pull': () => { const b = body([0, .7, -.17], 45); b.l = { h: [.11, 0, -.03], to: 8 }; b.nk = -20; b.props = []; const r = mk(b, v(48, 1, 4.3), TOOL.bar, two({ ...far(b, { h: [.25, .75, .13], th: PRO, el: [1, 0, -.4] }, [0, -1, 0], 10), sh: [0, 0] }, far(body([0, .8, -.02], 8), { h: [.25, .95, .125], th: PRO, el: [1, 0, -.4], sh: [0, 0] }, [0, -1, 0], 38), { h: [.27, 1.24, .15], el: [1, .5, -.1], sh: [12, 0] })); Object.assign(r.k[1], { p: [0, .8, -.02], pr: 8, nk: 0, l: { h: [.11, 0, -.03] } }); r.k[0].l = r.k[1].l = { b: [.11, 0, .1], fp: 0, to: 8 }; Object.assign(r.k[2], { p: [0, .862, .02], pr: -4, l: { fp: -24 } }); const mb = body([0, .762, -.095], 26), md = { a: far(mb, { ...r.k[0].a, h: [.25, .6, .13] }, [0, -1, 0], 12), p: mb.p, pr: 26, nk: -10, l: r.k[0].l }; r.k.splice(1, 0, md); return r; },
  // หน้าแขน: เครื่อง/เคเบิล
  'm-cable-curl-straight-bar': () => curl(stand(0), low({ t: 'straight', len: .6 }), CF),
  'm-cable-curl-ez-bar': () => curl(stand(0), low({ t: 'straight', len: .3, bend: 1, lvl: 0, r: [180, 0, 0], o: [0, -.032, 0] }), { ...CF, kind: 'semi', lat: .07, lat2: .07 }),
  'm-cable-rope-hammer-curl': () => { const ks = [10, 42, 74, 102, 128].map((d, i) => { const h = hinge([.08, -1, .12 + .015 * i], d, 'neu', i ? -.2 : -.08), u = h.u, y = 1.333 + u[1] * .285 + h.f[1] * .315, z = -.034 + u[2] * .285 + h.f[2] * .315, e = nrm([0, y - .15, z - .5]), q = nrm(mv(h.th, e)); return { a: { ...h, th: nrm(mv(h.th, q.map(v => v * .5))) }, x: { c: [0, y - q[1] * .17, z - q[2] * .17] } }; }); return mk(stand(0), VC, [tower([0, 0, .6], 1.3), cab([0, .15, .5], 'x:c'), { t: 'rope', from: 'x:c', o: [0, 0, 0] }], ks); },
  'm-one-arm-cable-curl': () => curl(stand(0), uno([-.2, .15, .55], [-.2, 0, .65], 1.4), { single: 1 }),
  'm-bayesian-curl': () => curl(split(6), uno([-.22, .6, -.85], [-.22, 0, -.95], 1.5), { single: 1, u: [.1, -1, -.42], u2: [.1, -1, -.3], vw: v(-62, .95, 4, -.1) }),
  'm-high-cable-curl': () => { const b = stand(0); return mk(b, v(12, 1.1, 4.4), duo(1.1, 1.75, .0), two(arm([1, .05, .1], [1, .2, .1], [0, .1, -1], { el: [0, -1, 0] }), arm([1, .06, .12], [-.55, .95, .1], [0, .0, -1]))); },
  'm-seated-high-pulley-curl': () => { const b = pdBase(0); return curl(b, [tower([0, 0, 1.0], 2.2), cab([0, 2.05, .9], 'hands'), { t: 'straight', len: .6 }], { u: [.02, .1, 1], u2: [.02, .1, 1], d0: 10, d1: 116, lat: .02, vw: v(60, 1.05, 4.2, .3) }); },
  'm-lying-high-cable-curl': () => curl(lie(0), [tower([0, 0, -1.35], 2.1), { t: 'beam', a: [0, 2.05, -1.35], b: [0, 2.05, -.75], sq: 1 }, cab([0, 2.0, -.8], 'hands'), { t: 'straight', len: .6 }], { u: [.02, 1, .1], u2: [.02, 1, .1], d0: 8, d1: 125, lat: .02, vw: v(65, .85, 4.2, -.3) }),
  'm-lying-low-cable-curl': () => { const b = floorLie(); b.l = { h: [.14, .013, .74], to: 5, fp: 12 }; return curl(b, [tower([0, 0, 1.15], 1.3), cab([0, .12, 1.05], 'hands'), { t: 'straight', len: .6 }], { u: [.1, .34, 1], u2: [.1, .05, 1], d0: 9, d1: 132, vw: v(55, .4, 3.7, .2, 16) }); },
  'm-cable-preacher-curl': () => preacher([tower([0, 0, 1.15], 1.3), cab([0, .15, 1.05], 'hands'), { t: 'straight', len: .5 }]),
  'm-preacher-curl-machine': () => preacher([], { mach: 1 }),
  'm-seated-curl-machine-high-pad': () => preacher([], { mach: 1, high: 1 }),
  'm-iso-lateral-curl-machine': () => preacher([], { mach: 1, single: 'iso' }),
  'm-cable-concentration-curl': () => concentration(uno([-.1, .15, .95], [-.1, 0, 1.05], 1.3)),
  'm-incline-cable-curl': () => curl(thin(lie(52)), [{ ...tower([.42, 0, -1.05], 1.3), m: 1 }, { ...cab([-.4, .15, -.97], 'handR'), m: 1 }, { t: 'dhandle' }], { u: [.3, -1, -.12], u2: [.3, -1, .0], vw: v(62, .75, 3.9, -.2) }),
  'm-cable-drag-curl': () => drag(low({ t: 'straight', len: .6 }, .4)),
  'm-cable-reverse-curl': () => curl(stand(0), low({ t: 'straight', len: .6 }), { ...CF, kind: 'pro', d1: 122 }),
  'm-reverse-preacher-curl-machine': () => preacher([], { mach: 1, kind: 'pro', d1: 115 }),
  'm-cable-wrist-curl': () => forearm(low({ t: 'straight', len: .5 }, 1.05), { w0: 56, w1: -46 }),
  'm-cable-reverse-wrist-curl': () => forearm(low({ t: 'straight', len: .5 }, 1.05), { kind: 'pro' }),
  'm-smith-behind-back-wrist-curl': () => wrist(smithZ(-.225), { wx: 12, th: PRO }, { wx: -45 }, { u: [.1, -1, -.34], vw: v(140, .85, 3.4) }),
  'm-cable-pronation': () => twist(1, [tower([-.95, 0, .3], 1.4), cab([-.88, 1.05, .3], 'handR', { o: [0, .0, 0] })], -40),
  'm-cable-supination': () => twist(-1, [tower([.8, 0, .3], 1.4), cab([.73, 1.05, .3], 'handR')], -30),
  'm-cable-radial-deviation': () => deviate(uno([-.24, .15, -.7], [-.24, 0, -.8], 1.3), [0, -.54, 1], [0, .35, 1]),
  'm-cable-ulnar-deviation': () => deviate(uno([-.24, .15, .7], [-.24, 0, .8], 1.3), [0, .3, 1], [0, -.54, 1]),
  'm-wrist-roller-station': () => roller(PRO, 1),
  'm-gripper-machine': () => { const b = sit(4), S = b.S, u = nrm([.05, -1, .12]), f = nrm([-.02, -.12, 1]), y = S[1] + u[1] * .285 + f[1] * .3 - .012, z = S[2] + u[2] * .285 + f[2] * .3 + .02, g = q => ({ g: [0, y, z + q, 0, 0, 0] }); b.props.push({ t: 'beam', a: [0, 0, .7], b: [0, y - .1, .7], sq: 1 }, { t: 'beam', a: [0, y - .1, z - .12], b: [0, y - .1, .7], sq: 1 }, { t: 'pad', s: [.5, .05, .16], p: [0, y - .05, z - .16] }, { t: 'cyl', p: [0, y, z - .02], w: .52, rad: .013 }, { t: 'beam', a: [-.25, y, z - .02], b: [-.25, y, .7], w: .025, m: 1 }, { t: 'cyl', on: 'x:g', w: .46, rad: .013, c: 'ac' }, { t: 'beam', a: 'x:g', b: [0, y, .85], w: .008, c: 'cable' }, { t: 'stack', p: [0, 0, .85], r: [0, 180, 0], h: 1.1, lift: .08 }); const A = { u, f, th: perp(PRO, f) }; return mk(b, v(48, .75, 2.8, .25), [], [{ a: { ...A, g: .3 }, x: g(.095) }, { a: { g: 1 }, x: g(.02) }]); },
  // หน้าแขน: ดัมเบล
  'd-standing-supinating-curl': () => { const u = [.14, -1, 0], w = [.14, -1, .1], n = hinge(w, 55, 'neu', .1).th; return mk(stand(0), VC, TOOL.db, two(hinge(u, 8, 'neu', .1), hinge(w, 55, nrm([.8, n[1] * .6, n[2] * .6]), .08), hinge(w, 95, 'sup', .05), hinge([.14, -1, .16], 132, 'sup', .05))); },
  'd-seated-curl': () => curl(sit(0), TOOL.db, { u: [.34, -1, 0], u2: [.26, -1, .14], vw: v(38, .85, 3.4) }),
  'd-incline-curl': () => curl(thin(lie(52)), TOOL.db, { u: [.3, -1, .02], u2: [.3, -1, .08], lat2: .28, d1: 126, vw: v(58, .75, 3.5, -.1) }),
  'd-concentration-curl': () => concentration(TOOL.dbR),
  'd-incline-bench-preacher-curl': () => benchPreacher('sup'),
  'd-spider-curl': () => curl(prone(50, .24), TOOL.db, { u: [.08, -1, .02], u2: [.08, -1, .06], vw: v(62, .8, 3.6, .1) }),
  'd-lying-supine-curl': () => (b => { b.l = { h: [.17, .15, .42], to: 8 }; b.props.push({ t: 'box', s: [.62, .15, .36], p: [0, .075, .5] }); const r = curl(thin(b), TOOL.db, { u: [.42, -1, .12], u2: [.42, -1, .16], d0: 8, d1: 130, lat2: .45, vw: v(50, .65, 3.5, -.2, 12) }); r.k.forEach(k => k.a = tws(b, k.a, 5)); return r; })(lie(0, .58)),
  'd-drag-curl': () => { const r = drag(TOOL.db); r.k[0].a.h[0] = r.k[1].a.h[0] = .225; r.k[1].a.h[2] += .03; return r; },
  'd-wide-curl': () => curl(stand(0), TOOL.db, { u: [.14, -1, .14], u2: [.12, -1, .18], lat: .32, lat2: .5, vw: v(20, .95, 3.6) }),
  'd-waiter-curl': () => mk(stand(0), v(38, 1, 3.4), [{ t: 'dbv', o: [0, -.09, 0] }], two({ h: [.055, .92, .3], fd: [-.45, .05, 1], th: [1, 0, .45], g: .1, el: [.6, -1, -.5] }, { h: [.055, 1.28, .27], fd: [-.45, .25, .8], th: [1, 0, .5], el: [.5, -1, -.1] })),
  'd-hammer-curl': () => curl(stand(0), TOOL.db, { kind: 'neu', u: [.14, -1, 0] }),
  'd-cross-body-hammer-curl': () => curl({ ...stand(0), rest: arm([.22, -1, 0], [.2, -1, .06], NEU) }, TOOL.db, { kind: 'neu', u: [.2, -1, .03], u2: [.16, -1, .32], lat2: -.55, single: 1, d1: 122, vw: v(-25, .95, 3.5) }),
  'd-incline-hammer-curl': () => curl(thin(lie(52)), TOOL.db, { kind: 'neu', u: [.3, -1, .02], u2: [.3, -1, .08], lat2: .28, d1: 126, vw: v(58, .75, 3.5, -.1) }),
  'd-preacher-hammer-curl': () => benchPreacher('neu'),
  'd-zottman-curl': () => { const u = [.24, -1, .1], w = [.14, -1, .17], z = [.55, 0, .85]; return { ...mk(stand(0), VC, TOOL.db, two(hinge(u, 10, z, .22), hinge(w, 80, 'sup', .05), hinge(w, 128, 'sup', .05), hinge(w, 126, 'neu', .15), hinge(w, 122, 'pro', .22), hinge(w, 70, 'pro', .22), hinge(u, 14, [-.6, 0, .8], .22), hinge(u, 10, z, .22))), mode: 'cycle', dur: 6 }; },
  'd-reverse-curl': () => curl(stand(0), TOOL.db, { kind: [-.95, 0, .3], kind2: 'pro', d0: 12, d1: 118, u: [.17, -1, .2], u2: [.14, -1, .2], lat: .17, lat2: .22 }),
  'd-wrist-curl': () => forearm(TOOL.db, { fx: .12, w0: 56, w1: -46 }),
  'd-reverse-wrist-curl': () => forearm(TOOL.db, { kind: 'pro', fx: .28 }),
  'd-behind-back-wrist-curl': () => wrist(TOOL.db, { wx: 12, th: [-.95, 0, .3] }, { wx: -45 }, { u: [.14, -1, -.34], vw: v(140, .85, 3.2) }),
  'd-finger-curl': () => forearm(TOOL.db, { w0: 30, w1: -18, g0: .4, fx: .12 }),
  'd-pronation': () => forearm([{ t: 'db', s: 'R', len: .24, o: [.07, 0, 0] }], { single: 1, w0: 0, w1: 0, th0: [1, .15, 0], th1: [0, 1, 0] }),
  'd-supination': () => forearm([{ t: 'db', s: 'R', len: .24, o: [.07, 0, 0] }], { single: 1, fx: .12, w0: 0, w1: 0, th0: [-1, .1, 0], th1: [0, 1, 0] }),
  'd-radial-deviation': () => deviate([{ t: 'db', s: 'R', len: .2, o: [.04, 0, 0] }], [0, -.54, 1], [0, .35, 1]),
  'd-ulnar-deviation': () => deviate([{ t: 'db', s: 'R', len: .2, o: [-.04, 0, 0] }], [0, .3, 1], [0, -.54, 1]),
  'd-head-pinch-hold': () => { const u = [.24, -1, .0]; return hold(stand(0), v(28, .85, 3.6), ['R', 'L'].map(s => ({ t: 'db', s, rad: .036, r: [0, 90, 0], o: [0, .018, s === 'L' ? .12 : -.12] })), { a: { u, f: u, th: perp([0, 0, 1], u), g: .6 } }); },
  // หน้าแขน: ฟรีเวท
  'f-barbell-curl': () => curl(stand(0), TOOL.bar, CF),
  'f-ez-bar-curl': () => curl(stand(0), EZW, { kind: 'semi', lat: .17, lat2: .17 }),
  'f-wide-grip-barbell-curl': () => flat(curl(stand(0), TOOL.bar, { u: [.2, -1, 0], lat: .32, lat2: .32 })),
  'f-close-grip-ez-curl': () => curl(stand(0), EZC, { kind: 'semi', lat: -.1, lat2: -.13, d0: 10, u: [.05, -1, .14], u2: [.05, -1, .18] }),
  'f-drag-curl': () => drag(TOOL.bar),
  'f-strict-curl': () => { const b = body([0, .81, 0], -2); b.l = { h: [.11, 0, .1], to: 8 }; b.props = [{ t: 'box', s: [.84, 2.1, .06], p: [0, 1.05, -.17], c: 'wood' }]; return curl(b, TOOL.bar, { ...CF, vw: v(55, .95, 3.8) }); },
  'f-seated-barbell-curl': () => curl(sit(0), TOOL.bar, { u: [.1, -1, .08], d0: 72, u2: [.1, -1, .2], vw: v(42, .85, 3.6) }),
  'f-preacher-curl': () => preacher(EZC, { kind: 'semi', lat: -.05 }),
  'f-spider-curl': () => curl(prone(45, .26), EZC, { kind: 'semi', lat: -.1, lat2: -.1, u: [.05, -1, .02], u2: [.05, -1, .06], vw: v(62, .8, 3.7, .1) }),
  'f-reverse-curl': () => curl(stand(0), TOOL.bar, { ...CF, kind: 'pro', d1: 122 }),
  'f-reverse-preacher-curl': () => preacher(EZC, { kind: 'semip', d1: 112, lat: -.05 }),
  'f-thick-bar-curl': () => curl(stand(0), [{ t: 'bar' }, { t: 'cyl', on: 'hands', lvl: 1, w: 1.25, rad: .022 }], CF),
  'f-plate-curl': () => { const A = (y, z, th) => ({ h: [.17, y, z], th, el: [.4, -1, -.7] }); return mk(stand(0), v(45, .95, 3.5), [{ t: 'disc', on: 'x:d', rad: .155 }], [(([, y, z]) => ({ a: A(y, z, [0, .25, 1]), x: { d: [0, y, z, -14, -90, 0] } }))([.17, .73, .17]), { a: A(.98, .32, [0, .75, .65]), x: { d: [0, .98, .32, -49, -90, 0] } }, { a: A(1.24, .25, [0, .9, -.45]), x: { d: [0, 1.24, .25, -116, -90, 0] } }]); },
  'f-barbell-wrist-curl': () => forearm([{ t: 'bar', len: 1.3, plates: [.11] }], { w0: 56, w1: -46 }),
  'f-barbell-reverse-wrist-curl': () => forearm([{ t: 'bar', len: 1.3, plates: [.11] }], { kind: 'pro' }),
  'f-behind-back-wrist-curl': () => wrist(TOOL.bar, { wx: 12, th: PRO }, { wx: -45 }, { u: [.1, -1, -.34], vw: v(140, .85, 3.6) }),
  'f-barbell-finger-curl': () => forearm([{ t: 'bar', len: 1.3, plates: [.11] }], { w0: 30, w1: -12, g0: .4 }),
  'f-wrist-roller-flexion': () => roller(SUP),
  'f-wrist-roller-extension': () => roller(PRO),
  'f-plate-pinch': () => { const u = [.26, -1, .0]; return hold(stand(0), v(28, .85, 3.6), ['R', 'L'].map(s => ({ t: 'disc', on: 'hand' + s, r: [0, 0, 90], o: [0, .01, s === 'L' ? .13 : -.13], rad: .16, th: .026 })), { a: { u, f: u, th: perp([0, 0, 1], u), g: .36 } }); },
  'f-barbell-static-hold': () => { const u = [.08, -1, .3]; return hold(stand(0), v(28, .95, 4.1), [{ t: 'bar' }, { t: 'rack', z: -.02, w: .6, pins: .6, h: 1.7 }], { a: { u, f: u, th: PRO } }); },
  'f-suitcase-barbell-hold': () => { const b = stand(0), u = [.24, -1, .02]; return hold(b, v(-35, .85, 4.3), [{ t: 'bar', on: 'handR', lvl: 0, len: 1.7, plates: [.17] }, ...[.5, -.5].flatMap(z => [{ t: 'beam', a: [-.62, 0, z], b: [-.62, .85, z], sq: 1, w: .05 }, { t: 'beam', a: [-.62, .7, z], b: [-.18, .7, z], sq: 1, w: .03 }, { t: 'beam', a: [-.78, .034, z], b: [-.46, .034, z], sq: 1, w: .05 }])], { aR: { u, f: u, th: perp(NEU, u) }, aL: { u: [.3, -1, 0], f: [.28, -1, .1], th: NEU, g: .4 } }, RT); },
  // หลัง: ดึงลง
  'm-lat-pulldown-wide-pronated': () => pulldown({ w: .32, y1: .13, z1: .21, el1: [.8, -1, 0] }),
  'm-lat-pulldown-shoulder-pronated': () => pulldown({ w: .24, y1: .12, z1: .2, el1: [.4, -1, -.1] }),
  'm-lat-pulldown-supinated': () => pulldown({ w: .19, th: SUP, el0: [.4, -1, .6], el1: [.1, -1, .1], y1: .03, z1: .19, att: { t: 'straight', len: .7 } }),
  'm-lat-pulldown-close-neutral': () => pulldown({ w: .07, th: BK, el0: [.6, -1, .6], el1: [.3, -1, -.5], att: { t: 'vhandle', o: [0, .13, .02] }, lean1: -14, y1: .02, z1: .22, th1: [0, .6, -.8] }),
  'm-lat-pulldown-wide-neutral': () => pulldown({ w: .3, el1: [.45, -1, -.1], att: { t: 'vhandle', o: [0, .13, .02] }, y1: .09, z1: .21, th: [0, .3, -1], el0: [.8, -1, .3], th1: [0, .65, -.75] }),
  'm-lat-pulldown-dual-handle': () => pulldown({ w: .15, w1: .27, th: BK, th1: [0, 1, -.4], el0: [.6, -1, .4], el1: [.3, -1, -.1], y1: .03, z1: .2, att: { t: 'dhandle' }, props: [tower([0, 0, .7], 2.3), { t: 'beam', a: [0, 2.28, .7], b: [0, 2.28, .2], sq: 1 }, { ...cab([-.04, 2.22, .24], 'handR'), m: 1 }, { t: 'dhandle' }, { t: 'stack', p: [0, 0, .95], r: [0, 180, 0], h: 1.7, lift: .4 }] }),
  'm-single-arm-pulldown-seated': () => pulldown({ single: 1, w: .16, w1: .24, th: BK, th1: [0, 1, -.4], el0: [.4, -1, .4], el1: [.2, -1, -.1], y1: -.02, z1: .2, vw: v(-145, 1.15, 4.2, .1), props: [tower([0, 0, .7], 2.3), { t: 'beam', a: [0, 2.28, .7], b: [0, 2.28, .2], sq: 1 }, cab([-.04, 2.22, .24], 'handR'), { t: 'dhandle', s: 'R' }, { t: 'stack', p: [0, 0, .95], r: [0, 180, 0], h: 1.7, lift: .4 }] }),
  'm-half-kneeling-single-arm-pulldown': () => { const b = halfKneel(8); return pulldown({ b, single: 1, h0: [.17, b.S[1] + .4, b.S[2] + .42], w1: .22, y1: -.04, z1: .22, th: [0, .75, -.65], th1: [0, 1, -.35], el0: [.4, -1, 0], el1: [.2, -1, -.2], lean1: 0, vw: v(-125, .95, 4.4, .3), props: uno([-.17, 2.05, .95], [-.17, 0, 1.05], 2.15) }); },
  'm-kneeling-dual-cable-pulldown': () => pulldown({ b: kneel(2), w: .42, w1: .27, z0: .12, z1: .2, y1: -.02, th: [-.8, 0, -.6], th1: [-.3, 1, -.3], el1: [.35, -1, -.1], lean1: -5, vw: v(152, 1, 4.6), props: duo(.85, 2.1, .25, 2.2) }),
  'm-straight-arm-pulldown-bar': () => saEnd(straightArm(stand(40, { dip: .02 }), v(75, 1.05, 4.1, .2), front(2.1, 1.05, { t: 'straight', len: .6 }), hinge([.06, .64, .77], 14, 'pro'), hinge([.08, -1, .08], 14, 'pro', undefined, { sh: [-5, -6] }))),
  'm-straight-arm-pulldown-rope': () => saEnd(straightArm(stand(40, { dip: .02 }), v(75, 1.05, 4.1, .2), front(2.1, 1.05, { t: 'rope', o: [0, .1, .09] }), hinge([.02, .64, .77], 14, 'neu', -.1), hinge([.18, -1, -.1], 14, 'neu', .15, { sh: [-5, -8], th: [0, .45, 1] }))),
  'm-single-arm-straight-arm-pulldown': () => { const b = stand(40, { dip: .02 }); b.rest = { h: [.12, .68, .09], fd: [0, -1, .3], th: [-1, 0, 0], g: .3, el: [1, .2, -.4] }; const r = saEnd(straightArm(b, v(-75, 1.05, 4.1, .2), uno([-.17, 2.1, 1.05], [-.17, 0, 1.15], 2.2), hinge([.06, .64, .77], 14, 'neu'), hinge([.1, -1, -.1], 14, 'neu', undefined, { sh: [-5, -8] }), { single: 1 }), 18); r.k[1].aL = { h: [.16, .78, .1], el: [1, .1, -.6] }; return r; },
  'm-lying-cable-pullover': () => straightArm(lie(0), v(65, .65, 4, -.45, 10), [tower([0, 0, -1.75], 1.3), cab([0, .3, -1.65], 'hands'), { t: 'straight', len: .6 }], hinge([.05, .2, -1], 16, 'pro'), hinge([.05, .8, .62], 16, 'pro')),
  'm-pullover-machine': () => pulloverMachine(),
  'm-plate-loaded-iso-lat-pulldown': () => isoPull(PRO, 1),
  'm-lever-lat-pulldown': () => isoPull(BK, 0),
  'm-assisted-pull-up': () => assistedPull({ w: .33, th: PRO, el1: [1, -1, -.1] }),
  'm-assisted-chin-up': () => assistedPull({ w: .18, th: SUP, el1: [.15, -1, .3] }),
  'm-assisted-neutral-pull-up': () => assistedPull({ w: .22, th: BK, el1: [.4, -1, .2] }),
};
// องศาข้อมือสูงสุดของท่าที่จับของอิสระ (ด้ามเอียงในมือได้)
for (const [i, w] of Object.entries({'f-svend-press': 80, 'd-arnold-press': 36, 'f-plate-steering-wheel': 38, 'm-cable-face-pull': 36})) { const f = A[i]; A[i] = () => ({ ...f(), wm: w }); }
export const specs = ids => Object.fromEntries((ids || Object.keys(A)).filter(i => A[i]).map(i => [i, A[i]()]));
