// The person: a sculpted toy figure, about 3 heads tall, whose head really holds the brain.
// Everything is generated here, no model file. +X = the figure's LEFT, so the weak side is -X.
//   shared.showBody 0..1, shared.brainInBody bool, shared.weak 0..1 (dusk on the right side)
//   shared.bodyAnchor(name) -> world Vector3: head face neck hand_L hand_R elbow_L elbow_R shoulder_L shoulder_R foot_L foot_R knee_R floor
import * as THREE from 'three';
import { C, toon } from '../toon.js';
import { track, clamp, lerp, smooth, range, near } from '../context.js';
import { V, INK_W, weakU, skin, part, surface, ball, Limb, HC, headPoint, cutEl, facePoint, Drawing, flat } from './body-kit.js';

const NECK = -1.1, FLOOR = -4.5;                                // FLOOR is relative to the neck: y = -5.6 in the world
// warm colours on the healthy half, so the cool dusk half separates at a glance
const COL = { skin: C.body, hair: C.apricot, shirt: C.coral, shorts: C.cream, shoe: C.aqua, mitt: C.lilac, blush: C.brain };

// ---------- poses, relative to the neck. E = elbow, H = wrist, T = thumb direction, F = ankle ----------
const REST = {
  roll: 0, yaw: 0, EL: [.98, -1.2, .02], HL: [1.12, -1.92, .16], TL: [-.35, .1, 1], ER: [-.98, -1.2, .02], HR: [-1.12, -1.92, .16], TR: [.35, .1, 1],
  FL: [.42, FLOOR + .4, 0], FR: [-.42, FLOOR + .4, 0], toe: 0, fist: 0, walk: 0,
};
const WEAK = { ER: [-1.12, -1.2, .1], HR: [-.52, -1.3, .92], TR: [0, 1, .15], fist: 1, FR: [-.56, FLOOR + .44, .02], toe: .16, roll: .03 };   // arm flexed across the body, leg straight
const pose = (...o) => Object.values(Object.assign({}, REST, ...o)).flat();
const TOE = 26, FIST = 27, WALK = 28;
const P = {
  rest: pose(),
  ask: pose({ EL: [1.36, -.36, .05], HL: [1.78, .55, .12], TL: [-1, .1, .2], ER: [-.93, -1.24, -.02], HR: [-1.0, -2.05, .06], TR: [.5, 0, 1], roll: .035, fist: .35 }),   // "raise both hands": only the left answers
  move: pose(WEAK, { roll: .075, EL: [1.12, -1.02, -.1], HL: [1.62, -1.5, -.12], TL: [0, .3, 1], FL: [.4, FLOOR + .4, .5], FR: [-.72, FLOOR + .47, -.32], toe: .3 }),
  gait: pose(WEAK, { roll: .1, walk: .9, EL: [1.2, -.95, 0], HL: [1.75, -1.2, .1], TL: [0, .3, 1], toe: .3 }),   // unsteady: the good arm balances, the stiff leg swings out
  face: pose(WEAK, { roll: .02 }),
  sense: pose({ EL: [1.12, -1.12, .35], HL: [1.36, -1.12, 1.0], TL: [-.6, 1, 0], ER: [-1.12, -1.16, .3], HR: [-1.36, -1.42, .95], TR: [.6, 1, 0], fist: .25 }),
  calm: pose({ HR: [-.98, -2.02, .1], ER: [-.95, -1.2, 0], EL: [1.0, -1.18, .1], HL: [.86, -1.85, .42], fist: .4, roll: .045, yaw: .16 }),
  child: pose(WEAK, { roll: .05, EL: [1.15, -1.0, 0], HL: [1.62, -1.32, .2], TL: [0, .6, 1], FR: [-.6, FLOOR + .48, -.1], toe: .34, FL: [.4, FLOOR + .4, .12] }),
  step: pose({ ER: [-1.08, -1.14, .12], HR: [-1.06, -1.62, .72], TR: [.5, 1, .2], fist: .4, EL: [1.12, -1.1, -.1], HL: [1.36, -1.72, -.15], TL: [-.2, .2, 1], walk: 1, roll: .02, toe: .05 }),
  cimt: pose({ EL: [1.06, -1.18, .12], HL: [.62, -1.36, .86], TL: [0, 1, .1], ER: [-1.12, -.98, .5], HR: [-1.42, -.6, 1.2], TR: [.8, .5, 0], roll: -.03 }),
  talk: pose({ EL: [1.12, -1.1, .2], HL: [1.4, -.82, .66], TL: [-.7, .7, 0], ER: [-1.02, -1.18, .1], HR: [-1.0, -1.75, .42] }),
  final: pose({ EL: [1.26, -.42, .05], HL: [1.62, .2, .16], TL: [-1, .1, .2], ER: [-1.22, -.98, .1], HR: [-1.58, -.86, .4], TR: [.4, 1, .1], fist: .1 }),
};
// face: smile, open, droop, brow raise, gaze x, lid, mouth width
const F = {
  speak: [-.1, .4, .9, .3, 0, 0, .85], see: [.1, 0, .6, .4, 0, 0, .9], cry: [-.5, .35, .6, -.6, 0, .25, 1],
  rest: [.5, 0, 0, 0, 0, 0, 1], droop: [.65, 0, 1, .3, 0, 0, 1.1], sense: [.02, .22, .75, .5, 1, 0, .8], calm: [-.12, 0, .7, -.5, 1, .5, .85],
  child: [.6, 0, .7, .4, .2, 0, .8], effort: [.5, 0, .45, -.3, -1, 0, .85], step: [.6, .1, .5, .2, 0, 0, 1], talk: [.25, .5, .35, .3, 0, 0, .95], final: [.85, .55, .16, .4, 0, 0, 1.15],
};
const MOUTHS = [.15, .55, .9, .4, .75, .2, .6, 1, .3, .05];

