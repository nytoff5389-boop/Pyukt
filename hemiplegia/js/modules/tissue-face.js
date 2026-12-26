// The brain's tiny face: every feature is one flat brush stroke draped over the front of the frontal lobes.
// +X = the patient's LEFT, so the left eye (viewer's right) is the one that falls asleep.
import { C } from '../toon.js';
import { track, clamp, lerp } from '../context.js';

const N = 26, ROWS = 4;
// show, left eye open, right eye open, left smile, right smile, worried brows
const MOODS = { happy: [1, 1, 1, 1, 1, 0], worried: [1, 1, 1, -.55, -.55, 1], asleep: [1, 0, 1, -.5, .1, .7], tired: [1, .5, 1, .5, 1, 0] };
const hidden = (m) => [0, ...m.slice(1)];
const BY_BEAT = {
  opening: MOODS.happy,
  'symptoms-opposite': hidden(MOODS.worried),
  'cause-cns': MOODS.worried,
  'cause-stroke-types': MOODS.asleep,
  'cause-stroke-scan': MOODS.worried,
  'cause-motor-cortex': [1, 1, 1, .5, .5, 0],
  'cause-corticospinal': hidden(MOODS.asleep),
  'cause-internal-capsule': hidden(MOODS.asleep),
  'treatment-medication': MOODS.asleep,
  'treatment-surgery': [1, 0, 1, .15, .7, 0],
  'treatment-physio': hidden(MOODS.tired),
  'treatment-ongoing': MOODS.tired,
  sources: MOODS.happy,
};

