// สร้าง body.glb (กล้ามเนื้อ + กระดูก รวมเป็น skinned mesh) จากโมเดลของ PayapA+ : node build_body.mjs <node_modules dir>
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import { fileURLToPath, pathToFileURL } from 'url';
const NM = path.resolve(process.argv[2] || 'node_modules'), HERE = path.dirname(fileURLToPath(import.meta.url));
const req = createRequire(NM + '/x.js'), imp = n => import(pathToFileURL(req.resolve(n)).href);
const T = await imp('three'), { NodeIO, Document } = await imp('@gltf-transform/core'), { ALL_EXTENSIONS } = await imp('@gltf-transform/extensions');
const { meshopt, dequantize } = await imp('@gltf-transform/functions'), { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } = await imp('meshoptimizer');
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const SRC = path.join(HERE, '../../hn-1xvuc/');
const secs = {}; for (const m of fs.readFileSync(SRC + 'data_m.js', 'utf8').matchAll(/M\('([a-z_]+)'[\s\S]*?sec: '([a-z-]+)'/g)) secs['m_' + m[1]] = m[2];
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
async function load(f) { const d = await io.read(SRC + f); await d.transform(dequantize()); const o = {};
  for (const n of d.getRoot().listNodes()) { const me = n.getMesh(); if (!me) continue; const p = me.listPrimitives()[0], a = p.getAttribute('POSITION'), M = new T.Matrix4().fromArray(n.getWorldMatrix()), P = new Float32Array(a.getCount() * 3), v = V(), e = [];
    for (let i = 0; i < a.getCount(); i++) { a.getElement(i, e); v.fromArray(e).applyMatrix4(M).toArray(P, i * 3); }
    let I = p.getIndices() ? Uint32Array.from(p.getIndices().getArray()) : Uint32Array.from({ length: a.getCount() }, (_, i) => i); o[n.getName()] = { P, I }; }
  return o; }
const B = await load('skeleton.glb'), MU = await load('muscles.glb');
// ---- จุดหมุนข้อต่อ (วิธีเดียวกับ pose.js) ----
const pts = n => { const r = []; const g = B[n]; if (!g) return r; for (let i = 0; i < g.P.length; i += 3) r.push(V(g.P[i], g.P[i + 1], g.P[i + 2])); return r; };
const cen = P => P.reduce((c, p) => c.add(p), V()).divideScalar(Math.max(1, P.length)), lo = P => Math.min(...P.map(p => p.y)), hi = P => Math.max(...P.map(p => p.y));
const bot = (n, d) => { const P = pts(n), l = lo(P); return cen(P.filter(p => p.y < l + d)); }, top = (n, d) => { const P = pts(n), h = hi(P); return cen(P.filter(p => p.y > h - d)); };
const J = {};
for (const s of ['R', 'L']) { const lat = V(Math.sign(cen(pts('humerus_' + s)).x), 0, 0), fT = pts('femur_' + s), fh = hi(fT), ft = fT.filter(p => p.y > fh - .045), mx = ft.map(p => Math.abs(p.x)).sort((a, b) => a - b)[ft.length >> 1];
  const cP = pts('clavicle_' + s), cx = cP.map(p => Math.abs(p.x)), cl = Math.min(...cx), ch = Math.max(...cx), sP = pts('scapula_' + s), sl = lo(sP);
  const j = J[s] = { lat, S: top('humerus_' + s, .03).addScaledVector(lat, -.012), E: bot('humerus_' + s, .02), W: bot('radius_' + s, .012), rTop: top('radius_' + s, .012), uBot: bot('ulna_' + s, .012),
    H: cen(ft.filter(p => Math.abs(p.x) <= mx)), K: bot('femur_' + s, .02), A: top('talus_' + s, .012), SC: cen(cP.filter(p => Math.abs(p.x) < cl + .012)), AC: cen(cP.filter(p => Math.abs(p.x) > ch - .012)), IA: cen(sP.filter(p => p.y < sl + .012)), TP: cen(pts('trapezium_' + s)), mcp: {}, pip: {}, dip: {}, tip: {}, mt: {} };
  for (let k = 1; k <= 5; k++) { j.mcp[k] = bot(`metacarpal_${k}_${s}`, .006); j.pip[k] = bot(`phalanx_h_${k}p_${s}`, .004); j.dip[k] = k > 1 ? bot(`phalanx_h_${k}m_${s}`, .003) : j.pip[k]; j.tip[k] = bot(`phalanx_h_${k}d_${s}`, .003);
    const mP = pts(`metatarsal_${k}_${s}`), zx = Math.max(...mP.map(p => p.z)); j.mt[k] = cen(mP.filter(p => p.z > zx - .006)); } }
const HC = J.R.H.clone().add(J.L.H).multiplyScalar(.5), vc = n => cen(pts('vert_' + n)), sp = n => { const c = cen(pts('disc_' + n)); c.x = 0; return c; };
// ---- ลำดับข้อ ----
const SEG = [['pelvis', null, HC], ['lum', 'pelvis', sp('L4')], ['tho', 'lum', sp('L1')], ['chest', 'tho', sp('T8')], ['neck', 'chest', sp('C7')], ['head', 'neck', cen([top('vert_C1', .006)]).setX(0)]];
for (const s of ['R', 'L']) { const j = J[s]; SEG.push(['clav' + s, 'chest', j.SC], ['scap' + s, 'clav' + s, j.AC], ['hum' + s, 'scap' + s, j.S], ['fore' + s, 'hum' + s, j.E], ['twa' + s, 'fore' + s, j.rTop], ['twb' + s, 'fore' + s, j.rTop], ['rad' + s, 'fore' + s, j.rTop], ['hand' + s, 'rad' + s, j.W], ['thumb' + s, 'hand' + s, j.TP], ['thumbd' + s, 'thumb' + s, j.mcp[1]]);
  for (let k = 2; k <= 5; k++) SEG.push([`f${k}p` + s, 'hand' + s, j.mcp[k]], [`f${k}m` + s, `f${k}p` + s, j.pip[k]], [`f${k}d` + s, `f${k}m` + s, j.dip[k]]);
  SEG.push(['femur' + s, 'pelvis', j.H], ['shank' + s, 'femur' + s, j.K], ['foot' + s, 'shank' + s, j.A], ['toes' + s, 'foot' + s, cen([1, 2, 3, 4, 5].map(k => j.mt[k]))]); }
const IX = Object.fromEntries(SEG.map((x, i) => [x[0], i])), Y = Object.fromEntries(SEG.map(x => [x[0], x[2].y]));
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function boneSeg(n) { const m = n.match(/^(.*)_([LR])$/), b = m ? m[1] : n, s = m ? m[2] : ''; let q;
  if (/^(clavicle)$/.test(b)) return 'clav' + s; if (b === 'scapula') return 'scap' + s; if (b === 'humerus') return 'hum' + s; if (b === 'ulna') return 'fore' + s; if (b === 'radius') return 'rad' + s;
  if ((q = b.match(/^phalanx_h_(\d)([pmd])/))) return q[1] === '1' ? 'thumbd' + s : `f${q[1]}${q[2]}` + s; if (b === 'metacarpal_1') return 'thumb' + s;
  if (/^(metacarpal|scaphoid|lunate|triquetrum|pisiform|trapezium|trapezoid|capitate|hamate)/.test(b)) return 'hand' + s;
  if (b === 'femur' ) return 'femur' + s; if (b === 'patella') return 'patella' + s; if (b === 'tibia' || b === 'fibula') return 'shank' + s; if (/^phalanx_f/.test(b)) return 'toes' + s; if (/^(metatarsal|talus|calcaneus|navicular|cuboid|cuneiform)/.test(b)) return 'foot' + s;
  if (b === 'hip' || b === 'sacrum') return 'pelvis'; if (/^rib|costal|sternum/.test(b)) { const k = +(b.match(/\d+/) || [1])[0]; return b.startsWith('rib') && k > 9 ? 'tho' : 'chest'; }
  if ((q = n.match(/^(vert|disc)_([CTL])(\d+)/))) { const k = +q[3]; if (q[2] === 'L') return k >= 5 ? 'pelvis' : k >= 2 ? 'lum' : 'tho'; if (q[2] === 'T') return k >= 9 ? 'tho' : 'chest'; return k === 1 ? 'head' : 'neck'; }
  return 'head'; }
const trunkW = y => { const c = [['pelvis', 0], ['lum', Y.lum], ['tho', Y.tho], ['chest', Y.chest]], w = {}; let rem = 1; for (let i = c.length - 1; i > 0; i--) { const h = i === 1 ? .045 : .05, a = ss(c[i][1] - h, c[i][1] + h, y); w[c[i][0]] = rem * a; rem *= 1 - a; } w.pelvis = rem; return w; };
const isArm = m => ['m-shoulder', 'm-arm', 'm-fore', 'm-hand'].includes(m), isLeg = (id, m) => ['m-glute', 'm-thigh', 'm-leg'].includes(m) || id === 'm_psoas_major' || id === 'm_iliacus';
const TRK = new Set(['m_pectoralis_major', 'm_latissimus_dorsi']);
function musW(p, id, side, sec) { // → {seg: น้ำหนัก}
  const w = {}, ax = Math.abs(p.x), s = side || (p.x < 0 ? 'R' : 'L'), j = J[s], add = (k, v) => { if (v > 1e-4) w[k] = (w[k] || 0) + v; };
  if (isLeg(id, sec)) { const f = ss(j.H.y + .035, j.H.y - .075, p.y), k = ss(j.K.y + .04, j.K.y - .04, p.y), a = ss(j.A.y + .02, j.A.y - .02, p.y); const t = ss(j.mt[2].z - .005, j.mt[2].z + .005, p.z) * (p.y < j.A.y ? 1 : 0);
    if (id === 'm_psoas_major') { const b = trunkW(p.y); for (const q in b) add(q, b[q] * (1 - f)); } else add('pelvis', 1 - f);
    add('femur' + s, f * (1 - k)); add('shank' + s, f * k * (1 - a)); add('foot' + s, f * k * a * (1 - t)); add('toes' + s, f * k * a * t); return w; }
  if (sec === 'm-face' || sec === 'm-mast' || sec === 'm-eye') return { head: 1 };
  if (sec === 'm-fore' || sec === 'm-hand') { // เอ็นและมัดที่ไปนิ้วโป้ง ตามนิ้วโป้ง
    const sd = (a, b) => { const d = b.clone().sub(a), t = Math.min(1, Math.max(0, p.clone().sub(a).dot(d) / d.lengthSq())); return [p.distanceTo(a.clone().addScaledVector(d, t)), t]; }, A = sd(j.TP, j.mcp[1]), B1 = sd(j.mcp[1], j.tip[1]), M2 = sd(j.TP.clone().lerp(j.mcp[2], .15), j.mcp[2]), F2 = sd(j.mcp[2], j.tip[2]), dT = Math.min(A[0], B1[0]);
    if (p.y < j.W.y - .012 && dT < .02 && dT < Math.min(M2[0], F2[0])) { const k = ss(0, .45, A[1]), q = B1[0] < A[0] ? 1 : ss(.8, 1, A[1]); add('hand' + s, 1 - k); add('thumb' + s, k * (1 - q)); add('thumbd' + s, k * q); return w; } }
  const arm = isArm(sec), trk = TRK.has(id), own = arm && !trk;
  const Sx = Math.abs(j.S.x), SCx = Math.abs(j.SC.x);
  const band = (p.x * j.lat.x > 0 ? 1 : 0) * ss(j.S.y - .27, j.S.y - .15, p.y) * ss(j.S.y + .13, j.S.y + .05, p.y);
  const c = own ? 1 : band * ss(SCx + .005, SCx + .06, ax), sc = own ? 1 : band * ss(SCx + .035, SCx + .09, ax);
  const SK = trk ? .22 : /rhomboid|trapezius|serratus|levator|pectoralis_minor/.test(id) ? .75 : .12, sT = own ? 1 : SK;
  const h = arm ? ss(trk ? Sx - .045 : Sx - .075, trk ? Sx + .005 : Sx - .02, ax) * ss(j.S.y + .07, j.S.y, p.y) * (trk ? ss(j.S.y - .17, j.S.y - .05, p.y) : 1) : 0;
  if (sec === 'm-hand') { const th = /thenar__/.test(id) && !/hypo/.test(id); return th ? { ['hand' + s]: .5, ['thumb' + s]: .5 } : { ['hand' + s]: 1 }; }
  const e = arm && !trk ? ss(j.E.y + .035, j.E.y - .035, p.y) : 0, tw = p.y >= j.E.y ? 0 : p.y <= j.W.y ? 1 : ss(j.E.y, j.W.y, p.y), wr = arm && !trk ? ss(j.W.y + .014, j.W.y - .018, p.y) : 0;
  const nk = ss(Y.neck - .02, Y.neck + .05, p.y) * ss(.13, .08, ax), hd = ss(Y.head - .04, Y.head + .015, p.y) * ss(.13, .09, ax);
  let r = 1; const take = (k, v) => { add(k, r * v); r *= 1 - v; };
  if (h > 0) { // ส่วนแขน
    let ra = h; const wrA = wr * h; let hand = wrA;
    if (wr > 0 && p.y < j.mcp[3].y + .004) { let k = 2; for (const q of [3, 4, 5]) if (Math.abs(p.x - j.mcp[q].x) < Math.abs(p.x - j.mcp[k].x)) k = q; const a = ss(j.mcp[k].y + .006, j.mcp[k].y - .006, p.y), b = ss(j.pip[k].y + .004, j.pip[k].y - .004, p.y), d = ss(j.dip[k].y + .003, j.dip[k].y - .003, p.y);
      add(`f${k}p` + s, hand * a * (1 - b)); add(`f${k}m` + s, hand * a * b * (1 - d)); add(`f${k}d` + s, hand * a * b * d); hand *= 1 - a; }
    add('hand' + s, hand); ra -= wrA; { const L = ['fore', 'twa', 'twb', 'rad'], q = Math.min(2.999, tw * 3), i = Math.floor(q); add(L[i] + s, ra * e * (1 - q + i)); add(L[i + 1] + s, ra * e * (q - i)); } add('hum' + s, ra * (1 - e)); r -= h; }
  take('scap' + s, sc * sT); take('clav' + s, own ? 1 : c * (/trapezius|levator|sternocl/.test(id) || (id === 'm_pectoralis_major' && p.y > j.SC.y - .05) ? .8 : .2)); if (!own) { take('head', hd); take('neck', nk); } const b = trunkW(p.y); for (const q in b) add(q, r * b[q]); return w; }
// ---- รวม + ลดจำนวนสามเหลี่ยม ----
const DROP = /^m_(diaphragm|internal_intercostal|eye_muscles|transversus)/, NAMES = [''], out = {};
function simp(g, ratio, err) { const gm = new T.BufferGeometry(); // weld
  const map = new Map(), P = [], R = new Uint32Array(g.P.length / 3); for (let i = 0; i < R.length; i++) { const k = [0, 1, 2].map(a => Math.round(g.P[i * 3 + a] * 2e4)).join(); let q = map.get(k); if (q === undefined) { map.set(k, q = P.length / 3); P.push(g.P[i * 3], g.P[i * 3 + 1], g.P[i * 3 + 2]); } R[i] = q; }
  let I = []; for (let i = 0; i < g.I.length; i += 3) { const a = R[g.I[i]], b = R[g.I[i + 1]], c = R[g.I[i + 2]]; if (a !== b && b !== c && a !== c) I.push(a, b, c); } I = Uint32Array.from(I); const PF = Float32Array.from(P);
  const [I2] = MeshoptSimplifier.simplify(I, PF, 3, Math.max(60, Math.floor(I.length * ratio / 3) * 3), err, []);
  const used = new Map(), Q = [], I3 = I2.map(i => { let q = used.get(i); if (q === undefined) { used.set(i, q = Q.length / 3); Q.push(PF[i * 3], PF[i * 3 + 1], PF[i * 3 + 2]); } return q; });
  gm.setAttribute('position', new T.BufferAttribute(Float32Array.from(Q), 3)); gm.setIndex(new T.BufferAttribute(I3, 1)); gm.computeVertexNormals(); return { P: Float32Array.from(Q), N: gm.attributes.normal.array, I: I3 }; }
function pack(list, wf) { const P = [], N = [], I = [], JN = [], W = [], ID = []; for (const [n, g, id] of list) { const o = P.length / 3; for (let i = 0; i < g.P.length; i += 3) { const p = V(g.P[i], g.P[i + 1], g.P[i + 2]); P.push(p.x, p.y, p.z); N.push(g.N[i], g.N[i + 1], g.N[i + 2]); ID.push(id);
      let e = Object.entries(wf(n, p)).sort((a, b) => b[1] - a[1]).slice(0, 4), t = e.reduce((a, x) => a + x[1], 0); let q = e.map(x => Math.round(x[1] / t * 255)); q[0] += 255 - q.reduce((a, b) => a + b, 0); for (let k = 0; k < 4; k++) { JN.push(e[k] && q[k] ? IX[e[k][0]] : 0); W.push(q[k] || 0); } } for (const i of g.I) I.push(i + o); } return { P, N, I, JN, W, ID }; }
const ml = [], bl = [];
for (const [n, g] of Object.entries(MU)) { if (DROP.test(n)) continue; const big = g.I.length / 3; ml.push([n, simp(g, big > 15000 ? .1 : big > 5000 ? .22 : .42, .012), NAMES.push(n.slice(2)) - 1]); }
for (const [n, g] of Object.entries(B)) { if (/^(vomer|ethmoid|palatine|concha|lacrimal|disc_C)/.test(n)) continue; const r = /scapula/.test(n) ? .06 : /^rib/.test(n) ? .12 : /^(vert|disc|sacrum)/.test(n) ? .16 : /^(frontal|parietal|occipital|temporal|maxilla|mandible|sphenoid|zygo)/.test(n) ? .3 : /phalanx|carp|tars/.test(n) ? .35 : .3; bl.push([n, simp(g, r, .015), 0]); }
const wB = (n, p) => { const s = boneSeg(n); return s.startsWith('patella') ? { ['femur' + s.slice(-1)]: .5, ['shank' + s.slice(-1)]: .5 } : { [s]: 1 }; };
const wM = (n, p) => { const m = n.match(/^(.*?)(__.*?)?(_([LR]))?$/); return musW(p, m[1], m[4], secs[m[1]] || ''); };
const doc = new Document(), buf = doc.createBuffer(), sc = doc.createScene(), acc = (a, t) => doc.createAccessor().setArray(a).setType(t).setBuffer(buf);
const nodes = SEG.map(([n, pa, p]) => { const q = pa ? SEG[IX[pa]][2] : V(); return doc.createNode(n).setTranslation([p.x - q.x, p.y - q.y, p.z - q.z]); }); SEG.forEach(([n, pa], i) => pa ? nodes[IX[pa]].addChild(nodes[i]) : sc.addChild(nodes[i]));
const ibm = new Float32Array(SEG.flatMap(([, , p]) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -p.x, -p.y, -p.z, 1])); const skin = doc.createSkin().setInverseBindMatrices(acc(ibm, 'MAT4')); nodes.forEach(n => skin.addJoint(n));
for (const [nm, g] of [['muscles', pack(ml, wM)], ['bones', pack(bl, wB)]]) { const pr = doc.createPrimitive().setIndices(acc(Uint32Array.from(g.I), 'SCALAR')).setAttribute('POSITION', acc(Float32Array.from(g.P), 'VEC3')).setAttribute('NORMAL', acc(Float32Array.from(g.N), 'VEC3')).setAttribute('JOINTS_0', acc(Uint8Array.from(g.JN), 'VEC4')).setAttribute('WEIGHTS_0', acc(Uint8Array.from(g.W), 'VEC4').setNormalized(true));
  if (nm === 'muscles') pr.setAttribute('_MID', acc(Uint8Array.from(g.ID), 'SCALAR')); sc.addChild(doc.createNode(nm).setMesh(doc.createMesh(nm).addPrimitive(pr)).setSkin(skin)); console.log(nm, g.P.length / 3, 'verts', g.I.length / 3, 'tris'); }
await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
fs.writeFileSync(path.join(HERE, '../body.glb'), await io.writeBinary(doc));
const r3 = p => [p.x, p.y, p.z].map(x => +x.toFixed(5)), js = {}; for (const s of ['R', 'L']) { const o = {}; for (const [k, v] of Object.entries(J[s])) o[k] = v.isVector3 ? r3(v) : Object.fromEntries(Object.entries(v).map(([a, b]) => [a, r3(b)])); o.soleY = +lo(pts('calcaneus_' + s)).toFixed(4); js[s] = o; }
fs.writeFileSync(path.join(HERE, '../body.json'), JSON.stringify({ names: NAMES, seg: SEG.map(([n, p, v]) => [n, p, r3(v)]), J: js }));
console.log('body.glb', fs.statSync(path.join(HERE, '../body.glb')).size);
console.log(JSON.stringify(js.R), Y);
