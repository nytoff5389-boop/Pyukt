const { BODY, sections, outOf } = await import('./collide.js' + (window.GYM_V ? '?v=' + window.GYM_V : ''));
// สายยาง: ท่อยางเส้นเดียวโค้งตามจุดผ่าน บางลงเมื่อยืด หย่อนเมื่อไม่ตึง และแกว่งตามแรงเหวี่ยง
// จุดผ่าน: {h:มือ, d:[dx,dz], y} ใต้ฝ่ามือ | 'handR' | [x,y,z] โลก | {b:กระดูก, v:[x,y,z] ตำแหน่งในท่ายืนตรง} ช่วงข้ามส่วนร่างกายจะลอยอิสระ
export function createBand(T, { mat, rig, add, handle, between, beam }) {
  const V = a => new T.Vector3(...a), UP = V([0, 1, 0]);
  const tube = (N, K, closed) => { // ผิวท่อ อัปเดตตำแหน่งทุกเฟรม
    const g = new T.BufferGeometry(), n = N * K, P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), ix = [];
    for (let i = 0; i < (closed ? N : N - 1); i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K, c = ((i + 1) % N) * K + k, d = ((i + 1) % N) * K + (k + 1) % K; ix.push(a, b, c, b, d, c); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nn, 3)); g.setIndex(ix); const o = new T.Mesh(g, mat); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
    const nn = new T.Vector3(), b = new T.Vector3(), t = new T.Vector3(), q = new T.Vector3();
    o.shape = (pts, ra, rb, axis) => { nn.set(0, 0, 0); o.pts = pts; o.rad = ra; // ra = ครึ่งความหนา, rb = ครึ่งความกว้าง (ตาม axis)
      for (let i = 0; i < N; i++) { const p = pts[i]; t.subVectors(pts[closed ? (i + 1) % N : Math.min(N - 1, i + 1)], pts[closed ? (i - 1 + N) % N : Math.max(0, i - 1)]).normalize();
        if (axis) nn.crossVectors(t, axis[i]); else if (!i) nn.crossVectors(t, Math.abs(t.y) > .9 ? q.set(1, 0, 0) : UP); nn.addScaledVector(t, -nn.dot(t)); if (nn.lengthSq() < 1e-10) nn.set(t.y, -t.x, 0); nn.normalize(); b.crossVectors(t, nn);
        for (let k = 0; k < K; k++) { const w = k / K * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w), j = (i * K + k) * 3; P[j] = p.x + nn.x * c * ra + b.x * s * rb; P[j + 1] = p.y + nn.y * c * ra + b.y * s * rb; P[j + 2] = p.z + nn.z * c * ra + b.z * s * rb; q.copy(nn).multiplyScalar(c / ra).addScaledVector(b, s / rb).normalize(); Nn[j] = q.x; Nn[j + 1] = q.y; Nn[j + 2] = q.z; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; return o; };
  // กันทะลุตัว: ดันจุดที่อยู่ในหน้าตัดร่างกายออกมาที่ผิว แล้วเกลี่ยให้โค้งเรียบ
  const COL = sections(BODY);
  const push = (x, r, C) => { for (const c of C) { const v = outOf(rig, c, x, r + .006); if (v) x.add(v); } };
  const clear = (P, r, closed, e0, e1) => { const C = COL.map(c => ({ ...c, i: rig.Q[c.b].clone().invert() })), N = P.length, O = P.map(p => p.clone()), D = P.map(() => new T.Vector3());
    for (let it = 0; it < 4; it++) { for (let i = e0 ? 0 : 1; i < (e1 || closed ? N : N - 1); i++) { const x = O[i].clone().add(D[i]); push(x, r, C); push(x, r, C); D[i].subVectors(x, O[i]); } if (it < 3) for (let z = 0; z < 4; z++) { const E = D.map(d => d.clone()); for (let i = closed ? 0 : 1; i < (closed ? N : N - 1); i++) D[i].copy(E[i]).multiplyScalar(.5).addScaledVector(E[(i - 1 + N) % N], .25).addScaledVector(E[(i + 1) % N], .25); } }
    for (let i = 0; i < N; i++) { P[i].copy(O[i]).add(D[i]); if (P[i].y < -.009) P[i].y = -.009; } return P; };
  // จุดรวมสายรัดต้องอยู่นอกข้อมือ/ส้นมือ (หน้าตัดวงรีในกรอบของมือ) เลี่ยงไปทางฝั่งฝ่ามือก่อน
  const wrist = (p, h) => { const A = rig.anchor(h), q = p.clone().sub(A.p), z = q.dot(A.z), k = Math.min(1, Math.max(0, -z / .045)), X = .054, Y = .05; if (!k) return; const x0 = -.013, y0 = -.027, x = (q.dot(A.x) - x0) / X, y = (q.dot(A.y) - y0) / Y, s = Math.hypot(x, y); if (s >= 1) return;
    const m = 1 - s, dx = x, dy = y + .5 * m, l = Math.hypot(dx, dy) || 1, e = k * k * (3 - 2 * k); p.addScaledVector(A.x, (dx / l - x) * X * e).addScaledVector(A.y, (dy / l - y) * Y * e); };
  const at = w => Array.isArray(w) ? V(w) : typeof w === 'string' ? rig.anchor(w).p : w.h ? rig.anchor(w.h).p.setY(w.y).add(V([w.d[0], 0, w.d[1]])) : rig.at(w.b, V(w.v));
  const part = w => Array.isArray(w) ? 'w' : typeof w === 'string' ? 'h' : w.h ? 'u' : w.b.replace(/[RL]$/, '');
  // ห่วงรัดสองขา (mini band แบบแบน)
  function loop(d) {
    const N = 72, o = tube(N, 10, true), ank = d.on === 'ankle', bone = ank ? 'shank' : 'femur', y = ank ? .125 : .5, x = ank ? .086 : .074, z = ank ? -.057 : -.029, r = ank ? .043 : .066; let L0 = Infinity; add(o, () => {
      const c = {}, ax = {}; for (const [s, e] of [['R', -1], ['L', 1]]) { c[s] = rig.at(bone + s, V([e * x, y, z])); ax[s] = rig.at(bone + s, V([e * x, y + .1, z])).sub(c[s]).normalize(); }
      const dir = c.L.clone().sub(c.R), len = dir.length(); L0 = Math.min(L0, len); dir.normalize(); const pts = [], axs = []; for (const [s, e] of [['R', -1], ['L', 1]]) { const u = dir.clone().addScaledVector(ax[s], -dir.dot(ax[s])).normalize().multiplyScalar(e), v = new T.Vector3().crossVectors(ax[s], u); for (let i = 0; i < 7; i++) { const w = -Math.PI / 2 + Math.PI * i / 6; pts.push(c[s].clone().addScaledVector(u, Math.cos(w) * r).addScaledVector(v, Math.sin(w) * r)); axs.push(ax[s]); } }
      const cv = new T.CatmullRomCurve3(pts, true, 'centripetal'), n = pts.length, P = [], A = []; for (let i = 0; i < N; i++) { const t = i / N, f = t * n, k = Math.floor(f); P.push(cv.getPoint(t)); A.push(axs[k % n].clone().lerp(axs[(k + 1) % n], f - k).normalize()); }
      const q = Math.sqrt((L0 * 2 + 2 * Math.PI * r) / (len * 2 + 2 * Math.PI * r)); clear(P, .005, true, 1); o.shape(P, .0032 * q, .024 * Math.max(.55, q), A); });
  }
  function path(d) {
    const w = d.w, n = w.length, S = d.loop ? n : n - 1, N = Math.max(80, S * 13), o = tube(N, 10, !!d.loop), hs = d.bare ? [] : w.map((x, i) => [x, i]).filter(([x]) => /^hand/.test(x)), st = [], seg = []; let L0 = Infinity, last = 0;
    for (const [h, i] of hs) for (const e of [-.058, .058]) { const q = beam(V([0, 0, 0]), V([0, 1, 0]), .0045, 'pad'); add(q); st.push([h, i, e, q]); }
    for (let i = 0; i < S; i++) { const a = w[i], b = w[(i + 1) % n]; if (part(a) !== part(b) || typeof a === 'string') seg.push({ i, o: new T.Vector3(), v: new T.Vector3(), m: null }); }
    const f = (_, __, measure) => {
      const p = w.map(at); for (const [, i] of hs) { const k = i ? i - 1 : i + 1, u = p[k].clone().sub(p[i]), l = u.length(); p[i] = p[i].clone().addScaledVector(u, Math.min(.1, l * .4) / (l || 1)); const S_ = w[i].slice(-1), g = rig.anchor(w[i]).p, fa = rig.anchor('elbow' + S_).p.sub(g).normalize(), c = Math.min(1, Math.max(0, (u.dot(fa) / (l || 1) - .45) / .4)); if (c) { const o = V([S_ === 'R' ? -1 : 1, 0, 0]); o.addScaledVector(fa, -o.dot(fa)); const ol = o.length(); if (ol > .05) p[i].addScaledVector(o, .055 * c * c * (3 - 2 * c) * Math.min(1, ol / .5) / ol); } wrist(p[i], w[i]); } // สายวิ่งย้อนแนวปลายแขน: เบี่ยงออกข้างแขน
      let L = 0; for (let i = 0; i < S; i++) L += p[i].distanceTo(p[(i + 1) % n]); if (measure) { L0 = Math.min(L0, L * 1.012); return; } const rest = (L0 === Infinity ? L : L0) * (d.k || 1); // k < 1 = จับสั้นให้ตึงตลอดช่วง

      const now = performance.now(), dt = (now - last) / 1000; last = now; const snap = window.__shot || dt > .12, pts = [];
      for (let i = 0; i < n; i++) { pts.push(p[i]); const g = seg.find(x => x.i === i); if (!g) continue; const a = p[i], b = p[(i + 1) % n], c = b.clone().sub(a), l = c.length(), m = a.clone().add(b).multiplyScalar(.5), h = Math.min(.12, .07 * l * Math.exp(-Math.max(0, L * 1.012 / rest - 1) / .1)) + .003; c.normalize();
        const s = V([Math.sign(m.x) * .35, -1, 0]); s.addScaledVector(c, -s.dot(c)); s.multiplyScalar(h / Math.max(.35, s.length()));
        if (snap || !g.m) { g.o.copy(s); g.v.set(0, 0, 0); } else { g.o.addScaledVector(m.clone().sub(g.m), -.12); const k = 420 + 900 * Math.max(0, L / rest - 1); for (let q = 0; q < 4; q++) { g.v.addScaledVector(s.clone().sub(g.o), k * dt / 4).multiplyScalar(Math.exp(-9 * dt / 4)); g.o.addScaledVector(g.v, dt / 4); } const e = g.o.clone().sub(s); if (e.length() > .035) g.o.copy(s).add(e.setLength(.035)); } g.m = m;
        for (const t of [.12, .3, .5, .7, .88]) { const x = a.clone().lerp(b, t).addScaledVector(g.o, 4 * t * (1 - t)); if (x.y < .008) x.y = .008; pts.push(x); } }
      const cv = new T.CatmullRomCurve3(pts, !!d.loop, 'centripetal'), P = []; for (let i = 0; i < N; i++) P.push(cv.getPoint(d.loop ? i / N : i / (N - 1)));
      const r = .0112 * Math.max(.6, Math.min(1.04, Math.sqrt(rest / L))); clear(P, r + .002, !!d.loop, hs.some(x => !x[1]), hs.some(x => x[1])); if (!snap && o.last) { const mx = Math.max(.012, 3.2 * dt); P.forEach((x, i) => { const g = x.clone().sub(o.last[i]); if (g.length() > mx) x.copy(o.last[i]).add(g.setLength(mx)); }); } o.last = P; // กันสายกระตุก
      for (const [h, i, e, q] of st) { const A = rig.anchor(h); between(q, A.p.clone().addScaledVector(A.x, e), P[i ? N - 1 : 0]); } o.shape(P, r, r); }; f.measure = 1; add(o, f);
  }
  // เชือกกระโดด (หมุนรอบตัว) และเชือก battle rope (คลื่นวิ่งจากมือ)
  function rope(d) {
    const N = 64, j = d.fx === 'jump', o = tube(N, 8, false); o.material = j ? ropeMat : padMat; add(o, (_, t) => { t = t || 0; const P = []; if (j) { const a = rig.anchor('handR'), b = rig.anchor('handL'), al = t * 2 * Math.PI, e = s => rig.anchor('hand' + s); for (let i = 0; i < N; i++) { const s = i / (N - 1), r = Math.sin(Math.PI * s) ** .55, p = a.p.clone().lerp(b.p, s); p.x *= 1 + .25 * r; p.y += r * .93 * Math.cos(al); p.z += r * .8 * -Math.sin(al); if (p.y < .006) p.y = .006; P.push(p); } o.shape(P, .0045, .0045); }
      else { const A = rig.anchor('hand' + d.s), g = A.p.clone().addScaledVector(A.x, .055), sg = d.s === 'R' ? 1 : -1, e = V([-sg * .06, .06, 2.05]), G = 5; for (let i = 0; i < G; i++) P.push(A.p.clone().addScaledVector(A.x, -.085 + .035 * i)); for (let i = G; i < N; i++) { const s = (i - G + 1) / (N - G), p = g.clone().lerp(e, s), hd = .3 * Math.min(s, .2) * (1 - Math.min(1, s / .2)) ** 2; const env = Math.sin(Math.PI * Math.min(1, s * 1.15)) * (1 - .55 * s); p.y = (g.y - .05) * (1 - s) ** 1.7 + .05 + sg * .17 * env * Math.sin(2 * Math.PI * (t - s * 2.2)); p.addScaledVector(A.x, hd * 4); if (p.y < .02) p.y = .02; P.push(p); } o.shape(P, .017, .017); } });
  }
  const ropeMat = new T.MeshStandardMaterial({ color: 0xff9000, roughness: .5 }), padMat = new T.MeshStandardMaterial({ color: 0x8a7a5c, roughness: .9 });
  return Object.assign(d => d.fx ? rope(d) : d.on ? loop(d) : path(d), { tube });
}