export function createFace(ctx, cortex, root, { y = .04, eyeX = .2 } = {}) {
  const { THREE, shared } = ctx;
  // Height field of the forehead: highest z per cell, then blurred, so strokes bridge the grooves like a sticker.
  const S = .025, X0 = -.6, Y0 = -.6, W = 49, H = 49, q = new THREE.Vector3(), inv = root.matrixWorld.clone().invert();
  let h = new Float32Array(W * H).fill(-9);
  for (const m of cortex) {
    const p = m.geometry.attributes.position, mat = inv.clone().multiply(m.matrixWorld);
    for (let i = 0; i < p.count; i++) {
      q.fromBufferAttribute(p, i).applyMatrix4(mat); if (q.z < .1) continue;
      const a = Math.round((q.x - X0) / S), b = Math.round((q.y - Y0) / S);
      for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
        const u = a + j, v = b + k; if (u >= 0 && v >= 0 && u < W && v < H) h[v * W + u] = Math.max(h[v * W + u], q.z);
      }
    }
  }
  const blur = () => {
    const o = h.slice();
    for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) {
      let s = 0, n = 0;
      for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const e = h[clamp(v + j, 0, H - 1) * W + clamp(u + k, 0, W - 1)]; if (e > -5) { s += e; n++; } }
      if (n) o[v * W + u] = s / n;
    }
    h = o;
  };
  const top = h.slice(); for (let i = 0; i < 4; i++) blur();
  for (let i = 0; i < h.length; i++) h[i] = Math.max(h[i], top[i] - .012);
  blur(); blur();
  const z = (x, yy) => {
    const a = clamp((x - X0) / S, 0, W - 1.001), b = clamp((yy - Y0) / S, 0, H - 1.001), i = a | 0, j = b | 0;
    return lerp(lerp(h[j * W + i], h[j * W + i + 1], a - i), lerp(h[(j + 1) * W + i], h[(j + 1) * W + i + 1], a - i), b - j);
  };

  const group = new THREE.Group(); group.name = 'brain_face'; root.add(group);
  const idx = []; for (let i = 0; i < N; i++) for (let r = 0; r < ROWS; r++) { const a = i * (ROWS + 1) + r, b = a + ROWS + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const stroke = (color, lift) => {
    const g = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array((N + 1) * (ROWS + 1) * 3), 3);
    g.setAttribute('position', pos); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false }));
    m.frustumCulled = false; m.raycast = () => {}; group.add(m);
    // Spine from -a to a along curve(t). Half width is a round-capped line `w`, swelling to an ellipse of height `b`.
    return (cx, cy, a, w, b, curve) => {
      m.visible = a > .001 && w + b > .0005; if (!m.visible) return;
      for (let i = 0; i <= N; i++) {
        const t = Math.sin((i / N - .5) * Math.PI), c = Math.min(1, w / a), e = Math.max(0, (Math.abs(t) - 1 + c) / c);
        const x = cx + t * a, my = cy + curve(t), hw = Math.max(w * Math.sqrt(Math.max(0, 1 - e * e)), b * Math.sqrt(Math.max(0, 1 - t * t)));
        for (let r = 0; r <= ROWS; r++) { const yy = my + (r / ROWS * 2 - 1) * hw; pos.setXYZ(i * (ROWS + 1) + r, x, yy, z(x, yy) + lift); }
      }
      pos.needsUpdate = true;
    };
  };
  const blush = new THREE.Color(C.vessel).lerp(new THREE.Color(C.brainShade), .5);
  const L = .014, part = {
    cheekL: stroke(blush, L), cheekR: stroke(blush, L), eyeL: stroke(C.ink, L + .004), eyeR: stroke(C.ink, L + .004),
    glintL: stroke(C.cream, L + .009), glintR: stroke(C.cream, L + .009), browL: stroke(C.ink, L + .004), browR: stroke(C.ink, L + .004), mouth: stroke(C.ink, L + .006),
  };
  // The drawn midline would run straight through the mouth. While the face shows, that line thins to a soft crease around it.
  const gap = { value: 0 };
  for (const o of ['groove_ink_L', 'groove_ink_R']) {
    const m = ctx.brain.nodes[o]?.material; if (!m) continue;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uGap = gap; sh.uniforms.uCrease = { value: new THREE.Color(C.brainShade) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ; uniform float uGap; uniform vec3 uCrease;')
        .replace('#include <opaque_fragment>', `if (uGap > .01 && vQ.z > .45 && abs(vQ.x) < .07 && abs(vQ.x) > .03 * smoothstep(.1 * uGap, .1 * uGap + .16, abs(vQ.y - ${(y - .06).toFixed(3)}))) { if (abs(vQ.x) > .016) discard; outgoingLight = uCrease; }\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'grooveInk'; m.needsUpdate = true;
  }
  const mood = track(BY_BEAT), zero = () => 0;
  let sig = '';

  function draw([show, oL, oR, sL, sR, brow]) {
    gap.value = show;
    group.visible = show > .01; if (!group.visible) return;
    const s = show * show * (3 - 2 * show);
    for (const [side, open, cheek, eye, glint, br] of [[1, oL, part.cheekL, part.eyeL, part.glintL, part.browL], [-1, oR, part.cheekR, part.eyeR, part.glintR, part.browR]]) {
      const x = side * eyeX, c = 1 - open;
      eye(x, y - c * .012, (.044 + .02 * c) * s, .011 * s, .06 * open * s, (t) => -.026 * c * (1 - t * t) * s);
      const g = clamp(open * 2 - 1) * s; glint(x - .013, y + .022, .014 * g, .001, .017 * g, zero);
      cheek(side * (eyeX + .1), y - .085, .05 * s, .001, .027 * s, zero);
      br(x + side * .004, y + .115, .042 * brow * s, .009 * brow * s, 0, (t) => -side * t * .02 * brow);
    }
    part.mouth(0, y - .05, .07 * s, .011 * s, 0, (t) => {
      const k = lerp(sR, sL, clamp(t * .5 + .5)); return (-.045 * k * (1 - t * t) + Math.max(0, -sL) * (t > 0 ? -.03 * t * t : 0)) * s;
    });
  }

  return {
    override: null, group,
    // Redraws only when something changed. Returns ms until the next blink frame is due, 0 = nothing pending.
    update(f, solid = 1) {
      const v = (this.override ? MOODS[this.override.mood] ?? MOODS.happy : mood(f.k)).slice();
      if (this.override) v[0] = this.override.show;
      v[0] *= clamp(solid * 2 - 1) * (1 - clamp((shared.open ?? 0) * 12)) * (1 - clamp((shared.showBody ?? 0) * 2));
      let wait = 0;
      if (v[0] > .01 && root.visible && !f.reduced) {
        const T = 3.7, p = f.now % T, twice = Math.floor(f.now / T) % 3 === 2;      // a double blink now and then
        const lid = (a) => clamp(1 - Math.abs(p - a) / .11);
        const cut = 1 - Math.min(1, Math.max(lid(.2), twice ? lid(.5) : 0) * 1.6);
        v[1] *= cut; v[2] *= cut;
        wait = p < (twice ? .64 : .34) ? 34 : Math.max(34, (T - p + .06) * 1000);
      }
      const s = v.map((e) => e.toFixed(3)).join(); if (s !== sig) { sig = s; draw(v); }
      return wait;
    },
  };
}
