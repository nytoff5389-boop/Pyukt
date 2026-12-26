// Small drawn 2D pictures for the beats the 3D does not already explain. Plain SVG, scrubbed by scroll.
import { at, clamp, range, smooth } from '../context.js';
import { C } from '../toon.js';

const NS = 'http://www.w3.org/2000/svg';
const pop = (k) => { k = clamp(k) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };   // small overshoot
const T = (x, y, s = 1, r = 0) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${Math.max(0.001, s).toFixed(4)})`;
// A rope: ink line with a colour line on top. pathLength lets both be drawn with one number.
const rope = (id, d, color, w = 13) => `<g class="rope" data-id="${id}"><path d="${d}" pathLength="1" stroke-width="${w + 9}"/><path d="${d}" pathLength="1" stroke="${color}" stroke-width="${w}"/></g>`;
const setRope = (g, k) => { g.style.opacity = k > 0.002 ? 1 : 0; for (const p of g.children) p.style.strokeDasharray = `${clamp(k)} 2`; };

const mitten = (fill, cuff) => `
  <path d="M8-24C2-50 24-64 36-50C46-38 40-26 34-18Z" fill="${fill}"/>
  <path d="M0-22C22-36 66-38 82-20C96-4 88 24 62 28C40 32 14 28 0 22Z" fill="${fill}"/>
  <path d="M12-20C18-24 26-26 33-25" stroke="${fill}" stroke-width="9"/>
  <path d="M46 16C56 18 66 15 72 8" class="thin"/>
  <rect x="-22" y="-28" width="28" height="56" rx="10" fill="${cuff}"/><path d="M-8-26V26" class="thin"/>`;

const brain = (fill = C.brain) => `
  <path d="M56 58C60 72 60 80 62 90H76C76 78 74 70 78 58Z" fill="${C.inside}"/>
  <path d="M66 62C68 78 92 80 98 66C102 54 86 48 76 52Z" fill="${C.brainShade}"/><path d="M76 70C84 70 90 67 94 62" class="thin"/>
  <path d="M12 50C0 40 6 22 22 20C26 6 46 2 56 10C68 2 86 10 88 24C102 30 104 50 92 58C88 68 76 70 68 64C60 74 44 72 40 64C30 70 14 64 12 50Z" fill="${fill}"/>
  <path d="M26 22C38 20 42 32 32 37M54 12C48 24 62 28 60 38M88 26C78 24 72 32 78 40M14 48C24 40 36 46 34 56M46 50C54 42 68 46 66 58" class="thin"/>`;

// A single drawing in its own px space, centred on (x, y) of the stage; wide / tall = [x, y, scale at 720 px high (wide) or 1.5 x width (tall)].
const solo = (svg, wide, tall, draw) => ({
  svg: () => `<g data-id="solo">${svg()}</g>`,
  place(v) { const [x, y, s] = v.portrait ? tall : wide; return [x * v.w, y * v.h, s * (v.portrait ? Math.min(v.w / 420, v.h / 800) : v.h / 720) * (v.portrait ? 1 : Math.min(1, v.w / v.h / 1.5))]; },
  draw(q, r, d, [x, y, s]) { q.solo.setAttribute('transform', T(x, y, s * pop(range(r, 0, 0.6)), 4 * (1 - r))); draw(q, r, d); },
});
const bug = (c) => `${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0-26V-42" transform="rotate(${a})"/><circle r="5" cy="-45" fill="${c}" transform="rotate(${a})" class="thin"/>`).join('')}<circle r="31" fill="${c}"/><circle cx="-11" cy="-4" r="4" class="dot"/><circle cx="11" cy="-4" r="4" class="dot"/><path d="M-9 13Q0 5 9 13" class="thin"/><path d="M-18-14L-7-10M18-14L7-10" class="thin"/>`;
// sit, stand, walk
const man = (i) => `<circle cx="${[-4, 0, 4][i]}" cy="-38" r="14" fill="${C.cream}"/>` + [
  '<path d="M-6-20L-8 14H20V44" stroke-width="11"/><path d="M-6-6L16 2" stroke-width="8"/><path d="M-28-8V22H12M-28 22V46M8 24V46" class="thin"/>',
  '<path d="M0-20V14M0 14L-9 46M0 14L9 46" stroke-width="11"/><path d="M0-12L-16 10M0-12L16 10" stroke-width="8"/>',
  '<path d="M4-20L-2 12M-2 12L-22 42M-2 12L18 24L20 46" stroke-width="11"/><path d="M3-10L-18 4M3-10L24 2" stroke-width="8"/>'][i];

// Every drawing covers the stage in px. place(v, ctx) picks positions clear of text and of the 3D subject (null = no room);
// draw(q, r, d, L): r 0..1 arrival, d = beats past the rest point, L = what place returned.
const PICS = {
  // ---- one picture per cause and per new symptom / training beat ----
  'symptoms-speech': solo(() => `<g data-id="a"><path d="M-130-62H130C150-62 162-50 162-32V34C162 52 150 64 130 64H-40L-86 100L-80 64H-130C-150 64-162 52-162 34V-32C-162-50-150-62-130-62Z" fill="${C.cream}"/>
    <path d="M-112 4C-92-46-66 44-46 0S-14-34 2 4S38 40 52-4" stroke="${C.lesion}" stroke-width="8"/><path d="M78 4h2M104 4h2M130 4h2" stroke-width="13"/></g>`, [0.905, 0.17, 0.72], [0.8, 0.16, 0.62], (q, r, d) => q.a.setAttribute('transform', `rotate(${(Math.sin(d * 14) * 3).toFixed(2)})`)),
  // What the patient sees: one half of the picture is missing.
  'symptoms-vision': solo(() => `<rect x="-168" y="-104" width="336" height="208" rx="30" fill="${C.aqua}"/><path d="M-166 60C-90 20-40 50 0 44S110 10 166 52V74Q166 102 138 102H-138Q-166 102-166 74Z" fill="${C.sensory}" class="thin"/>
    <circle cx="96" cy="-48" r="24" fill="${C.signal}"/><path d="M40 50V14L74-14L108 14V50Z" fill="${C.cream}"/><path d="M30 18L74-20L118 18" stroke-width="9"/>
    <path d="M-138-102H0V102H-138Q-166 102-166 74V-74Q-166-102-138-102Z" fill="${C.silent}" data-id="a"/><path d="M-120-40l40-40M-130 30l100-100M-90 70L-20 0" class="thin" data-id="b"/><rect x="-168" y="-104" width="336" height="208" rx="30"/>`,
    [0.885, 0.6, 0.76], [0.78, 0.43, 0.6], (q, r) => { q.a.style.opacity = q.b.style.opacity = range(r, 0.55, 1); }),
  'symptoms-behaviour': solo(() => `<g data-id="a" transform="translate(0 -150)"><circle r="70" fill="${C.signal}"/><path d="M-38-14Q-26-30-14-14M14-14Q26-30 38-14"/><path d="M-36 12H36C34 48-34 48-36 12Z" fill="${C.coral}"/><path d="M-88-40l-14-8M-90 0h-16M88-40l14-8M90 0h16" class="thin"/></g>
    <g data-id="b" transform="translate(0 110)"><circle r="70" fill="${C.aqua}"/><path d="M-40-18Q-26-8-12-18M12-18Q26-8 40-18"/><path d="M-26 40C-22 8 22 8 26 40Z" fill="${C.coral}"/><path d="M-32 0C-44 18-44 32-32 32S-20 18-32 0Z M32 0C20 18 20 32 32 32S44 18 32 0Z" fill="${C.cream}" class="thin"/></g>
    <path d="M-22-48Q-34-22-22 6M-22 6l-10-10M-22 6l8-12M22 6Q34-20 22-48M22-48l-8 12M22-48l10 10" class="thin"/>`, [0.91, 0.46, 0.92], [0.86, 0.33, 0.62], (q, r, d) => { const w = Math.sin(d * 16) * 5; q.a.setAttribute('transform', `translate(0 -150) rotate(${w.toFixed(1)})`); q.b.setAttribute('transform', `translate(0 110) rotate(${(-w).toFixed(1)})`); }),
  'cause-trauma': solo(() => `<path data-id="a" d="M0-128L26-54L96-92L68-22L142 0L72 28L98 98L28 62L4 134L-24 62L-94 96L-66 26L-138 4L-68-22L-96-90L-26-54Z" fill="${C.signal}"/><path d="M0-66L14-26L52-44L36-8L74 4L36 18L50 54L14 36L2 72L-12 36L-50 52L-34 16L-72 4L-34-10L-50-46L-12-26Z" fill="${C.coral}"/>
    <path d="M-10-14l22 12-18 10 20 14" class="thin"/>`, [0.86, 0.23, 0.98], [0.78, 0.19, 0.6], (q, r, d) => q.a.setAttribute('transform', `scale(${(1 + 0.07 * Math.sin(d * 18)).toFixed(3)}) rotate(${(d * 20).toFixed(1)})`)),
  'cause-tumor': solo(() => `<g data-id="a"><path d="M-96 20C-116-20-84-66-44-58C-30-100 36-100 48-60C92-66 114-18 88 14C106 56 62 92 28 74C4 104-48 96-54 64C-86 70-104 44-96 20Z" fill="${C.lilac}"/><path d="M-52-20C-44-40-20-42-10-26M30-28C46-34 62-22 58-4M-30 40C-16 54 8 52 16 36" class="thin"/>
    <circle cx="-24" cy="2" r="6" class="dot"/><circle cx="30" cy="2" r="6" class="dot"/><path d="M-10 22Q3 12 16 22"/><path d="M-38-14L-14-6M44-14L20-6"/></g><g data-id="b" class="thin"><path d="M-128 6H-164M-150-6L-166 6L-150 18M124 6H160M146-6L162 6L146 18M0 108V142M-12 128L0 144L12 128" stroke-width="6"/></g>`,
    [0.715, 0.33, 0.8], [0.52, 0.27, 0.52], (q, r, d) => { q.a.setAttribute('transform', `scale(${(0.62 + 0.38 * r + 0.05 * d).toFixed(3)})`); q.b.style.opacity = range(r, 0.7, 1); }),
  'cause-infection': solo(() => [[-300, -150, 1.5, C.aqua], [270, -190, 1.9, C.sensory], [330, 80, 1.35, C.aqua], [-270, 150, 1.7, C.sensory], [110, 215, 1.2, C.aqua]].map(([x, y, s, c], i) => `<g transform="translate(${x} ${y})"><g data-id="g${i}"><g transform="scale(${s})">${bug(c)}</g></g></g>`).join(''),
    [0.71, 0.45, 0.9], [0.5, 0.31, 0.56], (q, r, d) => { for (let i = 0; i < 5; i++) q['g' + i].setAttribute('transform', `translate(${(Math.sin(d * 9 + i * 2) * 14).toFixed(1)} ${(Math.cos(d * 8 + i) * 12).toFixed(1)}) rotate(${(d * 60 * (i % 2 ? 1 : -1)).toFixed(1)}) scale(${Math.max(0.01, pop(range(r, i * 0.1, i * 0.1 + 0.6))).toFixed(3)})`); }),
  // Two nerve fibres: a whole sheath carries the spark across, a broken one stops it half way.
  'cause-ms': solo(() => {
    const row = (y, bad) => { const sheath = (x) => `<rect x="${x}" y="${y - 32}" width="108" height="64" rx="28" fill="${C.cream}"/><path d="M${x + 22} ${y - 14}H${x + 54}" class="thin"/>`, gone = (x) => `<rect x="${x}" y="${y - 32}" width="108" height="64" rx="28" class="thin" stroke-dasharray="2 13"/>`;
      return `<path d="M-300 ${y}H300" stroke-width="28"/><path d="M-300 ${y}H300" stroke="${C.aqua}" stroke-width="15"/><path d="M-300 ${y}H${bad ? -20 : 300}" stroke="${C.signal}" stroke-width="15"/>${sheath(-262)}${sheath(-128)}${bad ? gone(6) + gone(140) + `<path d="M-8 ${y - 58}l10 14M24 ${y - 64}v18M54 ${y - 56}l-10 12M20 ${y + 60}l4-14M150 ${y + 56}l-6-12" class="thin"/>` : sheath(6) + sheath(140)}
      <path data-id="${bad ? 'b' : 'a'}" d="M6-34L-18 6H0L-8 34L20-8H2Z" fill="${C.signal}"/>`; };
    return `${row(-66, 0)}${row(88, 1)}<text x="-300" y="-120" font-size="30">Myelin</text><text x="-300" y="162" font-size="30">MS</text>`;
  }, [0.715, 0.62, 0.82], [0.5, 0.39, 0.5], (q, r, d) => { const u = clamp(range(r, 0.2, 1)); q.a.setAttribute('transform', `translate(${-300 + 640 * u} -66) scale(1.25)`); q.b.setAttribute('transform', `translate(${-300 + 290 * u} 88) scale(1.25) rotate(${(20 * u).toFixed(1)})`); }),
  'cause-congenital': solo(() => `<g data-id="a"><path d="M-150 150C-170 60-90 34 0 34S170 60 150 150C120 196-120 196-150 150Z" fill="${C.aqua}"/><path d="M-120 96C-60 130 60 130 120 96" class="thin"/>
    <circle cx="-104" cy="-46" r="20" fill="${C.body}"/><circle cx="104" cy="-46" r="20" fill="${C.body}"/><circle cy="-54" r="104" fill="${C.body}"/><path d="M0-158C-20-186 26-200 26-172C26-156 8-154 6-164"/>
    <path d="M-60-38Q-44-24-28-38M28-38Q44-24 60-38"/><path d="M-12 0Q0 9 12 0"/><ellipse cx="-66" cy="-12" rx="15" ry="9" fill="${C.brain}" stroke="none"/><ellipse cx="66" cy="-12" rx="15" ry="9" fill="${C.brain}" stroke="none"/></g>
    <path d="M-128-150C-150-170-170-178-196-182" class="dash"/>`, [0.81, 0.59, 1.0], [0.68, 0.36, 0.6], (q, r, d) => q.a.setAttribute('transform', `rotate(${(Math.sin(d * 7) * 3).toFixed(2)})`)),
  'treatment-walk': solo(() => ['M-26-10V34M26-10V34M-26 10H26M-26-46V10', '', ''].map((_, i) => `<g data-id="g${i}" transform="translate(0 ${i * 172 - 172})"><circle r="72" fill="${[C.lilac, C.aqua, C.signal][i]}"/>${man(i)}</g>`).join('') + `<path d="M0-92V-82M0 80V90" stroke-width="9"/>`,
    [0.93, 0.42, 0.88], [0.88, 0.31, 0.5], (q, r) => { for (let i = 0; i < 3; i++) q['g' + i].setAttribute('transform', `translate(0 ${i * 172 - 172}) scale(${Math.max(0.01, pop(range(r, i * 0.22, i * 0.22 + 0.5))).toFixed(3)})`); }),
  'treatment-home': solo(() => `<g fill="none"><path d="M-262 330V-120M262 330V-120" stroke-width="11"/><path d="M-316-92L0-340L316-92" stroke-width="30"/><path d="M-316-92L0-340L316-92" stroke="${C.coral}" stroke-width="18"/><path d="M150-262V-330H200V-222" fill="${C.cream}"/></g>
    <path d="M-262 120H-196M-196 96V144" stroke-width="13"/><path d="M-262 120H-196" stroke="${C.aqua}" stroke-width="5"/><g data-id="a" transform="translate(176-372)"><path d="M0 22C-34-2-28-28-12-28C-4-28 0-22 0-18C0-22 4-28 12-28C28-28 34-2 0 22Z" fill="${C.brain}"/></g>`,
    [0.7, 0.485, 0.8], [0.5, 0.33, 0.48], (q, r, d) => q.a.setAttribute('transform', `translate(${176 + Math.sin(d * 9) * 8} ${-372 - 34 * clamp(d, 0, 0.5)}) scale(${Math.max(0.01, pop(range(r, 0.6, 1))).toFixed(3)})`)),
  // The same command to two hands: no movement, or a weak one.
  'opening-definition': {
    svg: () => `
      <g data-id="g0">${rope('flat', 'M0 0H190', C.silent)}<g data-id="h0">${mitten(C.dusk, C.silent)}</g><path d="M190 34H300" class="thin" data-id="floor"/></g>
      <g data-id="g1">${rope('weak', `M0 0${Array.from({ length: 48 }, (_, i) => `L${(i + 1) * 4} ${(-Math.sin((i + 1) * 4 / 15) * 14 * Math.sin(Math.PI * (i + 1) / 48) ** 0.6).toFixed(1)}`).join('')}`, C.signal)}<g data-id="h1">${mitten(C.body, C.aqua)}</g><path d="M282-34L298-48M294-6L314-10M288 20L304 30" class="thin" data-id="shake"/></g>`,
    place(v, ctx) {                                            // side by side under the copy
      const b = ctx.shared.textBoxes?.['opening-definition']; if (!b?.h) return null;
      const s = v.portrait ? v.w / 860 : v.h / 1050, y = b.y + b.h + (v.portrait ? 40 : 52) * Math.max(s, .6), room = v.h - (ctx.shared.chrome?.bottom ?? 24) - 20;
      return y + 30 * s > room ? null : [b.x + 8, y, s];
    },
    draw(q, r, d, [x, y, s]) {
      setRope(q.flat, r); setRope(q.weak, r);
      const lift = smooth(range(r, 0.6, 1)) + 0.3 * Math.sin(clamp(d, 0, 0.5) * 16);
      q.g0.setAttribute('transform', T(x, y, s)); q.g1.setAttribute('transform', T(x + 370 * s, y, s));
      q.h0.setAttribute('transform', T(190 * r + 14, 4, 0.92, 3)); q.h1.setAttribute('transform', T(190 * r + 14, -5 * lift, 0.92, -15 * lift));
      q.floor.style.opacity = q.shake.style.opacity = range(r, 0.82, 1);
    },
  },
  // 12-hour face: the wedge fills to 4.5 h = 135 degrees.
  'treatment-medication': {
    svg() {
      const ticks = Array.from({ length: 12 }, (_, i) => `<path d="M0-${i % 3 ? 74 : 70}V-80" transform="rotate(${i * 30})" ${i % 3 ? 'class="thin"' : ''}/>`).join('');
      return `<g data-id="g"><path d="M56 188L42 210M164 188L178 210" stroke-width="13"/>
        <path d="M30 62C20 34 52 14 74 28Z" fill="${C.coral}"/><path d="M190 62C200 34 168 14 146 28Z" fill="${C.coral}"/><path d="M110 28V12M96 11H124" stroke-width="9"/>
        <g transform="translate(110 118)"><circle r="92" fill="${C.coral}"/><circle r="78" fill="${C.cream}" class="thin"/>
        <path data-id="wedge" fill="${C.aqua}" class="thin"/>${ticks}
        <g data-id="hand"><path d="M0 8V-56" stroke-width="8"/><path d="M-10-50L0-68L10-50Z" fill="${C.ink}"/></g><circle r="9" fill="${C.cream}"/></g></g>`;
    },
    place(v, ctx, q) {
      const p = v.portrait, s = p ? Math.min(v.w / 780, v.h / 1500) : v.h / 740;
      return [v.w * (p ? 0.17 : 0.905), v.h * (p ? 0.15 : 0.23), s];
    },
    draw(q, r, d, [x, y, s]) {
      q.g.setAttribute('transform', `${T(x, y, s * pop(range(r, 0, 0.4)), 5 + 10 * (1 - r))} translate(-110 -118)`); r = range(r, 0.2, 1);
      const a = Math.max(0.5, 135 * r), p = (a * Math.PI) / 180, R = 64;       // 12-hour face: 4.5 h = 135 degrees
      q.wedge.setAttribute('d', `M0 0V-${R}A${R} ${R} 0 0 1 ${(R * Math.sin(p)).toFixed(2)} ${(-R * Math.cos(p)).toFixed(2)}Z`);
      q.hand.setAttribute('transform', `rotate(${a.toFixed(2)})`);
    },
  },
  // The bubble comes out of the figure's mouth; the voice returns from left to right.
  'treatment-speech': {
    svg() {
      const bars = Array.from({ length: 21 }, (_, i) => `<rect data-id="b${i}" width="13" rx="6.5" class="bar"/>`).join('');
      return `<g data-id="g"><path d="M40 14H480C500 14 512 28 512 46V118C512 138 500 150 480 150H132L84 186L92 150H40C20 150 8 138 8 118V46C8 28 20 14 40 14Z" fill="${C.cream}"/>${bars}</g>`;
    },
    place(v) {
      const p = v.portrait, s = p ? (v.w * 0.6) / 520 : Math.min((v.w * 0.27) / 520, v.h / 820);
      return [v.w * (p ? 0.35 : 0.97) - (p ? 0 : 520 * s), v.h * (p ? 0.1 : 0.12), s];
    },
    draw(q, r, d, [x, y, s]) {
      q.g.setAttribute('transform', `translate(${x} ${y}) ${T(84 * s, 186 * s, s * pop(range(r, 0, 0.45)))} translate(-84 -186)`); r = range(r, 0.2, 1);
      for (let i = 0; i < 21; i++) {
        const u = i / 20, k = smooth(range(r * 1.35, u * 0.9, u * 0.9 + 0.45));
        const word = Math.abs(Math.sin(u * 9.2 + 0.5)) * (0.72 + 0.28 * Math.sin(i * 2.3));
        const better = smooth(range(u + clamp(d, 0, 0.5) * 0.8, 0.12, 0.72));      // the voice comes back from left to right
        const h = 13 + k * (better * 94 * word + (1 - better) * 7 * (i % 3));
        const b = q['b' + i]; b.setAttribute('x', 38 + i * 21.8); b.setAttribute('y', (82 - h / 2).toFixed(1)); b.setAttribute('height', h.toFixed(1));
        b.style.fill = `color-mix(in srgb, ${C.coral} ${Math.round(better * k * 100)}%, ${C.silent})`;
      }
    },
  },
  // A day that keeps coming round: routine, food, a safe home, family circle the figure.
  'treatment-ongoing': {
    svg() {
      const art = [
        // brushing, food, dressing, every day of the week
        `<g transform="rotate(-38)"><rect x="-46" y="-7" width="66" height="14" rx="7" fill="${C.aqua}"/><path d="M18-7H48V7H18Z" fill="${C.aqua}"/><path d="M20-7V-22H46V-7M29-20V-9M37-20V-9" fill="${C.cream}" class="thin"/></g><circle cx="33" cy="-42" r="6" fill="${C.cream}" class="thin"/><circle cx="46" cy="-30" r="4" fill="${C.cream}" class="thin"/>`,
        `<path d="M-36-4C-36-26-16-34 0-32C18-36 36-24 36-4Z" fill="${C.cream}"/><path d="M-44-6H44C44 20 26 34 0 34S-44 20-44-6Z" fill="${C.apricot}"/><path d="M-16 36H16" stroke-width="8"/><path d="M-12-18l5 3M4-22l6 1M18-14l4-3" class="thin"/><path d="M-14-46C-20-52-8-56-14-63M10-46C4-52 16-56 10-63" class="thin"/>`,
        `<path d="M-32-6V36H32V-6" fill="${C.cream}"/><path d="M-46-2L0-42L46-2Z" fill="${C.coral}"/><path d="M-10 36V10C-10 2 10 2 10 10V36Z" fill="${C.lilac}"/><path d="M36 38V20H56V38" class="thin"/>`,
        `<path d="M0 36C-52 6-42-34-18-34C-6-34 0-24 0-18C0-24 6-34 18-34C42-34 52 6 0 36Z" fill="${C.brain}"/><path d="M-26-14C-26-20-22-23-18-23" class="thin"/>`,
      ];
      return `<ellipse class="dash" data-id="ring"/>` + art.map((a, i) => `<g data-id="o${i}">${a}</g>`).join('') + [0, 1].map((i) => `<path data-id="a${i}" d="M-11-11L4 0L-11 11"/>`).join('');
    },
    place(v, ctx, q) {
      const p = v.portrait, L = { x: v.w * (p ? 0.5 : 0.76), y: v.h * (p ? 0.32 : 0.47), rx: p ? v.w * 0.39 : Math.min(v.w * 0.19, v.h * 0.36), ry: v.h * (p ? 0.19 : 0.335), s: p ? Math.min(v.w / 560, v.h / 1150) : v.h / 640 };
      for (const [k, n] of [['cx', L.x], ['cy', L.y], ['rx', L.rx], ['ry', L.ry]]) q.ring.setAttribute(k, n); return L;
    },
    draw(q, r, d, L) {
      const turn = -1.2 * (1 - r) + clamp(d, 0, 0.5) * 0.9;
      const on = (a) => [L.x + L.rx * Math.cos(a), L.y + L.ry * Math.sin(a)];
      for (let i = 0; i < 4; i++) q['o' + i].setAttribute('transform', T(...on(Math.PI * (1.24 + i * 0.5) + turn), L.s * pop(range(r, i * 0.1, i * 0.1 + 0.5))));
      for (let i = 0; i < 2; i++) { const a = Math.PI * i + turn; q['a' + i].setAttribute('transform', T(...on(a), r * L.s * 0.8, (Math.atan2(L.ry * Math.cos(a), -L.rx * Math.sin(a)) * 180) / Math.PI)); }
      q.ring.style.opacity = r * 0.6;
    },
  },
};

export function create(ctx) {
  const layer = ctx.layer('info'); layer.setAttribute('aria-hidden', 'true');
  const pics = Object.entries(PICS).filter(([id]) => id !== 'treatment-medication' && ctx.beats.some((b) => b.id === id)).map(([id, p]) => {
    const el = document.createElementNS(NS, 'svg'); el.setAttribute('class', 'pic'); el.innerHTML = p.svg(); layer.append(el);
    const q = {}; el.querySelectorAll('[data-id]').forEach((n) => { q[n.dataset.id] = n; });
    return { i: at(id), p, el, q, on: null, L: null };
  });
  const view = () => ({ w: layer.clientWidth, h: Math.min(layer.clientHeight, ctx.view.h), portrait: ctx.view.portrait });
  return {
    resize() { pics.forEach((o) => { o.on = null; }); },
    update(f) {
      for (const o of pics) {
        const d = f.reduced ? Math.round(f.k) - o.i : f.t - o.i, on = Math.abs(d) < 0.5;
        if (on !== o.on) {
          o.on = on; o.el.style.display = on ? '' : 'none';
          if (on) { o.L = o.p.place(view(), ctx, o.q); if (!o.L) o.el.style.display = 'none'; }
        }
        if (!on || !o.L) continue;
        o.el.style.opacity = Math.min(range(d, -0.5, -0.4), 1 - range(d, 0.32, 0.46));
        o.p.draw(o.q, smooth(range(d, -0.46, -0.04)), d, o.L);
      }
      return false;
    },
  };
}
