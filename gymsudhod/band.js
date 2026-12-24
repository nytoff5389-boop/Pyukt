// สายยาง: ท่อยางเส้นเดียวโค้งตามจุดผ่าน บางลงเมื่อยืด หย่อนเมื่อไม่ตึง และแกว่งตามแรงเหวี่ยง
// จุดผ่าน: 'handR' | [x,y,z] โลก | {b:กระดูก, v:[x,y,z] ตำแหน่งในท่ายืนตรง} ช่วงข้ามส่วนร่างกายจะลอยอิสระ
export function createBand(T, { mat, rig, add, handle, between, beam }) {
  const V = a => new T.Vector3(...a), UP = V([0, 1, 0]);
  const tube = (N, K, closed) => { // ผิวท่อ อัปเดตตำแหน่งทุกเฟรม
    const g = new T.BufferGeometry(), n = N * K, P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), ix = [];
    for (let i = 0; i < (closed ? N : N - 1); i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K, c = ((i + 1) % N) * K + k, d = ((i + 1) % N) * K + (k + 1) % K; ix.push(a, b, c, b, d, c); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nn, 3)); g.setIndex(ix); const o = new T.Mesh(g, mat); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
    const nn = new T.Vector3(), b = new T.Vector3(), t = new T.Vector3(), q = new T.Vector3();
    o.shape = (pts, ra, rb, axis) => { nn.set(0, 0, 0); // ra = ครึ่งความหนา, rb = ครึ่งความกว้าง (ตาม axis)
      for (let i = 0; i < N; i++) { const p = pts[i]; t.subVectors(pts[closed ? (i + 1) % N : Math.min(N - 1, i + 1)], pts[closed ? (i - 1 + N) % N : Math.max(0, i - 1)]).normalize();
        if (axis) nn.crossVectors(t, axis[i]); else if (!i) nn.crossVectors(t, Math.abs(t.y) > .9 ? q.set(1, 0, 0) : UP); nn.addScaledVector(t, -nn.dot(t)); if (nn.lengthSq() < 1e-10) nn.set(t.y, -t.x, 0); nn.normalize(); b.crossVectors(t, nn);
        for (let k = 0; k < K; k++) { const w = k / K * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w), j = (i * K + k) * 3; P[j] = p.x + nn.x * c * ra + b.x * s * rb; P[j + 1] = p.y + nn.y * c * ra + b.y * s * rb; P[j + 2] = p.z + nn.z * c * ra + b.z * s * rb; q.copy(nn).multiplyScalar(c / ra).addScaledVector(b, s / rb).normalize(); Nn[j] = q.x; Nn[j + 1] = q.y; Nn[j + 2] = q.z; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; return o; };
  const at = w => Array.isArray(w) ? V(w) : typeof w === 'string' ? rig.anchor(w).p : rig.at(w.b, V(w.v));
  const part = w => Array.isArray(w) ? 'w' : typeof w === 'string' ? 'h' : w.b.replace(/[RL]$/, '');
  // ห่วงรัดสองขา (mini band แบบแบน)
  function loop(d) {
    const N = 72, o = tube(N, 10, true), ank = d.on === 'ankle', bone = ank ? 'shank' : 'femur', y = ank ? .125 : .5, x = ank ? .086 : .074, z = ank ? -.057 : -.029, r = ank ? .043 : .066; let L0 = Infinity; add(o, () => {
      const c = {}, ax = {}; for (const [s, e] of [['R', -1], ['L', 1]]) { c[s] = rig.at(bone + s, V([e * x, y, z])); ax[s] = rig.at(bone + s, V([e * x, y + .1, z])).sub(c[s]).normalize(); }
      const dir = c.L.clone().sub(c.R), len = dir.length(); L0 = Math.min(L0, len); dir.normalize(); const pts = [], axs = []; for (const [s, e] of [['R', -1], ['L', 1]]) { const u = dir.clone().addScaledVector(ax[s], -dir.dot(ax[s])).normalize().multiplyScalar(e), v = new T.Vector3().crossVectors(ax[s], u); for (let i = 0; i < 7; i++) { const w = -Math.PI / 2 + Math.PI * i / 6; pts.push(c[s].clone().addScaledVector(u, Math.cos(w) * r).addScaledVector(v, Math.sin(w) * r)); axs.push(ax[s]); } }
      const cv = new T.CatmullRomCurve3(pts, true, 'centripetal'), n = pts.length, P = [], A = []; for (let i = 0; i < N; i++) { const t = i / N, f = t * n, k = Math.floor(f); P.push(cv.getPoint(t)); A.push(axs[k % n].clone().lerp(axs[(k + 1) % n], f - k).normalize()); }
      const q = Math.sqrt((L0 * 2 + 2 * Math.PI * r) / (len * 2 + 2 * Math.PI * r)); o.shape(P, .0032 * q, .024 * Math.max(.55, q), A); });
  }
  // สายระหว่างสองมือ: ถ้าชนอกให้พาดหน้าอก ไม่ทะลุ
  const onChest = x => { const o = rig.at('chest', V([0, 0, 0])), e = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(a => rig.at('chest', V(a)).sub(o)), q = x.clone().sub(o), [a, b, c] = e.map(v => q.dot(v)); if (Math.abs(a) > .19 || b < 1.05 || b > 1.41) return; const f = (b < 1.26 ? .112 : .112 - (b - 1.26) * .62) * Math.sqrt(1 - (a / .19) ** 2) + .012; if (c < f && c > -.12) x.addScaledVector(e[2], f - c); };
  function path(d) {
    const w = d.w, n = w.length, S = d.loop ? n : n - 1, N = Math.max(80, S * 13), o = tube(N, 10, !!d.loop), hs = d.bare ? [] : w.map((x, i) => [x, i]).filter(([x]) => /^hand/.test(x)), st = [], seg = []; let L0 = Infinity, last = 0;
    for (const [h, i] of hs) for (const e of [-.058, .058]) { const q = beam(V([0, 0, 0]), V([0, 1, 0]), .0045, 'pad'); add(q); st.push([h, i, e, q]); }
    for (let i = 0; i < S; i++) { const a = w[i], b = w[(i + 1) % n]; if (part(a) !== part(b) || typeof a === 'string') seg.push({ i, o: new T.Vector3(), v: new T.Vector3(), m: null }); }
    const f = (_, __, measure) => {
      const p = w.map(at); for (const [, i] of hs) { const k = i ? i - 1 : i + 1, u = p[k].clone().sub(p[i]), l = u.length(); p[i] = p[i].clone().addScaledVector(u, Math.min(.1, l * .4) / (l || 1)); }
      let L = 0; for (let i = 0; i < S; i++) L += p[i].distanceTo(p[(i + 1) % n]); if (measure) { L0 = Math.min(L0, L * 1.012); return; } const rest = L0 === Infinity ? L : L0;
      for (const [h, i, e, q] of st) { const A = rig.anchor(h); between(q, A.p.clone().addScaledVector(A.x, e), p[i]); }
      const now = performance.now(), dt = (now - last) / 1000; last = now; const snap = window.__shot || dt > .12, pts = [];
      for (let i = 0; i < n; i++) { pts.push(p[i]); const g = seg.find(x => x.i === i); if (!g) continue; const a = p[i], b = p[(i + 1) % n], c = b.clone().sub(a), l = c.length(), m = a.clone().add(b).multiplyScalar(.5), h = Math.min(.16, Math.sqrt(Math.max(0, .375 * l * (rest / L - 1) * l))) + .004; c.normalize();
        const s = V([Math.sign(m.x) * .35, -1, 0]); s.addScaledVector(c, -s.dot(c)); s.multiplyScalar(h / Math.max(.35, s.length()));
        if (snap || !g.m) { g.o.copy(s); g.v.set(0, 0, 0); } else { g.o.addScaledVector(m.clone().sub(g.m), -.12); const k = 420 + 900 * Math.max(0, L / rest - 1); for (let q = 0; q < 4; q++) { g.v.addScaledVector(s.clone().sub(g.o), k * dt / 4).multiplyScalar(Math.exp(-9 * dt / 4)); g.o.addScaledVector(g.v, dt / 4); } const e = g.o.clone().sub(s); if (e.length() > .035) g.o.copy(s).add(e.setLength(.035)); } g.m = m;
        for (const t of n === 2 && !hs.some(([, k]) => k > 1) && part(w[0]) === part(w[1]) ? [.08, .17, .25, .33, .4, .46, .5, .54, .6, .67, .75, .83, .92] : [.12, .3, .5, .7, .88]) { const x = a.clone().lerp(b, t).addScaledVector(g.o, 4 * t * (1 - t)); if (x.y < .008) x.y = .008; if (n === 2) onChest(x); pts.push(x); } }
      const cv = new T.CatmullRomCurve3(pts, !!d.loop, 'centripetal'), P = []; for (let i = 0; i < N; i++) P.push(cv.getPoint(d.loop ? i / N : i / (N - 1)));
      const r = .0112 * Math.max(.6, Math.min(1.04, Math.sqrt(rest / L))); o.shape(P, r, r); }; f.measure = 1; add(o, f);
  }
  return d => d.on ? loop(d) : path(d);
}
