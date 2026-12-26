// A toy artery: chunky pipe with a window cut in its wall, rounded red cells rolling through, lying on a brain cushion.
// Local units: pipe radius 1, x = direction of flow, +z = towards the viewer. Levels are 0..1 and scrub both ways.
import { clamp, lerp, smooth, range } from '../context.js';
import { C, toon, outline } from '../toon.js';

const HL = 3.2, IN = 0.8, CLOT = 0.55, HOLE = 0.35;              // half length, lumen radius, where things go wrong
const fract = (v) => v - Math.floor(v);
const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const bend = (x) => 0.13 * Math.sin(x * 0.75 + 0.5);
const pop = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2));      // small overshoot

// toon() and outline() know nothing about instancing: turn the normals with each instance
function instanced(THREE, geo, mat, count, ink) {
  const patch = (m, a, b, key, thin) => { const f = m.onBeforeCompile; m.onBeforeCompile = (s) => { f(s); s.vertexShader = s.vertexShader.replace(a, b); if (thin) s.vertexShader = s.vertexShader.replace('oN * uW', 'oN * uW * min(1., 2. * length(instanceMatrix[0].xyz))'); }; m.customProgramCacheKey = () => key; return m; };
  const mesh = new THREE.InstancedMesh(geo, patch(mat, 'vec3 tN = normal;', 'vec3 tN = mat3(instanceMatrix) * normal;', 'toon1i'), count);
  const o = outline(new THREE.Mesh(geo), ink), im = patch(o.material, 'normalMatrix * normal', 'normalMatrix * mat3(instanceMatrix) * normal', 'outline1i', 1);
  const hull = new THREE.InstancedMesh(geo, im, count); hull.instanceMatrix = mesh.instanceMatrix;
  mesh.frustumCulled = hull.frustumCulled = false; mesh.add(hull); return mesh;
}
// merge equal positions so normals are smooth and the ink hull has no cracks
function weld(THREE, g) {
  const p = g.attributes.position, map = new Map(), pos = [], idx = [], src = g.index, n = src ? src.count : p.count;
  for (let j = 0; j < n; j++) {
    const i = src ? src.getX(j) : j, x = p.getX(i), y = p.getY(i), z = p.getZ(i), key = (Math.round(x * 2e3) + 2e4) * 1.6e9 + (Math.round(y * 2e3) + 2e4) * 4e4 + Math.round(z * 2e3) + 2e4;
    let v = map.get(key); if (v === undefined) { v = pos.length / 3; map.set(key, v); pos.push(x, y, z); } idx.push(v);
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(idx); o.computeVertexNormals(); return o;
}

export function pipe(ctx, { kind, seed = 7 }) {
  const { THREE } = ctx, low = ctx.tier !== 'high', rnd = rand(seed), INK = 0.02;
  const root = new THREE.Group(); root.visible = false; root.name = `pipe_${kind}`;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), flat = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, side: THREE.DoubleSide });
  const add = (geo, mat, ink = INK, parent = root) => { const m = new THREE.Mesh(geo, mat); if (ink) outline(m, ink); parent.add(m); return m; };
  const uPale = { value: 0 };
  // everything past the clot loses its colour
  const paling = (m) => {
    const f = m.onBeforeCompile; m.onBeforeCompile = (s) => {
      f(s); s.uniforms.uPale = uPale; s.uniforms.uGrey = { value: new THREE.Color(C.silent) };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vX;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvX = position.x;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vX; uniform float uPale; uniform vec3 uGrey;')
        .replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uGrey, uPale * smoothstep(${(CLOT - 0.1).toFixed(2)}, ${(CLOT + 0.45).toFixed(2)}, vX));`);
    }; m.customProgramCacheKey = () => 'toon1pale'; return m;
  };

  // ---- pipe wall: outer skin, lumen and cream cut edge, swept along x
  const NS = low ? 44 : 72, NA = low ? 24 : 40, TW = 0.3;                                   // window looks a little upwards
  const open = kind === 'clot' ? 1.18 : 0.92, win = (x) => open * smooth(range(HL - Math.abs(x), 0.6, 1.3)), th = (k, a) => TW + a + k * 2 * (Math.PI - a);
  const parts = { outer: [[], []], inner: [[], []], edge: [[], []] };
  const at3 = (x, r, t) => [x, bend(x) + r * Math.sin(t), r * Math.cos(t)];
  const sheet = ([pos, idx], n, m, fn, want, skip) => {                                           // want(i, j) = direction the face must look
    const base = pos.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) pos.push(...fn(i, j));
    const g = (i, j) => { const o = (base + i * (m + 1) + j) * 3; return V(pos[o], pos[o + 1], pos[o + 2]); };
    const i0 = n >> 1, j0 = m >> 1, a = g(i0, j0), flip = g(i0, j0 + 1).sub(a).cross(g(i0 + 1, j0).sub(a)).dot(want(i0, j0)) < 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < m && !skip?.(i); j++) { const p = base + i * (m + 1) + j, q = p + m + 1; flip ? idx.push(p, q, p + 1, q, q + 1, p + 1) : idx.push(p, p + 1, q, q, p + 1, q + 1); }
  };
  const X = (i) => -HL + (2 * HL * i) / NS, rad = (t, s) => V(0, s * Math.sin(t), s * Math.cos(t));
  sheet(parts.outer, NS, NA, (i, j) => at3(X(i), 1, th(j / NA, win(X(i)))), (i, j) => rad(th(j / NA, win(X(i))), 1));
  sheet(parts.inner, NS, NA, (i, j) => at3(X(i), IN, th(j / NA, win(X(i)))), (i, j) => rad(th(j / NA, win(X(i))), -1));
  for (const e of [0, 1]) sheet(parts.edge, NS, 2, (i, j) => at3(X(i), lerp(IN, 1, j / 2), th(e, win(X(i)))), (i) => { const t = th(e, win(X(i))), s = e ? 1 : -1; return V(0, s * Math.cos(t), -s * Math.sin(t)); }, (i) => win(X(i)) + win(X(i + 1)) < 1e-4);
  for (const s of [-1, 1]) sheet(parts.edge, NA, 2, (i, j) => at3(s * HL, lerp(IN, 1, j / 2), th(i / NA, 0)), () => V(s, 0, 0));
  const build = ([pos, idx]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  add(build(parts.outer), paling(toon(C.coral, { rim: 0.35 })), 0);
  add(build(parts.inner), paling(toon(C.cream, { shade: C.inside })), 0);
  add(build(parts.edge), paling(toon(C.cream, { shade: C.inside })), 0);
  const all = [[], []]; for (const [p, i] of Object.values(parts)) { const b = all[0].length / 3; for (const v of p) all[0].push(v); for (const v of i) all[1].push(v + b); }
  root.add(outline(new THREE.Mesh(weld(THREE, build(all))), INK));
  for (const s of [-1, 1]) {                                                                // toy collars at both ends
    const g = new THREE.TorusGeometry(0.98, 0.17, low ? 10 : 16, low ? 28 : 48).rotateY(Math.PI / 2).translate(s * (HL - 0.12), bend(s * HL), 0);
    add(g, paling(toon(C.vessel, { rim: 0.35 })));
    const x = s * (HL - 0.31), line = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.035, 6, low ? 28 : 48), new THREE.MeshBasicMaterial({ color: C.ink, toneMapped: false })); line.rotation.y = Math.PI / 2; line.position.set(x, bend(x), 0); root.add(line);
  }

  // ---- brain cushion: fat gyri, dents where the bleed presses, greys where blood no longer arrives
  const cg = weld(THREE, new THREE.SphereGeometry(1, low ? 56 : 72, low ? 20 : 24)), cb = cg.attributes.position.array.slice();
  add(cg, paling(toon(C.brain, { shade: C.brainShade })));
  const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e); let pressed = -1;
  const shapeCushion = (press) => {
    if (Math.abs(press - pressed) < 1e-3) return; pressed = press; const a = cg.attributes.position;
    for (let i = 0; i < cb.length; i += 3) {
      const x = sp(cb[i], 0.8) * (HL + 0.25), up = cb[i + 1], z = sp(cb[i + 2], 0.8) * 1.45;
      const sn = Math.sin(x * 1.75 + 0.5 * Math.sin(z * 1.6) + 0.7), g = Math.pow(sn * sn + 0.1, 0.45), d = (x - HOLE) / 1.35, dent = Math.exp(-d * d), lip = Math.exp(-((Math.abs(d) - 1.55) ** 2) * 3);
      a.array[i] = x * (1 + 0.03 * press); a.array[i + 1] = -1.62 + sp(up, 0.75) * (0.46 + 0.32 * g) + bend(x) * 0.7 + press * (up > 0 ? up * (0.16 * lip - 0.5 * dent) : 0) + press * (0.2 - 0.62 * dent);
      a.array[i + 2] = z * (0.82 + 0.18 * g);
    }
    a.needsUpdate = true; cg.computeVertexNormals(); cg.computeBoundingSphere();
  };

  // ---- red cells: rounded discs with a dimple
  const prof = [[0, 0.055], [0.07, 0.062], [0.13, 0.1], [0.19, 0.115], [0.245, 0.085], [0.27, 0]], pts = [...prof, ...prof.slice(0, -1).reverse().map(([r, y]) => [r, -y])].reverse().map(([r, y]) => new THREE.Vector2(r, y));
  const N = 30, PACK = kind === 'clot' ? 6 : 0;
  const cells = instanced(THREE, weld(THREE, new THREE.LatheGeometry(pts, low ? 15 : 18)), toon(C.vessel, { rim: 0.3 }), N + PACK, 0.013); root.add(cells);
  const S = Array.from({ length: N + PACK }, (_, i) => ({ u: (i + 0.5) / N, th: i * 2.4, r: 0.42 * (0.55 + 0.45 * rnd()), a: rnd() * 6.28, b: rnd() * 6.28, w: 0.6 + rnd(), d: rnd() }));

  // ---- 2D doodles: ink dashes that jump out around the trouble spot
  const ink2 = flat(C.ink);
  const dash = (l, w) => { const s = new THREE.Shape(); s.absarc(l - w, 0, w, -Math.PI / 2, Math.PI / 2); s.absarc(w, 0, w, Math.PI / 2, Math.PI * 1.5); return new THREE.ShapeGeometry(s, 6); };
  const ticks = (x, y, z, r, list, len) => { const g = new THREE.Group(); g.position.set(x, y, z); for (const a of list) { const m = new THREE.Mesh(dash(len, 0.05), ink2); m.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); m.rotation.z = a; g.add(m); } root.add(g); return g; };

  let clot = null, chips = null, pool = null, pb = null, crack = null, rings = [];
  if (kind === 'clot') {
    const g = weld(THREE, new THREE.IcosahedronGeometry(1, low ? 8 : 11)), p = g.attributes.position, v = V(0, 0, 0);
    const bumps = Array.from({ length: 13 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 13, r = Math.sqrt(1 - y * y); return V(r * Math.cos(i * 2.4), y, r * Math.sin(i * 2.4)); });
    const lump = (v) => { let b = -1; for (const c of bumps) b = Math.max(b, v.dot(c)); return 0.8 + 0.24 * Math.sqrt(clamp((b - 0.72) / 0.28)); };   // popcorn lobes
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); v.multiplyScalar(lump(v)); p.setXYZ(i, v.x * 0.98, v.y * 0.83, v.z * 0.86); } g.computeVertexNormals();
    clot = add(g, toon(C.lesion, { rim: 0.25 }));
    const thread = flat(C.lilac);                                                            // fibrin, drawn as loose threads
    for (let i = 0; i < 4; i++) {
      const c = V([-0.5, 0.35, 0.1, -0.1][i], [0.3, 0.35, -0.45, 0.05][i], 1).normalize(), t = V(1, [0.6, -0.7, 0.25, -0.35][i], 0).cross(c).cross(c).normalize(), n = V(0, 0, 0).crossVectors(c, t), path = [];
      for (let j = 0; j <= 8; j++) { const a = (j / 8 - 0.5) * 1.15; v.copy(c).multiplyScalar(Math.cos(a)).addScaledVector(t, Math.sin(a)).addScaledVector(n, 0.13 * Math.sin(a * 7 + i)).normalize(); v.multiplyScalar(lump(v) + 0.015); path.push(V(v.x * 0.98, v.y * 0.83, v.z * 0.86)); }
      clot.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 24, 0.028, 6), thread));
    }
    chips = instanced(THREE, weld(THREE, new THREE.IcosahedronGeometry(0.17, 2)), toon(C.lesion, { rim: 0.25 }), 9, 0.013); root.add(chips);
    rings = [ticks(CLOT, bend(CLOT), 0.6, 1.28, [-0.62, -0.2, 0.2, 0.62].map((a) => Math.PI / 2 + a), 0.34)];
  } else {
    const g = weld(THREE, new THREE.IcosahedronGeometry(1, low ? 8 : 11)); pb = g.attributes.position.array.slice();
    pool = add(g, toon(C.vessel, { rim: 0.4 }));
    crack = new THREE.Group(); root.add(crack);                                              // a comic-book tear in the lower front wall
    const star = (r0, r1, n) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI, r = i % 2 ? r0 : r1 * (0.8 + 0.35 * fract(Math.sin(i * 12.9) * 43.7)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.35, Math.sin(a) * r); } s.closePath(); return new THREE.ShapeGeometry(s); };
    [[star(0.3, 0.52, 8), ink2], [star(0.24, 0.42, 8), flat(C.cream)], [new THREE.CircleGeometry(0.2, 24).scale(1.4, 1, 1), flat(C.vessel)]].forEach(([g, m], i) => { const o = new THREE.Mesh(g, m); o.position.z = i * 0.015; crack.add(o); });
    const t = -0.92; crack.position.set(HOLE, bend(HOLE) + 1.05 * Math.sin(t), 1.05 * Math.cos(t)); crack.rotation.x = -t;
    rings = [ticks(HOLE + 1.75, -1.35, 1.75, 0.22, [-0.5, 0.05, 0.6], 0.3), ticks(HOLE - 1.75, -1.35, 1.75, 0.22, [0.5, -0.05, -0.6].map((a) => Math.PI + a), 0.3)];
  }
  let pKey = '';
  const shapePool = (l, time) => {
    pool.visible = l > 0.01; const key = `${l}|${time}`; if (!pool.visible || key === pKey) return; pKey = key; const a = pool.geometry.attributes.position, w = 0.25 + 1.15 * l, h = 0.14 + 0.5 * l;
    for (let i = 0; i < pb.length; i += 3) {
      const x = pb[i], y = pb[i + 1], z = pb[i + 2], an = Math.atan2(y, x), k = 1 + 0.17 * Math.sin(an * 7 + 0.6) * Math.min(1, Math.hypot(x, y) * 1.3) * (0.8 + 0.2 * Math.sin(time * 2 + an));
      a.array[i] = HOLE + x * w * k; a.array[i + 1] = -1.08 - 0.52 * l + y * h * k; a.array[i + 2] = 1.0 + 0.55 * l + z * (0.2 + 0.25 * l);
    }
    a.needsUpdate = true; pool.geometry.computeVertexNormals();
  };

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(0, 0, 0), SC = V(0, 0, 0);
  let phase = 0, time = 0;
  const pens = []; root.traverse((o) => { const w = o.material?.userData.w; if (w) pens.push([w, w.value]); });
  return {
    ink(k) { for (const [w, v] of pens) w.value = v * k; },
    root, halfLength: HL + 0.25, marks: { clot: V(CLOT, 1, 0.4), bleed: V(HOLE, -1.5, 1.6) },
    // level: size of the clot or bleed. starve: how grey the far side is. still: 0 = hold the picture
    update({ level, starve = level, dt, still = 1 }) {
      const l = clamp(level), shut = kind === 'clot' ? smooth(range(l, 0.4, 0.95)) : 0;
      time += dt * still; const beat = Math.pow(0.5 + 0.5 * Math.sin(time * 6), 3), twos = Math.floor(time * 12) / 12;
      phase += dt * still * (0.075 + 0.06 * beat) * (1 - shut);
      const size = clot ? pop(l) : 0;
      if (clot) {
        uPale.value = starve; shapeCushion(0); clot.visible = l > 0.004; const j = 1 + 0.02 * shut * beat;
        clot.position.set(CLOT + 0.03 * shut * beat, bend(CLOT) - (1 - Math.min(1, size)) * IN * 0.8, 0); clot.scale.set(size * (2 - j), size * j, size * j);
        const loose = Math.sin(Math.PI * range(l, 0, 0.97)); chips.visible = loose > 0.02;
        if (chips.visible) for (let i = 0; i < 9; i++) {
          const q = fract(i / 9 + phase * 1.2), x = CLOT + 0.5 + q * (HL - CLOT - 0.7); E.set(i + twos, i * 2 + twos, 0);
          M.compose(P.set(x, bend(x) + 0.42 * Math.sin(i * 2.4), 0.42 * Math.cos(i * 2.4)), Q.setFromEuler(E), SC.setScalar(loose * (0.6 + 0.6 * S[i].d) * smooth(range(1 - q, 0, 0.2)) + 1e-3)); chips.setMatrixAt(i, M);
        }
        chips.instanceMatrix.needsUpdate = true; rings[0].visible = shut > 0.05; rings[0].scale.setScalar(pop(shut) * (1 + 0.05 * Math.sin(twos * 9)));
      } else {
        shapeCushion(smooth(range(l, 0.15, 1))); shapePool(smooth(range(l, 0.1, 1)), twos); crack.visible = l > 0.01; crack.scale.setScalar(Math.max(1e-3, pop(range(l, 0, 0.3))));
        const r = range(l, 0.6, 1); rings.forEach((g) => { g.visible = r > 0.02; g.scale.setScalar(Math.max(1e-3, pop(r)) * (1 + 0.06 * Math.sin(twos * 8))); });
      }
      for (let i = 0; i < N + PACK; i++) {
        const s = S[i], spin = time * s.w * (1 - shut); let x, k = 1, y = s.r * Math.sin(s.th), z = s.r * Math.cos(s.th);
        if (i < N) {
          const q = fract(s.u + phase); x = -HL + 0.1 + (2 * HL - 0.2) * q; k = smooth(range(q, 0, 0.05)) * smooth(range(1 - q, 0, 0.05));
          if (clot) {
            const past = x - CLOT, over = Math.exp(-(past * past) / 0.7) * Math.min(1, size) * (1 - shut);
            y = lerp(y, 0.34 + y * 0.35, over);                                                 // squeeze over a half-grown clot
            if (past > 0) { x += past * shut * 5; k *= (1 - smooth(range(shut, 0.3, 1))) * range(HL - 0.15 - x, 0, 0.35); }
            else x = CLOT + Math.min(-(0.95 + 0.12 * s.d) * shut, past * lerp(1, 0.94, shut)) - 0.05 * shut * beat;
          } else if (x > HOLE && i % 3) {                                                       // two in three escape through the tear
            const w = range(x, HOLE, HL), o = smooth(range(l, 0.02, 0.35)), a = smooth(clamp(w * 3)), dir = (s.d - 0.5) * 2;
            x = lerp(x, HOLE + dir * w * 1.7 * (0.4 + 0.6 * l), o * smooth(clamp(w * 5))); y = lerp(y, -0.98 - 0.55 * l * smooth(clamp(w * 2)), o * a); z = lerp(z, 1.2 + 0.56 * l, o * a); k *= lerp(1, 0.92 * (1 - smooth(range(w, 0.55, 0.9))), o);
          }
        } else {                                                                                // the traffic jam
          const n = i - N; x = CLOT - 0.98 - (n % 2) * 0.3 - 0.04 * beat; y = 0.46 * Math.sin(n * 1.047 + 0.4); z = 0.46 * Math.cos(n * 1.047 + 0.4); k = pop(range(shut, 0.25 + 0.04 * n, 0.55 + 0.04 * n));
        }
        E.set(1.2 + Math.sin(s.a + spin) * 0.7, s.b + spin * 0.6, Math.sin(s.b + spin * 0.8) * 0.8);
        M.compose(P.set(x, y + bend(clamp(x, -HL, HL)), k < 0.02 ? -1e4 : z), Q.setFromEuler(E), SC.setScalar(Math.max(k, 1e-4))); cells.setMatrixAt(i, M);
      }
      cells.instanceMatrix.needsUpdate = true;
    },
  };
}
