// หมวดบอดี้เวท: ตัวเปล่า หรือสายยางอย่างเดียว ต่อยอดท่าทางจากไฟล์ท่าอื่นที่ตรวจแล้ว
const Q = typeof window !== 'undefined' && window.GYM_V ? '?v=' + window.GYM_V : '';
const [u, l, c] = await Promise.all([import('./anim_upper.js' + Q), import('./anim_lower.js' + Q), import('./anim_core.js' + Q)]), B = { ...c.A, ...u.A, ...l.A };
// สายยาง = เส้นเดียวผ่านจุดต่าง ๆ (ดู band.js) พิกัด v = ตำแหน่งในท่ายืนตรง ข้างขวาคือ -x
const band = (...w) => ({ t: 'band', w }), G = { t: 'dhandle' }, MAT = { t: 'mat' }, door = (x, z) => ({ t: 'box', s: [.1, 2.1, .05], p: [x, 1.05, z], c: 'wood' });
const mir = q => ({ ...q, b: q.b.replace(/R$/, 'L'), v: [-q.v[0], q.v[1], q.v[2]] }), both = a => [...a, ...a.map(mir).reverse()], on = (b, ...p) => p.map(v => ({ b, v }));
const SOLE = on('footR', [-.165, .02, .026], [-.142, -.006, .03], [-.1, -.008, .036], [-.06, -.008, .036], [-.035, .004, .034]), BACK = on('chest', [-.17, 1.12, .015], [-.17, 1.13, -.06], [-.122, 1.152, -.135], [-.04, 1.165, -.142]), HAM = on('shankR', [-.13, .4, -.03], [-.105, .4, -.09], [-.07, .4, -.103], [-.03, .4, -.075]), HEEL = on('shankR', [-.128, .1, -.04], [-.11, .1, -.09], [-.086, .1, -.102], [-.05, .1, -.07]);
const HH = p => band('handR', ...p, 'handL');
const get = (id, props, k) => () => { const s = B[id](); s.props = typeof props === 'function' ? props(s.props) : props; if (k) s.k = k(s.k) || s.k; return s; };
const feet = id => get(id, [G, HH(both(SOLE))]), foot1 = (id, s = 'R') => get(id, [G, HH(s === 'R' ? SOLE : SOLE.map(mir).reverse())]); // เหยียบสายยางสองเท้า / เท้าเดียว
const keepMat = p => p.filter(x => x.t === 'mat');
// สายเคเบิล -> สายยางคล้องประตู
const wall = (id, k) => get(id, p => { const T = p.find(x => x.t === 'tower').p; return p.flatMap(x => { if (x.t === 'tower') return [door(x.p[0], x.p[2])]; if (x.t === 'cable') { const a = [T[0], x.from[1], T[2]]; return x.to === 'hands' ? [HH([a])] : [band(x.to, a)]; } if (x.t === 'mat' || x.t === 'dhandle') return [x]; if (x.t === 'rope' || x.t === 'straight') return [G]; return []; }); }, k);
const back = id => get(id, [G, HH(both(BACK))]); // คล้องหลังลอดรักแร้
// good morning: สายคล้องบ่า มือจับสายหน้าอก (คิดตำแหน่งมือบนแนวสายจากท่าลำตัว)
const SHO = on('chest', [-.085, 1.325, .06], [-.088, 1.378, .012], [-.082, 1.396, -.045], [-.045, 1.402, -.102]), GMW = [...[...SOLE].reverse(), 'handR', ...SHO, ...SHO.map(mir).reverse(), 'handL', ...SOLE.map(mir)];
const gmHands = f => { const a = f.pr * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = (y, z) => [f.p[1] + y * c - z * s, f.p[2] + y * s + z * c], [sy, sz] = w(.5, .08), l = Math.hypot(sy, .05 - sz); let y = sy - .2 * sy / l, z = sz + .2 * (.05 - sz) / l; const F = -(y - f.p[1]) * s + (z - f.p[2]) * c, d = Math.max(0, .17 - F); y -= d * s; z += d * c; const q = { ...f, a: { h: [.105, y, z], th: [0, sy - y, sz - z], el: [.7, -1, -.2], g: 1 } }; delete q.aR; delete q.aL; return q; };
const REST = { h: null, el: null, u: [.12, -1, .02], f: [.07, -1, .1], th: [0, .1, 1], g: .15 };
const clean = a => { const o = { ...REST }; delete o.h; delete o.el; return o; };
const hang = id => get(id, keepMat, k => k.map(f => { const q = { ...f }; delete q.aR; delete q.aL; q.a = clean(); return q; })); // ปล่อยแขนข้างตัว
const clasp = id => get(id, keepMat); // ประสานมือหน้าอก
const v = (yaw, y, d, z = 0, pitch = 8) => ({ yaw, pitch, at: [0, y, z], d }), mk = (first, view, props, k, o) => () => ({ first, view, props, k: JSON.parse(JSON.stringify(k)), ...o });
const PU = B['f-push-up']().k[0], PV = B['f-push-up']().view, GB = B['f-glute-bridge']().k, SUP = GB[0], TOPB = GB.at(-1), FLOOR = SUP.a;
const STAND = { p: [0, .815, 0], pr: 0, l: { h: [.1, 0, -.03], to: 8 }, a: clean() }, SEAT = { p: [0, .1, 0], pr: 0, l: { t: [.12, -.02, 1], s: [.12, -.06, 1], fp: 0 } };
const PR = B['f-prone-t-raise']().k[0], loopK = { t: 'band', on: 'knee' }, loopA = { t: 'band', on: 'ankle' };
const legsUp = (y, s = y) => ({ l: { t: [.05, y, 1], s: [.05, s, 1], fp: -25 } });
export const A = {
  // แขน
  'b-band-curl': feet('d-standing-supinating-curl'), 'b-band-hammer-curl': feet('d-hammer-curl'), 'b-band-wide-curl': feet('d-wide-curl'), 'b-band-drag-curl': feet('d-drag-curl'), 'b-band-cross-body-curl': get('d-cross-body-hammer-curl', [{ t: 'dhandle', s: 'R' }, band('handR', ...SOLE)]), 'b-band-reverse-curl': feet('d-reverse-curl'), 'b-band-behind-back-wrist-curl': feet('d-behind-back-wrist-curl'),
  'b-band-pushdown': wall('m-cable-pushdown-rope'), 'b-band-overhead-extension': wall('m-cable-overhead-rope-extension'), 'b-band-kickback': feet('d-bent-over-two-arm-kickback'),
  // ไหล่ บ่า
  'b-band-shoulder-press': feet('d-standing-shoulder-press'), 'b-band-lateral-raise': feet('d-lateral-raise'), 'b-band-front-raise': feet('d-front-raise'), 'b-band-upright-row': feet('d-upright-row'), 'b-band-shrug': feet('d-shrug'), 'b-band-bent-over-reverse-fly': feet('d-bent-over-reverse-fly'),
  'b-band-face-pull': wall('m-cable-face-pull'), 'b-band-external-rotation': wall('m-cable-external-rotation'), 'b-band-internal-rotation': wall('m-cable-internal-rotation'), 'b-band-pull-apart': get('m-cable-reverse-fly', [G, band('handR', 'handL')]),
  // หลัง
  'b-band-bent-over-row': feet('d-bent-over-row'), 'b-band-standing-row': wall('m-standing-single-arm-cable-row'), 'b-band-half-kneeling-pulldown': wall('m-half-kneeling-single-arm-pulldown'), 'b-band-straight-arm-pulldown': wall('m-straight-arm-pulldown-rope'),
  'b-band-seated-row': mk('con', v(52, .45, 3, .3, 12), [MAT, G, HH(both(SOLE))], [{ ...SEAT, a: { h: [.13, .5, .47], th: [0, 1, 0], el: [.5, -1, -.2] } }, { a: { h: [.2, .38, .1], el: [.4, -.3, -1], sh: [0, -14] } }]),
  'b-band-overhead-pulldown': mk('con', v(160, 1.1, 4), [G, band('handR', 'handL')], [{ ...STAND, a: { h: [.24, 1.84, .08], th: [-1, 0, 0], el: [1, -.2, .2], sh: [8, 0] } }, { a: { h: [.46, 1.36, .19], th: [-1, .2, 0], el: [.8, -1, -.3], sh: [-4, -10] } }]),
  'b-prone-lat-pull': mk('con', v(120, .3, 3.2, .1, 20), [MAT], [{ ...PR, sp: [-12, 0, 0], a: { u: [.25, .12, 1], f: [.12, .1, 1], th: [-.2, 1, 0], g: .3, el: [1, 0, 0] } }, { sp: [-14, 0, 0], a: { u: [1, .12, -.35], f: [.12, .1, 1], th: [-.2, 1, 0], sh: [-4, -12] } }]),
  // อก
  'b-band-chest-press': back('m-cable-standing-press'), 'b-band-chest-fly': back('m-cable-crossover-mid'), 'b-band-push-up': get('f-push-up', [{ t: 'band', w: [{ h: 'handR', d: [0, 0], y: -.004 }, { h: 'handR', d: [.06, -.05], y: 0 }, ...both(BACK), { h: 'handL', d: [-.06, -.05], y: 0 }, { h: 'handL', d: [0, 0], y: -.004 }] }]), 'b-band-low-to-high-fly': foot1('m-cable-fly-low-to-high', 'L'),
  // แกนกลาง
  'b-band-pallof-press': wall('m-cable-pallof-press'), 'b-band-woodchop': wall('m-cable-woodchop-high-to-low'), 'b-band-side-bend': get('d-side-bend', [{ t: 'dhandle', s: 'R' }, band('handR', ...SOLE)]), 'b-sit-up': clasp('d-sit-up'), 'b-v-up': clasp('d-v-up'), 'b-russian-twist': clasp('d-russian-twist'),
  'b-lying-leg-raise': mk('con', v(62, .4, 3.4, .2, 12), [MAT], [{ p: SUP.p, pr: SUP.pr, a: FLOOR, ...legsUp(.04) }, { l: { t: [.05, 1, .12], s: [.05, 1, .12], fp: -20 } }]),
  'b-flutter-kick': mk('con', v(62, .3, 3.4, .2, 12), [MAT], [{ p: SUP.p, pr: SUP.pr, nk: 18, a: FLOOR, lR: legsUp(.1).l, lL: legsUp(.45).l }, { lR: legsUp(.45).l, lL: legsUp(.1).l }], { mode: 'cycle', dur: 1.6 }),
  'b-mountain-climber': mk('con', PV, [], [{ ...PU, l: undefined, lR: PU.l, lL: { b: [.09, .05, .62], fp: -60, kn: [.1, -.2, 1] } }, { lR: { b: [.09, .05, .62], fp: -60, kn: [.1, -.2, 1] }, lL: PU.l }], { mode: 'cycle', dur: 1.8 }),
  'b-plank-shoulder-tap': mk('con', { ...PV, yaw: 35 }, [], [{ ...PU, l: { ...PU.l, b: [.17, 0, 0] }, a: undefined, aR: PU.a, aL: PU.a }, { aR: { ...PU.a, h: [-.05, .47, 1.25], fd: [-1, .35, .1], th: [0, .2, 1], el: [.6, -1, 0] } }, { aR: PU.a }, { aL: { ...PU.a, h: [-.05, .47, 1.25], fd: [-1, .35, .1], th: [0, .2, 1], el: [.6, -1, 0] } }], { mode: 'cycle', dur: 4 }),
  // ขา ก้น
  'b-forward-lunge': hang('d-forward-lunge'), 'b-reverse-lunge': hang('d-reverse-lunge'), 'b-split-squat': hang('d-split-squat'), 'b-walking-lunge': hang('d-walking-lunge'), 'b-lateral-lunge': clasp('d-lateral-lunge'), 'b-sumo-squat': clasp('d-sumo-squat'), 'b-good-morning': clasp('d-good-morning'),
  'b-calf-raise': mk('con', v(60, .7, 3.8), [], [{ ...STAND, l: { b: [.09, 0, .09], fp: 0, to: 5 } }, { p: [0, .885, .02], l: { fp: -40 } }]),
  'b-single-leg-calf-raise': mk('con', v(60, .7, 3.8), [], [{ ...STAND, p: [.07, .815, 0], l: undefined, lR: { b: [.05, 0, .09], fp: 0, to: 5 }, lL: { t: [.02, -1, .12], s: [.02, -.45, -1], fp: -20 } }, { p: [.07, .885, .02], lR: { fp: -40 } }]),
  'b-hamstring-walkout': mk('ecc', v(62, .3, 3.4, .3, 12), [MAT], [{ p: TOPB.p, pr: TOPB.pr, nk: TOPB.nk, a: FLOOR, l: { h: [.12, 0, .4], to: 5, fp: 0, kn: [.1, 1, .2] } }, { p: [0, .26, -.07], pr: -104, l: { h: [.12, .0, .66], fp: 28 } }]),
  'b-band-squat': feet('d-front-squat'), 'b-band-split-squat': get('d-split-squat', [G, HH(SOLE)]), 'b-band-romanian-deadlift': feet('d-romanian-deadlift'), 'b-band-good-morning': get('d-good-morning', [{ ...band(...both([...SOLE].reverse())), loop: 1, bare: 1 }].map(x => (x.w = GMW, x)), k => k.map(gmHands)), 'b-band-pull-through': wall('m-cable-pull-through'),
  'b-band-glute-bridge': get('f-glute-bridge', [MAT, loopK]), 'b-band-clamshell': get('f-clamshell', p => [...p, loopK]), 'b-band-fire-hydrant': get('f-fire-hydrant', p => [...keepMat(p), loopK]), 'b-band-side-lying-abduction': get('f-side-lying-hip-abduction', p => [...keepMat(p), loopA]),
  'b-band-standing-abduction': get('f-standing-hip-abduction', [loopA], k => k.map(f => ({ ...f, aL: f.aR }))),
  'b-band-lying-leg-curl': mk('con', v(70, .35, 3.4, -.1, 12), [MAT, door(0, -1.6), band([0, .12, -1.6], ...both(HEEL), [0, .12, -1.6])], [{ ...PR, a: { u: [.75, -.1, 1], f: [-.6, .02, .8], th: [-.8, 0, -.6], g: 0, el: [1, 0, 0] }, l: { t: [.08, -.05, -1], s: [.06, .0, -1], fp: -30 } }, { l: { t: [.08, -.05, -1], s: [.06, 1, -.15], fp: 5 } }]),
  'b-band-lateral-walk': mk('con', v(20, .7, 4), [loopK], [{ p: [0, .68, -.08], pr: 22, l: undefined, lR: { h: [.16, 0, -.03], to: 8, fp: 0 }, lL: { h: [.16, 0, -.03], to: 8, fp: 0 }, a: { h: [.05, 1.12, .3], th: [0, .7, -.7], el: [.5, -1, .1], g: .5 } }, { p: [-.05, .68, -.08], lL: { h: [.28, .05, -.03] } }, { p: [.09, .68, -.08], lL: { h: [.36, 0, -.03] } }, { p: [.12, .68, -.08], lR: { h: [.02, .05, -.03] } }, { p: [.1, .68, -.08], lR: { h: [-.02, 0, -.03] } }, { p: [.02, .68, -.08], lR: { h: [.08, .05, -.03] } }, { p: [-.0, .68, -.08], lR: { h: [.16, 0, -.03] } }], { mode: 'cycle', dur: 4 }),
  // คอ: ใช้มือต้าน คอไม่ขยับ
  'b-neck-front-hold': mk('con', v(50, 1.45, 2.3), [], [{ ...STAND, a: { h: [.045, 1.62, .13], fd: [-.8, .6, -.1], th: [0, .3, -1], el: [1, -.8, .2], g: .05 } }, {}], { mode: 'hold' }),
  'b-neck-back-hold': mk('con', v(140, 1.45, 2.3), [], [{ ...STAND, a: { h: [.05, 1.6, -.13], fd: [-1, .25, 0], th: [0, -1, 0], el: [1, .2, .1], g: .15 } }, {}], { mode: 'hold' }),
  'b-neck-side-hold': mk('con', v(-25, 1.45, 2.3), [], [{ ...STAND, a: undefined, aL: clean(), aR: { h: [.1, 1.6, .02], fd: [-.1, 1, -.1], th: [0, 0, -1], el: [1, -.8, .2], g: .05 } }, {}], { mode: 'hold', side: 'R' }),
  // ท่าเดิมที่เคยถือแผ่นน้ำหนัก: ทำตัวเปล่า
  'f-curtsy-lunge': clasp('f-curtsy-lunge'), 'f-cossack-squat': clasp('f-cossack-squat'), 'f-single-leg-romanian-deadlift': hang('f-single-leg-romanian-deadlift'),
  'f-spanish-squat': get('f-spanish-squat', () => [door(0, .95), band([0, .42, .95], ...both(HAM), [0, .42, .95])]),
};
for (const i in A) { const f = A[i]; A[i] = () => { const s = f(); s.k = s.k.map(q => Object.fromEntries(Object.entries(q).filter(([, x]) => x !== undefined))); return s; }; }
export const specs = ids => Object.fromEntries((ids || Object.keys(A)).filter(i => A[i]).map(i => [i, A[i]()]));
