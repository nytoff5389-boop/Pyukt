// word.js - the giant English word: a flat 2D cut-out standing in the 3D scene. It sits at the very back of the
// depth buffer, so every solid thing (brain, figure) really hides it, and it is drawn 1:1 with screen pixels,
// so it is as sharp as page text. One texture for all scenes, redrawn only at a scene change or resize.
import { BEATS, at, clamp, lerp, range, smooth } from '../context.js';

// Beat where the word is loud (default: first beat of the scene). Chosen where the picture means the word and the text leaves room.
const FULL = { symptoms: 'none', cause: 'none', treatment: 'none', sources: 'none' };      // dense pages keep only the quiet tint
const ASIDE = new Set(['sources']);                    // scenes whose loud beat has big page text: word only over the subject's half, no italic line
const TINT = 0.085;                                    // strength of the quiet version behind reading beats
const SPLIT = { HEMIPLEGIA: ['HEMI', 'PLEGIA'] };      // two lines on portrait screens; words with a space split there too
const TILT = [-3, -2.4, -3.5];                         // degrees; steps while things move, like drawing on twos
const FACE = '"Special Gothic Expanded One"', SERIF = 'italic 400 100px "Instrument Serif"';
const LEAD = 1.16;
const jitter = (n) => Math.sin(n * 12.9898 + 4.1) * 0.5 + Math.sin(n * 78.233) * 0.5;

