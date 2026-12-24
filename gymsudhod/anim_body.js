// หมวดบอดี้เวท: ตัวเปล่า หรือสายยางอย่างเดียว ต่อยอดท่าทางจากไฟล์ท่าอื่นที่ตรวจแล้ว
const Q = typeof window !== 'undefined' && window.GYM_V ? '?v=' + window.GYM_V : '';
const [u, l, c] = await Promise.all([import('./anim_upper.js' + Q), import('./anim_lower.js' + Q), import('./anim_core.js' + Q)]), B = { ...c.A, ...u.A, ...l.A };
const band = (a, b, m = 1) => ({ t: 'band', a, b, ...(m ? { m: 1 } : {}) }), G = { t: 'dhandle' }, MAT = { t: 'mat' }, door = (x, z) => ({ t: 'box', s: [.1, 2.1, .05], p: [x, 1.05, z], c: 'wood' });
const get = (id, props, k) => () => { const s = B[id](); s.props = typeof props === 'function' ? props(s.props) : props; if (k) s.k = k(s.k) || s.k; return s; };
const feet = id => get(id, [G, band('footR', 'handR')]); // เหยียบสายยาง
const keepMat = p => p.filter(x => x.t === 'mat');
// สายเคเบิล -> สายยางคล้องขอบประตู
const wall = (id, k) => get(id, p => p.flatMap(x => { if (x.t === 'tower') return [{ ...door(x.p[0], x.p[2]), ...(x.m ? { m: 1 } : {}) }]; if (x.t === 'cable') return x.to === 'hands' ? [band(x.from, 'handR', 0), band(x.from, 'handL', 0)] : [band(x.from, x.to, x.m || 0)]; if (x.t === 'mat' || x.t === 'dhandle') return [x]; if (x.t === 'rope' || x.t === 'straight') return [G]; return []; }), k);
const back = id => get(id, [G, band([.17, 1.2, -.13], [-.17, 1.2, -.13], 0), band([.17, 1.2, -.13], [.21, 1.18, -.02]), band([.21, 1.18, -.02], 'handR')]); // คล้องหลัง
const REST = { h: null, el: null, u: [.12, -1, .02], f: [.07, -1, .1], th: [0, .1, 1], g: .15 };
const clean = a => { const o = { ...REST }; delete o.h; delete o.el; return o; };
const hang = id => get(id, keepMat, k => k.map(f => { const q = { ...f }; delete q.aR; delete q.aL; q.a = clean(); return q; })); // ปล่อยแขนข้างตัว
const clasp = id => get(id, keepMat); // ประสานมือหน้าอก
const v = (yaw, y, d, z = 0, pitch = 8) => ({ yaw, pitch, at: [0, y, z], d }), mk = (first, view, props, k, o) => () => ({ first, view, props, k: JSON.parse(JSON.stringify(k)), ...o });
const PU = B['f-push-up']().k[0], PV = B['f-push-up']().view, GB = B['f-glute-bridge']().k, SUP = GB[0], TOPB = GB.at(-1), FLOOR = SUP.a;
const STAND = { p: [0, .815, 0], pr: 0, l: { h: [.1, 0, -.03], to: 8 }, a: clean() }, SEAT = { p: [0, .1, 0], pr: 0, l: { t: [.12, -.02, 1], s: [.12, -.06, 1], fp: 0 } };
const PR = B['f-prone-t-raise']().k[0], loopK = band('kneeR', 'kneeL', 0), loopA = band('ankleR', 'ankleL', 0);
const legsUp = (y, s = y) => ({ l: { t: [.05, y, 1], s: [.05, s, 1], fp: -25 } });
export const A = {
  // แขน
  'b-band-curl': feet('d-standing-supinating-curl'), 'b-band-hammer-curl': feet('d-hammer-curl'), 'b-band-wide-curl': feet('d-wide-curl'), 'b-band-drag-curl': feet('d-drag-curl'), 'b-band-cross-body-curl': feet('d-cross-body-hammer-curl'), 'b-band-reverse-curl': feet('d-reverse-curl'), 'b-band-behind-back-wrist-curl': feet('d-behind-back-wrist-curl'),
  'b-band-pushdown': wall('m-cable-pushdown-rope'), 'b-band-overhead-extension': wall('m-cable-overhead-rope-extension'), 'b-band-kickback': feet('d-bent-over-two-arm-kickback'),
  // ไหล่ บ่า
  'b-band-shoulder-press': feet('d-standing-shoulder-press'), 'b-band-lateral-raise': feet('d-lateral-raise'), 'b-band-front-raise': feet('d-front-raise'), 'b-band-upright-row': feet('d-upright-row'), 'b-band-shrug': feet('d-shrug'), 'b-band-bent-over-reverse-fly': feet('d-bent-over-reverse-fly'),
  'b-band-face-pull': wall('m-cable-face-pull'), 'b-band-external-rotation': wall('m-cable-external-rotation'), 'b-band-internal-rotation': wall('m-cable-internal-rotation'), 'b-band-pull-apart': get('m-cable-reverse-fly', [G, band('handR', 'handL', 0)]),
  // หลัง
  'b-band-bent-over-row': feet('d-bent-over-row'), 'b-band-standing-row': wall('m-standing-single-arm-cable-row'), 'b-band-half-kneeling-pulldown': wall('m-half-kneeling-single-arm-pulldown'), 'b-band-straight-arm-pulldown': wall('m-straight-arm-pulldown-rope'),
  'b-band-seated-row': mk('con', v(52, .45, 3, .3, 12), [MAT, G, band('footR', 'handR')], [{ ...SEAT, a: { h: [.13, .5, .47], th: [0, 1, 0], el: [.5, -1, -.2] } }, { a: { h: [.2, .38, .1], el: [.4, -.3, -1], sh: [0, -14] } }]),
  'b-band-overhead-pulldown': mk('con', v(160, 1.1, 4), [G, band('handR', 'handL', 0)], [{ ...STAND, a: { h: [.24, 1.84, .08], th: [-1, 0, 0], el: [1, -.2, .2], sh: [8, 0] } }, { a: { h: [.46, 1.36, .19], th: [-1, .2, 0], el: [.8, -1, -.3], sh: [-4, -10] } }]),
  'b-prone-lat-pull': mk('con', v(120, .3, 3.2, .1, 20), [MAT], [{ ...PR, sp: [-12, 0, 0], a: { u: [.25, .12, 1], f: [.12, .1, 1], th: [-.2, 1, 0], g: .3, el: [1, 0, 0] } }, { sp: [-14, 0, 0], a: { u: [1, .12, -.35], f: [.12, .1, 1], th: [-.2, 1, 0], sh: [-4, -12] } }]),
  // อก
  'b-band-chest-press': back('m-cable-standing-press'), 'b-band-chest-fly': back('m-cable-crossover-mid'), 'b-band-push-up': get('f-push-up', [band('handR', 'traps')]), 'b-band-low-to-high-fly': feet('m-cable-fly-low-to-high'),
  // แกนกลาง
  'b-band-pallof-press': wall('m-cable-pallof-press'), 'b-band-woodchop': wall('m-cable-woodchop-high-to-low'), 'b-band-side-bend': feet('d-side-bend'), 'b-sit-up': clasp('d-sit-up'), 'b-v-up': clasp('d-v-up'), 'b-russian-twist': clasp('d-russian-twist'),
  'b-lying-leg-raise': mk('con', v(62, .4, 3.4, .2, 12), [MAT], [{ p: SUP.p, pr: SUP.pr, a: FLOOR, ...legsUp(.04) }, { l: { t: [.05, 1, .12], s: [.05, 1, .12], fp: -20 } }]),
  'b-flutter-kick': mk('con', v(62, .3, 3.4, .2, 12), [MAT], [{ p: SUP.p, pr: SUP.pr, nk: 18, a: FLOOR, lR: legsUp(.1).l, lL: legsUp(.45).l }, { lR: legsUp(.45).l, lL: legsUp(.1).l }], { mode: 'cycle', dur: 1.6 }),
  'b-mountain-climber': mk('con', PV, [], [{ ...PU, l: undefined, lR: PU.l, lL: { b: [.09, .05, .62], fp: -60, kn: [.1, -.2, 1] } }, { lR: { b: [.09, .05, .62], fp: -60, kn: [.1, -.2, 1] }, lL: PU.l }], { mode: 'cycle', dur: 1.8 }),
  'b-plank-shoulder-tap': mk('con', { ...PV, yaw: 35 }, [], [{ ...PU, l: { ...PU.l, b: [.17, 0, 0] }, a: undefined, aR: PU.a, aL: PU.a }, { aR: { ...PU.a, h: [-.05, .47, 1.25], fd: [-1, .35, .1], th: [0, .2, 1], el: [.6, -1, 0] } }, { aR: PU.a }, { aL: { ...PU.a, h: [-.05, .47, 1.25], fd: [-1, .35, .1], th: [0, .2, 1], el: [.6, -1, 0] } }], { mode: 'cycle', dur: 4 }),
  // ขา ก้น
  'b-forward-lunge': hang('d-forward-lunge'), 'b-reverse-lunge': hang('d-reverse-lunge'), 'b-split-squat': hang('d-split-squat'), 'b-walking-lunge': hang('d-walking-lunge'), 'b-lateral-lunge': clasp('d-lateral-lunge'), 'b-sumo-squat': clasp('d-sumo-squat'), 'b-good-morning': clasp('d-good-morning'),
  'b-calf-raise': mk('con', v(60, .7, 3.8), [], [{ ...STAND, l: { b: [.09, 0, .09], fp: 0, to: 5 } }, { p: [0, .885, .02], l: { fp: -40 } }]),
  'b-single-leg-calf-raise': mk('con', v(60, .7, 3.8), [], [{ ...STAND, p: [.07, .815, 0], l: undefined, lR: { b: [.05, 0, .09], fp: 0, to: 5 }, lL: { t: [.02, -1, .12], s: [.02, -.45, -1], fp: -20 } }, { p: [.07, .885, .02], lR: { fp: -40 } }]),
  'b-hamstring-walkout': mk('ecc', v(62, .3, 3.4, .3, 12), [MAT], [{ p: TOPB.p, pr: TOPB.pr, nk: TOPB.nk, a: FLOOR, l: { h: [.12, 0, .4], to: 5, fp: 0, kn: [.1, 1, .2] } }, { p: [0, .26, -.07], pr: -104, l: { h: [.12, .0, .66], fp: 28 } }]),
  'b-band-squat': feet('d-front-squat'), 'b-band-split-squat': get('d-split-squat', [G, band('footR', 'handR', 0), band('footR', 'handL', 0)]), 'b-band-romanian-deadlift': feet('d-romanian-deadlift'), 'b-band-good-morning': get('d-good-morning', [band('footR', 'traps')]), 'b-band-pull-through': wall('m-cable-pull-through'),
  'b-band-glute-bridge': get('f-glute-bridge', [MAT, loopK]), 'b-band-clamshell': get('f-clamshell', p => [...p, loopK]), 'b-band-fire-hydrant': get('f-fire-hydrant', p => [...keepMat(p), loopK]), 'b-band-side-lying-abduction': get('f-side-lying-hip-abduction', p => [...keepMat(p), loopA]),
  'b-band-standing-abduction': get('f-standing-hip-abduction', [loopA], k => k.map(f => ({ ...f, aL: f.aR }))),
  'b-band-lying-leg-curl': mk('con', v(70, .35, 3.4, -.1, 12), [MAT, door(0, -1.6), band([0, .12, -1.57], 'ankleR')], [{ ...PR, a: { u: [.75, -.1, 1], f: [-.6, .02, .8], th: [-.8, 0, -.6], g: 0, el: [1, 0, 0] }, l: { t: [.08, -.05, -1], s: [.06, .0, -1], fp: -30 } }, { l: { t: [.08, -.05, -1], s: [.06, 1, -.15], fp: 5 } }]),
  'b-band-lateral-walk': mk('con', v(20, .7, 4), [loopK], [{ p: [0, .68, -.08], pr: 22, l: undefined, lR: { h: [.16, 0, -.03], to: 8, fp: 0 }, lL: { h: [.16, 0, -.03], to: 8, fp: 0 }, a: { h: [.05, 1.12, .3], th: [0, .7, -.7], el: [.5, -1, .1], g: .5 } }, { p: [-.05, .68, -.08], lL: { h: [.28, .05, -.03] } }, { p: [.09, .68, -.08], lL: { h: [.36, 0, -.03] } }, { p: [.12, .68, -.08], lR: { h: [.02, .05, -.03] } }, { p: [.1, .68, -.08], lR: { h: [-.02, 0, -.03] } }, { p: [.02, .68, -.08], lR: { h: [.08, .05, -.03] } }, { p: [-.0, .68, -.08], lR: { h: [.16, 0, -.03] } }], { mode: 'cycle', dur: 4 }),
  // คอ: ใช้มือต้าน คอไม่ขยับ
  'b-neck-front-hold': mk('con', v(50, 1.45, 2.3), [], [{ ...STAND, a: { h: [.045, 1.62, .13], fd: [-.8, .6, -.1], th: [0, .3, -1], el: [1, -.8, .2], g: .05 } }, {}], { mode: 'hold' }),
  'b-neck-back-hold': mk('con', v(140, 1.45, 2.3), [], [{ ...STAND, a: { h: [.05, 1.6, -.13], fd: [-1, .25, 0], th: [0, -1, 0], el: [1, .2, .1], g: .15 } }, {}], { mode: 'hold' }),
  'b-neck-side-hold': mk('con', v(-25, 1.45, 2.3), [], [{ ...STAND, a: undefined, aL: clean(), aR: { h: [.1, 1.6, .02], fd: [-.1, 1, -.1], th: [0, 0, -1], el: [1, -.8, .2], g: .05 } }, {}], { mode: 'hold', side: 'R' }),
  // ท่าเดิมที่เคยถือแผ่นน้ำหนัก: ทำตัวเปล่า
  'f-curtsy-lunge': clasp('f-curtsy-lunge'), 'f-cossack-squat': clasp('f-cossack-squat'), 'f-single-leg-romanian-deadlift': hang('f-single-leg-romanian-deadlift'),
  'f-spanish-squat': get('f-spanish-squat', p => [door(0, .95), ...p.filter(x => x.t === 'band')]),
};
for (const i in A) { const f = A[i]; A[i] = () => { const s = f(); s.k = s.k.map(q => Object.fromEntries(Object.entries(q).filter(([, x]) => x !== undefined))); return s; }; }
export const specs = ids => Object.fromEntries((ids || Object.keys(A)).filter(i => A[i]).map(i => [i, A[i]()]));