const tone = (c, side = 'split') => skin(c, side, { warm: C.apricot, k: .38 });

export function create(ctx) {
  if (ctx.tier === 'none') return null;
  const { scene, shared } = ctx;
  const root = new THREE.Group(); root.name = 'person'; root.visible = false; scene.add(root);
  const head = new THREE.Group(); head.position.copy(HC); root.add(head);
  const G = new THREE.Group(); G.position.y = NECK; root.add(G);            // neck pivot, the child version scales this
  const U = new THREE.Group(); G.add(U);

  // ---- head bowl: outside, round lip, inside ----
  const az = 72, cut = (a) => cutEl(a, .0, .45), LIP = .9;
  part(surface(44, az, (t, a, v) => {
    const c = cut(a);
    if (t < .6) headPoint(a, lerp(-Math.PI / 2 + .001, c, t / .6), v);
    else if (t < .72) { const q = (t - .6) / .12 * Math.PI; headPoint(a, c + Math.sin(q) * .045, v, lerp(1, LIP, (1 - Math.cos(q)) / 2)); }
    else headPoint(a, lerp(c, -1.2, (t - .72) / .28), v, LIP);
  }), tone(COL.skin), head);
  // ---- clear dome with a drawn highlight ----
  const domeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, uniforms: { uInk: { value: new THREE.Color(C.ink) }, uO: { value: 1 }, uK: { value: 1 } },
    vertexShader: 'varying vec3 n, v; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: `varying vec3 n, v; uniform vec3 uInk; uniform float uO, uK;
      void main(){ vec3 N = normalize(n), E = normalize(v); float f = dot(N, E), aa = fwidth(f);
        float th = sqrt(.045 * uK * clamp(v.z / 5., .35, 6.)), ink = 1. - smoothstep(th - aa, th + aa, f);
        vec3 h = normalize(vec3(-.5, .62, .6)), t = normalize(cross(h, vec3(0., 1., 0.))), b = cross(t, h);
        vec2 q = vec2(dot(N, t), dot(N, b)) * mat2(.8, .6, -.6, .8);
        float d = length(max(abs(q) - vec2(.2, 0.), 0.)) - .065, d2 = length(q - vec2(.42, 0.)) - .065; d = min(d, d2);
        float aw = fwidth(d), hi = (1. - smoothstep(-aw, aw, d)) * step(0., dot(N, h));
        vec3 c = mix(vec3(1.), uInk, ink); gl_FragColor = vec4(c, max(max(.13, hi * .92), ink) * uO);
        #include <colorspace_fragment>
      }`,
  });
  const dome = part(surface(24, az, (t, a, v) => headPoint(a, lerp(cut(a) + .02, Math.PI / 2 - .001, t), v, .985)), domeMat, head, 0);
  dome.renderOrder = 20;
  // ---- hair: a soft bowl cut that sits over the dome ----
  const hair = new THREE.Group(); head.add(hair);
  const hairMat = skin(COL.hair, 'split', { warm: C.vessel, k: .3 }); hairMat.side = THREE.DoubleSide;
  const LOCKS = 11, hairCut = (a) => cutEl(a, -.06, .44) - .13 * Math.abs(Math.sin(a * LOCKS / 2)) ** .8;
  part(surface(40, LOCKS * 14, (t, a, v) => {
    const c = hairCut(a), lobe = Math.abs(Math.sin(a * LOCKS / 2));
    if (t < .16) headPoint(a, c + .05 * (1 - t / .16), v, lerp(.98, 1.05, t / .16));
    else { const q = (t - .16) / .84, e = lerp(c, Math.PI / 2 - .001, q); headPoint(a, e, v, 1.055 + .035 * Math.sin(Math.min(1, q * 4) * Math.PI / 2) + .03 * lobe * (1 - q) ** 2); }
  }), hairMat, hair);
  // inked fringe line
  { const pts = []; for (let i = 0; i < LOCKS * 14; i++) { const an = i / (LOCKS * 14) * Math.PI * 2; pts.push(headPoint(an, hairCut(an) + .002, V(), 1.026)); }
    hair.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), LOCKS * 28, .03, 6, true), flat(C.ink))); }
  for (const [dx, h, lean, r] of [[.05, .4, .55, .17], [-.14, .24, -.5, .13]])        // tuft
    part(surface(14, 16, (t, a, v) => { const q = (1 - t) ** .5 * r * Math.min(1, t * 5 + .55); v.set(dx + Math.sin(a) * q + lean * h * t * t, 1.2 + h * t, Math.cos(a) * q - .05); }), skin(COL.hair, dx < 0 ? 'split' : 'L', { warm: C.vessel, k: .3 }), hair);
  // ---- ears ----
  for (const s of [1, -1]) { const e = part(ball(.14, .24, .2), tone(COL.skin, s > 0 ? 'L' : 'R'), head); e.position.set(s * 1.2, -.2, 0); e.rotation.z = -s * .12; }

  // ---- drawn face ----
  const faceMap = (x, y, o, v) => facePoint(x, y, o, v);
  const dr = {}, fm = {};
  for (const [k, c, o] of [['blush', COL.blush, 1], ['ink', C.ink, 2], ['in', C.vessel, 3], ['white', C.cream, 4]]) {
    dr[k] = new Drawing(faceMap);
    fm[k] = new THREE.Mesh(new THREE.BufferGeometry(), flat(c, { polygonOffset: true, polygonOffsetFactor: -o, polygonOffsetUnits: -o * 2 }));
    fm[k].frustumCulled = false; fm[k].renderOrder = o; head.add(fm[k]);
  }
  function drawFace(p, child, blink) {
    const [smile, open, droop, brow, gaze, lid, mw] = p;
    for (const k in dr) dr[k].clear();
    const ex = .43 + child * .02, ey = -.16 - child * .06, es = 1 + child * .3, cl = Math.max(lid * .5, blink);
    for (const s of [1, -1]) {
      const x = s * ex + gaze * .06, rx = .105 * es, ry = .15 * es * (1 - cl);
      if (cl > .8) dr.ink.stroke(arc(s * ex, ey + .02, .13 * es, -.055, 10), .05);
      else {
        dr.ink.ellipse(x, ey, rx, Math.max(.03, ry));
        dr.white.ellipse(x + .035 * es, ey + ry * .42, .036 * es, .042 * es * (1 - cl * .5), .016);
        dr.white.ellipse(x - .035 * es, ey - ry * .45, .016 * es, .018 * es, .016);
        if (lid > .15) dr.ink.stroke(arc(s * ex + gaze * .04, ey + ry * .9, .15, .02, 8), .045);
      }
      // brows stay level on both sides: the forehead is spared
      dr.ink.stroke(arc(s * ex, ey + .29 + brow * .06 + child * .03, .115, .035 + .012 * brow, 10, -s * Math.abs(brow) * .3), (t) => .028 + .024 * Math.sin(t * Math.PI));
      const low = s < 0 ? droop : 0;
      dr.blush.ellipse(s * .68, -.45 - low * .07, .135, .085 * (1 - low * .25), .008);
    }
    dr.ink.stroke(arc(0, -.36, .05, -.028, 8), .036);
    // mouth: x<0 is the figure's right. The weak corner hangs, moves less and is pulled towards the good side.
    const w = .27 * mw * (1 - child * .1), my = -.64 - child * .01, N = 25, mid = [], up = [], lo = [];
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1) * 2 - 1, wk = smooth(clamp(-t + .1)), act = 1 - droop * .8 * wk;
      const x = t * w * (t < 0 ? 1 - droop * .1 : 1 + droop * .12) + droop * .045;
      const y = my + smile * act * (t * t - .35) * .2 - droop * wk ** 1.5 * .23 + droop * (1 - wk) * .025 * Math.max(0, t);
      const o = open * .16 * Math.sqrt(Math.max(0, 1 - t * t)) * (1 - droop * .45 * wk);
      mid.push([x, y]); up.push([x, y + o * .35]); lo.push([x, y - o]);
    }
    if (open > .06) {
      dr.ink.band(up, lo, .012); dr.ink.stroke(up, .05, .013); dr.ink.stroke(lo, .05, .013);
      if (open > .2) { const tg = lo.slice(6, 19).map(([x, y]) => [x, y + .018]); dr.in.band(tg.map(([x, y], i) => [x, y + .09 * open * Math.sin((i / 12) * Math.PI)]), tg, .017); }
    } else dr.ink.stroke(mid, .052);
    dr.ink.stroke(arc(mid[N - 1][0] + .06, mid[N - 1][1] + .02, .032, -.02, 6, 1.35), .026);                 // little crease at the working corner
    if (droop > .3) dr.ink.stroke([[mid[0][0] - .075, mid[0][1] + .05], [mid[0][0] - .085, mid[0][1]], [mid[0][0] - .06, mid[0][1] - .05]], .026 * droop);
    for (const k in dr) { fm[k].geometry.dispose(); dr[k].into(fm[k].geometry = new THREE.BufferGeometry()); }
  }

  // ---- torso ----
  const TW = (y) => lerp(.5, .83, smooth(clamp(-y / 1.75)));
  part(surface(30, 48, (t, a, v) => {                                    // tee, from hem to neck
    const y = lerp(-1.72, .02, t), r = Math.max(.24, TW(y) * Math.sqrt(clamp((1 - t) * 3.4)) * (.94 + .06 * Math.sqrt(clamp(t * 14))));
    v.set(Math.sin(a) * r, y, Math.cos(a) * r * .84);
  }), skin(COL.shirt), U);
  part(surface(20, 48, (t, a, v) => { const e = (t - 1) * Math.PI / 2 * .999; v.set(Math.sin(a) * Math.cos(e) * .8, -1.62 + Math.sin(e) * .62, Math.cos(a) * Math.cos(e) * .68); }), skin(COL.shorts), U);
  part(surface(8, 32, (t, a, v) => v.set(Math.sin(a) * .25, lerp(-.2, .3, t), Math.cos(a) * .25)), tone(COL.skin), U);
  { const g = new THREE.TorusGeometry(.29, .07, 10, 40); g.rotateX(Math.PI / 2); part(g, skin(COL.shirt), U).position.y = -.01; }

  // ---- limbs ----
  const arm = {}, leg = {}, hand = {}, shoe = {};
  for (const s of ['L', 'R']) {
    const k = s === 'L' ? 1 : -1;
    arm[s] = new Limb(); arm[s].tube(tone(COL.skin, s), U, .1, 1, .17, .15); arm[s].tube(skin(COL.shirt, s), U, 0, .47, .25, .27);
    leg[s] = new Limb(); leg[s].tube(tone(COL.skin, s), G, .1, 1, .24, .19); leg[s].tube(skin(COL.shorts, s), G, 0, .46, .33, .35);
    for (const [l, u, rad, par] of [[arm[s], .47, .168, U], [leg[s], .46, .226, G]]) {      // hem lines
      const m = new THREE.Mesh(new THREE.TorusGeometry(rad, .024, 6, 32), flat(C.ink)); m.frustumCulled = false; par.add(m); l.hem = { m, u };
    }
    const h = hand[s] = new THREE.Group(); U.add(h);                    // fingers along -Y, thumb towards +Z
    const palm = part(ball(.15, .27, .215, 2.3, 18), tone(COL.skin, s), h); palm.position.y = -.2; h.userData.palm = palm;
    const th = part(ball(.085, .165, .09, 2, 14), tone(COL.skin, s), h); th.position.set(0, -.13, .2); th.rotation.x = -.75; h.userData.thumb = th;
    const f = shoe[s] = new THREE.Group(); G.add(f);
    part(ball(.29, .3, .43, 2.5, 18), skin(COL.shoe, s), f).position.set(k * .03, -.13, .14);
    part(ball(.32, .1, .47, 3, 14), skin(C.cream, s), f).position.set(k * .03, -.32, .15);
  }
  // CIMT mitt on the LEFT (good) hand
  const mitt = new THREE.Group(); hand.L.add(mitt);
  part(ball(.24, .36, .31, 2.5, 20), skin(COL.mitt, 'L'), mitt).position.y = -.26;
  { const t = part(ball(.12, .2, .13, 2.2, 14), skin(COL.mitt, 'L'), mitt); t.position.set(0, -.16, .3); t.rotation.x = -.7; }
  { const c = part(new THREE.TorusGeometry(.2, .085, 12, 32), skin(C.cream, 'L'), mitt); c.rotation.x = Math.PI / 2; c.position.y = .06; }
  // cup to reach for
  const cup = new THREE.Group(); G.add(cup);
  const CUP = [[0, -.24], [.2, -.24], [.235, -.2], [.27, .25], [.235, .25], [.2, -.14], [0, -.14]];
  part(surface(25, 32, (t, a, v) => {
    const q = t * 6 * .9999, i = Math.floor(q), f = q - i, r = lerp(CUP[i][0], CUP[i + 1][0], f);
    v.set(Math.sin(a) * r, lerp(CUP[i][1], CUP[i + 1][1], f), Math.cos(a) * r);
  }), toon(C.aqua), cup);
  part(new THREE.TorusGeometry(.15, .045, 10, 28), toon(C.aqua), cup).position.set(-.33, .01, 0);
  part(ball(.54, .065, .54, 2.4, 16), toon(C.cream), cup).position.y = -.3;
  // ground
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 48), flat(C.ink, { transparent: true, opacity: .13, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = FLOOR; G.add(shadow);

  // ---------- drawn marks that live in the 3D space (billboards, redrawn on twos) ----------
  const marks = {};
  const mark = (name, z, layers) => {                                    // layers: [color, fn(drawing, jitter, variant)]
    const g = new THREE.Group(); g.userData.v = [0, 1, 2].map((v) => {
      const sub = new THREE.Group();
      layers.forEach(([c, fn], i) => {
        const d = new Drawing(); let s = v * 7919 + 77; const j = (a = .012) => { s = (s * 16807 + 11) % 2147483647; return (s / 2147483647 - .5) * 2 * a; };
        fn(d, j, v); const m = new THREE.Mesh(d.into(new THREE.BufferGeometry()), flat(c, { depthTest: z })); m.renderOrder = 30 + i; m.position.z = i * .002; m.frustumCulled = false; sub.add(m);
      }); g.add(sub); return sub;
    }); g.visible = false; root.add(g); marks[name] = g;
  };
  const zig = (x, y, l, a, j) => { const o = [], c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 5; i++) { const u = i / 4 * l, w = (i % 2 ? 1 : -1) * .06; o.push([x + u * c - w * s + j(), y + u * s + w * c + j()]); } return o; };
  const rays = (d, j, r0, r1, n, a0, a1, w) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / (n - 1)) + j(.04), r = lerp(r0, r1, i % 2 ? .8 : 1); d.stroke([[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r, Math.sin(a) * r]], w); } };
  mark('stiffArm', false, [[C.ink, (d, j) => { d.stroke(zig(-.1, .14, .34, 2.5, j), .045); d.stroke(zig(-.2, -.06, .34, 3.1, j), .045); d.stroke(zig(-.1, -.26, .34, 3.75, j), .045); }]]);
  mark('stiffLeg', false, [[C.ink, (d, j) => { d.stroke(zig(-.36, .1, .3, 2.9, j), .045); d.stroke(zig(-.36, -.14, .3, 3.4, j), .045); }]]);
  mark('feel', false, [[C.ink, (d, j) => rays(d, j, .4, .7, 7, -.8, 1.7, .055)]]);
  mark('numb', false, [[C.ink, (d, j) => { for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; d.ellipse(Math.cos(a) * .5 + j(), Math.sin(a) * .5 + j(), .024, .024, 0, 0, 10); } }]]);
  mark('tangle', true, [[C.ink, (d, j) => { const o = []; for (let i = 0; i <= 140; i++) { const u = i / 140, a = u * 19; o.push([Math.cos(a) * (.13 + .15 * Math.sin(u * 7)) + (u - .5) * .35 + j(.003), Math.sin(a * .83) * (.2 + .05 * Math.cos(u * 11)) + j(.003)]); } d.stroke(o, .042); }]]);
  mark('step', true, [[C.ink, (d, j) => { for (const r of [.55, .74]) { const o = []; for (let i = 0; i <= 14; i++) { const a = lerp(-.55, .5, i / 14); o.push([Math.cos(a) * r + j(.005), Math.sin(a) * r]); } d.stroke(o, (t) => .025 + .03 * Math.sin(t * Math.PI)); } }]]);
  mark('reach', false, [[C.ink, (d, j) => rays(d, j, .42, .66, 5, 1.0, 2.9, .05)]]);
  mark('cheerL', false, [[C.ink, (d, j) => rays(d, j, .46, .74, 5, 0, 1.9, .055)]]);
  mark('cheerR', false, [[C.ink, (d, j) => rays(d, j, .42, .6, 3, 1.7, 2.7, .05)]]);
  mark('voice', false, [[C.ink, (d, j, v) => { for (let n = 0; n < 3; n++) { const r = .2 + n * .17 + v * .02, o = []; for (let i = 0; i <= 14; i++) { const a = lerp(-.62, .62, i / 14); o.push([Math.cos(a) * r + j(.004), Math.sin(a) * r]); } d.stroke(o, .05); } }]]);

  // ---------- returning signal: beads that travel down the weak limbs ----------
  const beadGeo = ball(1, 1, 1, 2, 10), beads = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group(), a = new THREE.Mesh(beadGeo, flat(C.ink, { depthTest: false, transparent: true })), b = new THREE.Mesh(beadGeo, flat(C.signal, { depthTest: false, transparent: true }));
    a.scale.setScalar(1.4); a.renderOrder = 24; b.renderOrder = 25; g.add(a, b); g.visible = false; root.add(g); beads.push(g);
  }

  // ---------- timeline ----------
  const on = (o) => track({ 'opening-title': 0, ...o });
  const next = (id) => ctx.beats[ctx.beats.findIndex((b) => b.id === id) + 1]?.id;
  const only = (id) => on({ [id]: 1, [next(id)]: 0 });
  const show = on({ 'symptoms-opposite': 1, cause: 0, 'treatment-physio': 1, 'treatment-ongoing': 1, sources: 0 });
  const weak = on({ 'symptoms-opposite': 1, 'treatment-physio': .62, 'treatment-cimt': .5, 'treatment-speech': .42, 'treatment-ongoing': .32 });
  const wipe = on({ 'symptoms-opposite': 1 });
  const hairOn = on({ 'symptoms-face': 1, 'symptoms-behaviour': 1, cause: 0, 'treatment-cimt': 1, 'treatment-ongoing': 1, sources: 0 });
  const poseAt = track({ 'opening-title': P.rest, 'symptoms-opposite': P.ask, 'symptoms-movement': P.move, 'symptoms-walking': P.gait, 'symptoms-face': P.face, 'symptoms-senses': P.sense, 'symptoms-behaviour': P.calm, 'symptoms-children': P.child, cause: P.rest, 'treatment-physio': P.step, 'treatment-cimt': P.cimt, 'treatment-speech': P.talk, 'treatment-ongoing': P.final, sources: P.rest });
  const faceAt = track({ 'opening-title': F.rest, 'symptoms-opposite': F.droop, 'symptoms-speech': F.speak, 'symptoms-senses': F.sense, 'symptoms-vision': F.see, 'symptoms-behaviour': F.calm, 'symptoms-emotion': F.cry, 'symptoms-children': F.child, 'treatment-physio': F.step, 'treatment-cimt': F.effort, 'treatment-speech': F.talk, 'treatment-ongoing': F.final });
  const child = only('symptoms-children'), mittOn = only('treatment-cimt'), beadLeg = on({ 'treatment-physio': 1, 'treatment-cimt': 0 });
  const beadArm = on({ 'treatment-physio': 1, 'treatment-speech': 0 });
  const bump = (k, id) => smooth(range(near(k, id), .55, 1));

  const a = V(), b = V(), c = V(), m4 = new THREE.Matrix4(), S = { L: V(.52, -.36, 0), R: V(-.52, -.36, 0) }, HIP = { L: V(.37, -1.78, 0), R: V(-.37, -1.78, 0) };
  const pos = Object.fromEntries(['EL', 'HL', 'TL', 'ER', 'HR', 'TR', 'FL', 'FR'].map((k) => [k, V()]));
  function applyPose(p, step) {
    let i = 2; for (const k in pos) { pos[k].fromArray(p, i); i += 3; }
    const toe = p[TOE], fist = p[FIST], walk = p[WALK];
    let sway = 0, liftL = 0, liftR = 0;
    if (walk > .001) {
      const ph = step * Math.PI * 2, sL = Math.sin(ph), sR = -sL;
      liftL = Math.max(0, Math.cos(ph)); liftR = Math.max(0, -Math.cos(ph));
      pos.FL.z += sL * .55 * walk; pos.FL.y += liftL * .42 * walk;
      pos.FR.z += sR * .34 * walk; pos.FR.y += liftR * .2 * walk; pos.FR.x -= liftR * .16 * walk;       // the weak leg swings a little outwards
      pos.HL.z -= sL * .5 * walk; pos.EL.z -= sL * .25 * walk; pos.HR.z -= sR * .14 * walk; sway = (liftL - liftR) * .035 * walk;
    }
    U.rotation.set(0, p[1], p[0] + sway); U.updateMatrix();
    for (const s of ['L', 'R']) {
      arm[s].set(S[s], pos['E' + s], pos['H' + s]);
      const h = hand[s], t = pos['T' + s]; a.copy(arm[s].dir).negate(); if (s === 'R') a.lerp(b.set(0, 1, -.1), fist * .25).normalize();
      b.copy(t).addScaledVector(a, -t.dot(a)).normalize(); c.crossVectors(a, b); h.quaternion.setFromRotationMatrix(m4.makeBasis(c, a, b)); h.position.copy(pos['H' + s]).addScaledVector(a, .03);
      const hip = b.copy(HIP[s]).applyMatrix4(U.matrix), ft = pos['F' + s], ank = a.copy(ft); ank.y += .02;
      const stiff = s === 'R' ? 1 - walk * .4 : 0, lift = s === 'L' ? liftL : liftR;
      c.lerpVectors(hip, ank, .5); c.z += (1 - stiff) * .07 + lift * walk * (s === 'L' ? .3 : .12); c.x += (s === 'L' ? 1 : -1) * .03;
      leg[s].set(hip, c, ank);
      const f = shoe[s]; f.position.copy(ft); f.rotation.set((s === 'R' ? toe : 0) + lift * walk * (s === 'L' ? -.18 : .13), s === 'L' ? .16 : -.16 + toe * .5, s === 'R' ? toe * .35 : 0);
    }
    for (const l of [arm.L, arm.R, leg.L, leg.R]) { l.at(l.hem.u, l.hem.m.position); l.hem.m.quaternion.setFromUnitVectors(c.set(0, 0, 1), l.tangent(l.hem.u, a)); }
    const { palm, thumb } = hand.R.userData;                             // a closed, tight hand
    palm.scale.set(1 + fist * .16, 1 - fist * .22, 1 - fist * .04); palm.position.y = -.2 + fist * .05;
    thumb.rotation.x = -.75 + fist * .5; thumb.position.set(-fist * .06, -.13, .2 - fist * .05);
    shadow.scale.set(1.25 + Math.abs(pos.FL.x - pos.FR.x) * .2, .8 + Math.abs(pos.FL.z - pos.FR.z) * .35, 1); shadow.position.x = (pos.FL.x + pos.FR.x) / 2;
  }
  const world = (obj, v) => obj.localToWorld(v.clone());
  shared.showBody = 0; shared.brainInBody = false; shared.weak = 0;
  shared.bodyAnchor = (n) => {
    root.updateMatrixWorld(true);
    switch (n) {
      case 'head': return world(head, V()); case 'face': return world(head, facePoint(0, -.4, 0, V())); case 'neck': return world(G, V());
      case 'hand_L': return world(hand.L, V(0, -.2, 0)); case 'hand_R': return world(hand.R, V(0, -.2, 0));
      case 'elbow_R': return world(U, pos.ER); case 'elbow_L': return world(U, pos.EL); case 'shoulder_R': return world(U, S.R); case 'shoulder_L': return world(U, S.L);
      case 'foot_R': return world(G, pos.FR); case 'foot_L': return world(G, pos.FL); case 'knee_R': return world(G, leg.R.E);
      case 'floor': return world(G, V(0, FLOOR, 0)); default: return null;
    }
  };

  let timer = 0, keyP = '', keyF = '';
  const put = (name, v, anchor, dx, dy, dz, s, tw) => {
    const g = marks[name]; g.visible = v > .02; if (!g.visible) return;
    g.position.copy(shared.bodyAnchor(anchor)).add(a.set(dx * side, dy, dz).applyQuaternion(ctx.camera.quaternion));
    g.quaternion.copy(ctx.camera.quaternion); g.scale.setScalar(s * (v < 1 ? v * (1 + .5 * Math.sin(v * Math.PI)) : 1)); g.scale.x *= side; g.userData.v.forEach((x, i) => { x.visible = i === tw; });
  };
  let side = 1;                                                           // -1 when we look at the figure from behind: marks mirror with it
  const loop = () => { timer = 0; ctx.invalidate(); };

  return {
    resize(view) {                                                          // finer line on a narrow phone
      const k = view.portrait ? .55 : 1; domeMat.uniforms.uK.value = k;
      root.traverse((o) => { const w = o.userData.ink?.material.userData.w; if (w) w.value = INK_W * k; });
    },
    update(f) {
      const k = f.k, s = show(k); shared.showBody = s; shared.weak = s > 0 ? weak(k) : 0;
      root.visible = s > .003; shared.brainInBody = s > .97;
      if (!root.visible) return false;
      const tick = f.reduced ? 0 : Math.floor(f.now * 12), tw = f.reduced ? 0 : Math.floor(f.now * 5) % 3;     // hand-drawn: 12 poses a second
      weakU.uWipe.value = smooth(range(wipe(k), .55, 1)); weakU.uDusk.value = shared.weak;

      // The body rises around the brain, the dome drops on last. Leaving plays the same thing backwards.
      const low = (1 - smooth(range(s, 0, .8))) * 9, lid = range(s, .72, 1), ch = child(k);
      head.position.y = HC.y - low; G.position.y = NECK - low; G.scale.setScalar(lerp(1, .68, ch));
      const hv = hairOn(k), hp = smooth(range(hv, .12, 1));
      dome.visible = lid > 0 && hp < .995; dome.position.y = (1 - smooth(lid)) * 3.2 + low; domeMat.uniforms.uO.value = smooth(range(lid, 0, .4));
      hair.visible = hv > .1; hair.position.set(0, (1 - hp) * 1.9, -(1 - hp) * .5); hair.rotation.set(-(1 - hp) * .5, 0, (1 - hp) * .25); hair.scale.setScalar(smooth(range(hv, .1, .45)) + .0001);

      const p = poseAt(k), step = f.reduced ? .2 : (tick / 12 * .62) % 1;
      const kp = p.map((x) => x.toFixed(3)).join() + (p[WALK] > .001 ? step.toFixed(3) : '');
      if (kp !== keyP) { keyP = kp; applyPose(p, step); }

      const fc = faceAt(k).slice(), talk = bump(k, 'treatment-speech'), blink = !f.reduced && (tick % 47) < 2 ? 1 : 0;
      if (talk > 0) fc[1] = lerp(fc[1], f.reduced ? .55 : MOUTHS[Math.floor(tick / 2) % MOUTHS.length] * .85, talk);
      const kf = fc.map((x) => x.toFixed(3)).join() + ch.toFixed(2) + blink;
      if (kf !== keyF) { keyF = kf; drawFace(fc, ch, blink); }

      const mt = smooth(range(mittOn(k), .35, 1)); mitt.visible = cup.visible = mt > .01; mitt.scale.setScalar(Math.max(.01, mt)); hand.L.userData.palm.visible = hand.L.userData.thumb.visible = mt < .7;
      cup.position.set(-1.78, -1.14 - (1 - mt) * .6, 1.95); cup.scale.setScalar(Math.max(.01, mt) * 1.05);

      side = a.setFromMatrixColumn(ctx.camera.matrixWorld, 0).x < 0 ? -1 : 1;
      const mv = bump(k, 'symptoms-movement'), se = bump(k, 'symptoms-senses'), on1 = bump(k, 'treatment-ongoing');
      put('stiffArm', mv, 'elbow_R', -.38, .1, .3, 1, tw); put('stiffLeg', mv, 'knee_R', -.06, 0, .3, 1, tw);
      put('feel', se, 'hand_L', 0, 0, .3, .9, tw); put('numb', se, 'hand_R', 0, 0, .3, .9, tw);
      put('tangle', bump(k, 'symptoms-behaviour'), 'head', 1.3, 1.3, 0, 1.35, tw); put('step', bump(k, 'treatment-physio'), 'foot_R', 0, 0, 0, .9, tw);
      put('reach', bump(k, 'treatment-cimt'), 'hand_R', 0, .05, .3, .9, tw); put('voice', talk, 'face', .34, -.24, .15, .85, tw);
      put('cheerL', on1, 'hand_L', 0, .02, .3, .9, tw); put('cheerR', on1, 'hand_R', 0, 0, .3, .9, tw);

      // beads of signal, down the arm and the leg on the weak side only
      const ba = smooth(range(beadArm(k), .5, 1)), bl = smooth(range(beadLeg(k), .5, 1)), ph = f.reduced ? .1 : tick / 12 * .36;
      beads.forEach((g, i) => {
        const L = i < 4, v = L ? ba : bl; g.visible = v > .02; if (!g.visible) return;
        const u = ((L ? i / 4 : (i - 4) / 5) + ph) % 1; (L ? arm.R : leg.R).at(.12 + u * .74, g.position); (L ? U : G).localToWorld(g.position);
        g.scale.setScalar((L ? .07 : .085) * v * Math.min(1, Math.sin(u * Math.PI) * 3) + .0001);
      });
      if (!f.reduced && !timer && !document.hidden) timer = setTimeout(loop, 82);     // redraw on twos instead of every frame
      return false;
    },
  };
}
// n points of a shallow arc centred on (x, y): half width w, height h, rotated by r
function arc(x, y, w, h, n, r = 0) {
  const o = [], c = Math.cos(r), s = Math.sin(r);
  for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1, a = t * w, b = h * (1 - t * t) - h * .5; o.push([x + a * c - b * s, y + a * s + b * c]); }
  return o;
}