export function createWord(ctx) {
  const { THREE } = ctx, scenes = ctx.content.scenes, css = getComputedStyle(document.documentElement);
  const ink = new THREE.Color(css.getPropertyValue('--ink').trim()), cream = new THREE.Color(css.getPropertyValue('--cream').trim());
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d', { alpha: false });
  let tex = null, shown = -1, limit = 0, view = null, box = null, ready = false;
  const uni = { map: { value: null }, fill: { value: cream }, line: { value: ink }, tint: { value: new THREE.Color() },
    loud: { value: 0 }, quiet: { value: 0 }, a: { value: new THREE.Vector4() }, o: { value: new THREE.Vector2() } };
  // Texture: red = letters, green = outline + shadow, blue = the italic line.
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false,
    vertexShader: `uniform vec4 a; uniform vec2 o; varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = vec4(o + position.x * a.xy + position.y * a.zw, .99999, 1.); }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 fill, line, tint; uniform float loud, quiet; varying vec2 vUv;
      void main(){
        vec3 m = texture2D(map, vUv).rgb;
        float al = max(max(m.r, m.g), m.b) * loud, aq = m.r * quiet * (1. - loud);
        gl_FragColor = vec4((mix(line, fill, m.r) * al + tint * aq) / max(al + aq, .001), al + aq);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name = 'giant-word'; mesh.frustumCulled = false; mesh.renderOrder = -900; mesh.raycast = () => {}; mesh.visible = false;
  ctx.scene.add(mesh);
  const starts = scenes.map((s) => at(s.id)), peaks = scenes.map((s, i) => (FULL[s.id] ? at(FULL[s.id]) : starts[i]));
  Promise.all([document.fonts.load(`100px ${FACE}`, 'HEMIPLEGIA'), document.fonts.load(SERIF, 'half')])
    .catch(() => {}).then(() => { ready = true; shown = -1; ctx.invalidate(); });

  // Room above the reading text of the loud beat (text module publishes shared.textBoxes after layout).
  const roomFor = (i) => {
    const b = ctx.shared.textBoxes?.[BEATS[peaks[i]]?.id];
    return view.portrait || !b?.h ? 0 : Math.round(b.y);
  };

  function draw(i) {
    shown = i; limit = roomFor(i);
    const { w, h, portrait } = view, s = scenes[i], text = (s.word || '').toUpperCase();
    const lines = portrait ? SPLIT[text] || text.split(' ') : [text], rows = 1 + (lines.length - 1) * LEAD;
    const font = (px) => { g.font = `400 ${px}px ${FACE}`; };
    font(100);
    const cap1 = g.measureText('H').actualBoundingBoxAscent / 100;
    const widest = Math.max(0.01, ...lines.map((l) => g.measureText(l).width / 100));
    const small = clamp(w * 0.034, 27, 64);
    // Three layouts. Portrait: across the top. Landscape: across the whole page if the reading text leaves the room,
    // otherwise only over the subject's half, so it never touches the text.
    let left = 0.05, y0 = 0.07 * h, above = true, gap = small * 0.4;
    let px = Math.min(0.9 * w / widest, 0.27 * h / (cap1 * rows));
    if (!portrait) {
      px = Math.min(0.88 * w / widest, 0.33 * h / cap1); left = 0.055; y0 = 0.055 * h; above = false; gap = small;
      if (ASIDE.has(s.id) || limit && y0 + cap1 * px + small * 1.7 + 0.03 * h > limit) {
        left = 0.475; above = true; gap = small * 0.35; y0 = 0.035 * h; px = Math.min(0.5 * w / widest, 0.3 * h / cap1);
      }
    }
    const cap = cap1 * px, line = clamp(cap * 0.045, 3, 9), drop = clamp(cap * 0.07, 4, 16), pad = Math.ceil(line + drop + cap * 0.1);
    const wordH = cap * rows;
    g.font = SERIF.replace('100px', `${small}px`);
    const boxW = Math.ceil(Math.max(widest * px, g.measureText(s.accent || '').width) + pad * 2), boxH = Math.ceil(wordH + gap + small + pad * 2);
    const dpr = Math.min(ctx.renderer.getPixelRatio() * 1.25, 4096 / boxW);
    canvas.width = Math.round(boxW * dpr); canvas.height = Math.round(boxH * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, boxW, boxH);
    g.globalCompositeOperation = 'lighter'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const top = above ? pad + small + gap : pad;      // portrait: the line goes above, the brain covers what is below
    font(px);
    const letters = (paint) => lines.forEach((l, n) => {
      let x = pad;
      [...l].forEach((c, j) => {
        const cw = g.measureText(c).width, q = jitter(j + n * 7 + i * 13);
        g.save(); g.translate(x + cw / 2, top + cap * (0.5 + n * LEAD) + q * cap * 0.025); g.rotate(q * 0.03);
        paint(c, -cw / 2, cap / 2); g.restore(); x += cw;
      });
    });
    g.fillStyle = g.strokeStyle = '#0f0'; g.lineWidth = line * 2;       // channel masks, not colours
    letters((c, x, y) => { for (let d = 0; d <= drop; d += Math.max(1, line / 2)) { g.strokeText(c, x + d, y + d); g.fillText(c, x + d, y + d); } });
    g.fillStyle = '#f00'; letters((c, x, y) => g.fillText(c, x, y));
    g.font = SERIF.replace('100px', `${small}px`); g.fillStyle = '#00f';
    if (!ASIDE.has(s.id)) g.fillText(s.accent || '', pad + small * 0.15, above ? pad + small * 0.7 : top + wordH + gap + small * 0.35);
    tex?.dispose();
    tex = new THREE.CanvasTexture(canvas);
    tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.colorSpace = THREE.NoColorSpace;
    uni.map.value = tex;
    box = { w: boxW, h: boxH, lean: above ? 0.85 : 0.7, x: left * w - pad, y: y0 - pad };
  }

  return {
    mesh,
    resize(v) { view = v; shown = -1; },
    update({ k, t, veil, intro, mouse, reduced }) {
      mesh.visible = false;
      if (!ready || !view) return;
      let i = 0; while (i < starts.length - 1 && k >= starts[i + 1] - 0.5) i++;
      const from = starts[i], to = (starts[i + 1] ?? 1e9) - 1, peak = peaks[i];
      // Loud on one beat, a quiet tint on the reading beats, nothing at a scene change (the texture is swapped there).
      const edge = (i ? smooth(range(k, from - 0.45, from - 0.05)) : 1) * (1 - smooth(range(k, to + 0.05, to + 0.45))) * veil;
      const loud = (1 - smooth(range(Math.abs(k - peak), 0.06, 0.5))) * veil * smooth(range(1 - intro, 0.3, 0.9));
      const quiet = 0 * edge;                         // the quiet version is off: nothing behind the reading pages
      if (loud < 0.004 && quiet < 0.004) return;
      if (shown !== i || limit !== roomFor(i)) draw(i);
      mesh.visible = true;
      if (ctx.scene.background?.isColor) uni.tint.value.copy(ctx.scene.background).lerp(ink, TINT);
      uni.loud.value = loud; uni.quiet.value = quiet;
      // Slides against the camera, tilts, and lands with a small overshoot.
      const W = view.w, H = view.h, step = Math.abs(Math.floor(t * 14)) % TILT.length, still = reduced || Math.abs(t - Math.round(t)) < 0.02;
      const tilt = TILT[still ? 0 : step] * Math.PI / 180 * box.lean;
      const u = loud - 1, grow = reduced ? 1 : lerp(0.9, 1, 1 + 2.4 * u ** 3 + 1.4 * u ** 2);
      const x = box.x + box.w / 2 + (reduced ? 0 : -(clamp(t - peak, -1, 1) * 0.03 + (t - peak) * 0.008) * W - mouse.x * 0.007 * W + intro * 0.12 * W);
      const y = box.y + box.h / 2 - (reduced ? 0 : mouse.y * 0.005 * H), c = Math.cos(tilt) * grow, s = Math.sin(tilt) * grow;
      uni.a.value.set(box.w * c / W, -box.w * s / H, box.h * s / W, box.h * c / H);
      uni.o.value.set(x / W * 2 - 1, 1 - y / H * 2);
    },
  };
}
