// Stickers: small pictures that fill the empty corners of each beat. Art in img/decor/ (credits.json lists the sources).
// Positions are the centre of the piece as a fraction of the stage. wide: [name, x, y, size/height, tilt, depth],
// tall: [name, x, y, size/width, tilt, depth]. depth 0 = pinned to the paper, 1 = close to the viewer (moves more).
import { BEATS, clamp, range } from '../context.js';

const FLOAT = /^(cloud|moon|balloon|kite|bubbles|butterfly|zzz|cell|cell2|spark|spark-pink|sparkles|thought|note|hearts)$/;
const WIDE = {
  'symptoms-walking': [['crutch', 0.065, 0.17, 0.26, -10, 0.5], ['squiggle', 0.3, 0.14, 0.15, 6, 0.2], ['shoe', 0.49, 0.78, 0.22, -8, 0.7], ['spark', 0.45, 0.3, 0.09, 8, 0.2]],
  'symptoms-speech': [['tangle', 0.07, 0.15, 0.25, -6, 0.5], ['mic', 0.3, 0.15, 0.17, 8, 0.3], ['glass', 0.485, 0.74, 0.2, -8, 0.6], ['bubbles', 0.46, 0.3, 0.13, 0, 0.8], ['rice', 0.95, 0.72, 0.22, 6, 0.8]],
  'symptoms-vision': [['eye', 0.07, 0.16, 0.25, -6, 0.5], ['glasses', 0.31, 0.15, 0.2, 8, 0.3], ['spark-pink', 0.45, 0.34, 0.1, 0, 0.2], ['star', 0.06, 0.82, 0.19, 10, 0.7]],
  'symptoms-emotion': [['battery', 0.07, 0.15, 0.24, -8, 0.4], ['cloud', 0.31, 0.13, 0.2, 5, 0.2], ['drop', 0.47, 0.68, 0.14, 8, 0.6], ['zzz', 0.45, 0.24, 0.13, 0, 0.9]],
  'cause-cns': [['neuron', 0.06, 0.13, 0.25, -8, 0.6], ['spark', 0.31, 0.14, 0.1, 8, 0.2], ['neuron2', 0.96, 0.74, 0.25, 10, 0.9], ['star', 0.5, 0.72, 0.17, -10, 0.5]],
  'cause-stroke-scan': [['lens', 0.06, 0.15, 0.25, -8, 0.5], ['cell', 0.3, 0.13, 0.17, 10, 0.3]],
  'cause-trauma': [['helmet', 0.07, 0.15, 0.26, -10, 0.5], ['bolt', 0.29, 0.13, 0.17, 12, 0.2], ['bandage', 0.47, 0.72, 0.2, -10, 0.8], ['spill', 0.95, 0.8, 0.2, 0, 0.6]],
  'cause-tumor': [['lens', 0.06, 0.14, 0.24, -8, 0.5], ['spark-pink', 0.32, 0.15, 0.1, 8, 0.2], ['steth', 0.475, 0.75, 0.22, 8, 0.7], ['neuron-nap', 0.95, 0.78, 0.2, 10, 0.9]],
  'cause-infection': [['drop', 0.05, 0.14, 0.2, -10, 0.5], ['spark', 0.3, 0.13, 0.1, 8, 0.2]],
  'cause-ms': [['bolt', 0.06, 0.13, 0.21, -10, 0.5], ['spark', 0.33, 0.12, 0.1, 8, 0.2], ['battery', 0.93, 0.25, 0.2, 8, 0.8]],
  'cause-congenital': [['balloon', 0.06, 0.17, 0.25, -6, 0.8], ['egg', 0.3, 0.13, 0.17, 6, 0.3], ['heart', 0.95, 0.2, 0.17, 10, 0.7]],
  'cause-corticospinal': [['neuron', 0.05, 0.11, 0.25, -8, 0.7], ['spark', 0.3, 0.13, 0.11, 8, 0.2], ['sign-l', 0.485, 0.78, 0.2, -4, 0.4], ['sign-r', 0.925, 0.78, 0.2, 4, 0.4]],
  'cause-brainstem': [['star', 0.06, 0.13, 0.22, -12, 0.5], ['spark', 0.33, 0.14, 0.1, 8, 0.2], ['neuron2', 0.94, 0.3, 0.24, 10, 0.9], ['neuron', 0.49, 0.75, 0.21, -8, 0.7]],
  'treatment-walk': [['shoe', 0.07, 0.16, 0.26, -8, 0.5], ['spring', 0.3, 0.14, 0.17, 0, 0.2], ['star', 0.49, 0.75, 0.18, 12, 0.7]],
  'treatment-home': [['daisy', 0.06, 0.15, 0.24, -8, 0.5], ['hearts', 0.31, 0.15, 0.16, 6, 0.3], ['family', 0.945, 0.72, 0.27, 4, 0.7]],
  'opening-title': [['star', 0.004, 0.44, 0.19, -14, 0.5], ['spark', 0.4, 0.345, 0.075, 8, 0.2], ['neuron', 0.432, 0.835, 0.15, -6, 0.7], ['heart', 0.004, 0.76, 0.13, 12, 0.8]],
  'opening-definition': [['cloud', 0.055, 0.085, 0.26, -4, 0.3], ['star', 0.38, 0.115, 0.17, 12, 0.8], ['sparkles', 0.23, 0.12, 0.1, 0, 0.1], ['neuron2', 0.978, 0.8, 0.2, 8, 0.9], ['neuron', 0.585, 0.83, 0.15, -14, 0.5], ['spark-pink', 0.99, 0.3, 0.1, 10, 0.2]],
  'symptoms-opposite': [['cloud', 0.055, 0.12, 0.25, -5, 0.3], ['neuron', 0.5, 0.7, 0.19, -8, 0.6], ['spark', 0.475, 0.23, 0.1, 6, 0.2], ['moon', 0.945, 0.36, 0.29, 8, 0.8], ['zzz', 0.885, 0.57, 0.13, 0, 1], ['neuron-nap', 0.95, 0.76, 0.17, 12, 0.4]],
  'symptoms-movement': [['snail', 0.07, 0.13, 0.25, -4, 0.3], ['squiggle', 0.29, 0.13, 0.14, -8, 0.1], ['feet', 0.49, 0.73, 0.2, 28, 0.4], ['bandage', 0.5, 0.47, 0.13, 10, 0.7], ['spill', 0.935, 0.71, 0.28, 0, 0.9], ['crutch', 0.965, 0.43, 0.22, 14, 0.5]],
  'symptoms-face': [['cloud', 0.03, 0.08, 0.22, -6, 0.3], ['bubbles', 0.21, 0.09, 0.12, 0, 0.6], ['tangle', 0.425, 0.105, 0.2, 6, 0.8], ['glass', 0.452, 0.8, 0.19, -8, 0.6], ['note', 0.982, 0.77, 0.14, 12, 1]],
  'symptoms-senses': [['glasses', 0.075, 0.13, 0.24, -8, 0.4], ['butterfly', 0.36, 0.14, 0.18, 14, 0.9], ['spark-pink', 0.47, 0.34, 0.09, 0, 0.2], ['bubbles', 0.475, 0.63, 0.14, 0, 0.6], ['eye', 0.93, 0.29, 0.23, 8, 0.7], ['cup', 0.965, 0.79, 0.21, -6, 0.5]],
  'symptoms-behaviour': [['elephant', 0.07, 0.13, 0.25, -4, 0.4], ['cloud', 0.31, 0.1, 0.17, 5, 0.2], ['puzzle', 0.49, 0.32, 0.18, -12, 0.7], ['yarn', 0.49, 0.7, 0.18, 8, 0.5], ['thought', 0.93, 0.33, 0.26, 4, 0.8], ['battery', 0.94, 0.69, 0.22, -8, 0.4]],
  'symptoms-children': [['egg', 0.07, 0.15, 0.23, -6, 0.4], ['cloud', 0.3, 0.13, 0.18, 4, 0.2], ['balloon', 0.5, 0.25, 0.23, 8, 1], ['blocks', 0.515, 0.7, 0.28, -4, 0.6], ['kite', 0.925, 0.24, 0.24, 6, 0.9], ['teddy', 0.93, 0.62, 0.34, 6, 0.7], ['ball', 0.875, 0.825, 0.1, 12, 0.3]],
  'cause-stroke-types': [['cell', 0.045, 0.1, 0.25, -12, 0.8], ['cell2', 0.18, 0.17, 0.13, 20, 0.3], ['clot', 0.36, 0.13, 0.22, 6, 0.9], ['drop', 0.265, 0.09, 0.11, -14, 0.5], ['bolt', 0.485, 0.11, 0.15, 10, 0.2]],
  'cause-motor-cortex': [['star', 0.01, 0.06, 0.2, -12, 0.3], ['neuron', 0.455, 0.2, 0.2, -10, 0.7], ['spark', 0.44, 0.48, 0.09, 8, 0.2], ['neuron2', 0.95, 0.77, 0.24, 10, 0.9], ['spark-pink', 0.98, 0.36, 0.09, 0, 0.4]],
  'cause-internal-capsule': [['neuron', 0.05, 0.11, 0.25, -8, 0.7], ['spark', 0.3, 0.13, 0.11, 8, 0.2], ['star', 0.43, 0.2, 0.13, 12, 0.5], ['sign-l', 0.485, 0.78, 0.2, -4, 0.4], ['sign-r', 0.925, 0.78, 0.2, 4, 0.4], ['neuron2', 0.985, 0.46, 0.17, 12, 0.9]],
  'cause-basal-ganglia': [['neuron', 0.4, 0.12, 0.2, -8, 0.7], ['spark', 0.24, 0.075, 0.09, 8, 0.2], ['sign-l', 0.435, 0.76, 0.2, -4, 0.4], ['sign-r', 0.945, 0.77, 0.2, 4, 0.4], ['star', 0.004, 0.55, 0.13, -14, 0.6]],
  'cause-decussation': [['star', 0.06, 0.12, 0.23, -12, 0.5], ['spark', 0.33, 0.14, 0.1, 8, 0.2], ['neuron', 0.47, 0.27, 0.22, -8, 0.8], ['sign-l', 0.5, 0.75, 0.25, -4, 0.4], ['sign-r', 0.9, 0.79, 0.21, 4, 0.4]],
  'cause-spinal': [['star', 0.07, 0.14, 0.24, -12, 0.5], ['spark', 0.34, 0.17, 0.1, 8, 0.2], ['neuron', 0.52, 0.27, 0.22, -8, 0.8], ['sign-l', 0.535, 0.78, 0.22, -4, 0.4], ['sign-r', 0.88, 0.76, 0.26, 4, 0.4], ['neuron2', 0.92, 0.32, 0.29, 10, 0.9]],
  'treatment-medication': [['pill', 0.475, 0.2, 0.21, 0, 0.9], ['spark', 0.425, 0.4, 0.08, 6, 0.2], ['capsule', 0.47, 0.6, 0.23, -14, 0.6], ['tablet', 0.982, 0.64, 0.17, 10, 0.8]],
  'treatment-surgery': [['steth', 0.07, 0.16, 0.29, -10, 0.5], ['bandage', 0.29, 0.16, 0.2, 6, 0.8], ['hearts', 0.44, 0.23, 0.15, 6, 0.3], ['hospital', 0.075, 0.8, 0.23, -3, 0.4], ['tulip', 0.965, 0.77, 0.25, 10, 0.9], ['sparkles', 0.31, 0.83, 0.12, 0, 0.2]],
  'treatment-physio': [['apple', 0.065, 0.16, 0.23, -10, 0.5], ['spring', 0.28, 0.17, 0.17, 0, 0.2], ['sparkles', 0.5, 0.42, 0.14, 0, 0.3], ['shoe', 0.5, 0.75, 0.25, -8, 0.7], ['ball', 0.93, 0.42, 0.17, 12, 0.6], ['dumbbell', 0.93, 0.7, 0.28, 6, 0.9], ['glass', 0.09, 0.81, 0.18, 6, 0.4]],
  'treatment-cimt': [['blocks', 0.06, 0.1, 0.22, -6, 0.4], ['spark', 0.28, 0.12, 0.1, 8, 0.2], ['star', 0.46, 0.2, 0.18, 12, 0.8], ['mitten', 0.93, 0.37, 0.29, 10, 0.7], ['heart', 0.935, 0.73, 0.18, -8, 0.9]],
  'treatment-speech': [['letter', 0.06, 0.15, 0.24, -10, 0.5], ['mic', 0.24, 0.15, 0.2, 6, 0.3], ['note', 0.42, 0.18, 0.17, 10, 1], ['rice', 0.435, 0.79, 0.22, -6, 0.6], ['hearts', 0.09, 0.83, 0.14, -4, 0.2]],
  'treatment-ongoing': [['apple', 0.07, 0.16, 0.25, -8, 0.4], ['star', 0.29, 0.2, 0.13, 12, 0.7], ['sunflower', 0.045, 0.8, 0.24, -6, 0.6]],
  'sources-list': [['lens', 0.012, 0.56, 0.17, -8, 0.6], ['bookmark', 0.982, 0.3, 0.17, 10, 0.4], ['books', 0.984, 0.68, 0.2, -8, 0.7]],
  'sources-closing': [['ambulance', 0.5, 0.735, 0.17, -4, 0.7], ['hearts', 0.405, 0.755, 0.12, 8, 0.3], ['daisy', 0.004, 0.62, 0.17, -10, 0.5]],
};
const TALL = {
  'symptoms-walking': [['crutch', 0.1, 0.1, 0.22, -10, 0.5], ['squiggle', 0.89, 0.93, 0.22, 6, 0.2]],
  'symptoms-speech': [['tangle', 0.1, 0.1, 0.22, -6, 0.5], ['mic', 0.89, 0.93, 0.22, 8, 0.3]],
  'symptoms-vision': [['eye', 0.1, 0.1, 0.22, -6, 0.5], ['glasses', 0.89, 0.93, 0.22, 8, 0.3]],
  'symptoms-emotion': [['battery', 0.1, 0.1, 0.22, -8, 0.4], ['cloud', 0.89, 0.93, 0.22, 5, 0.2]],
  'cause-cns': [['neuron', 0.1, 0.1, 0.22, -8, 0.6], ['spark', 0.89, 0.93, 0.22, 8, 0.2]],
  'cause-stroke-scan': [['lens', 0.1, 0.1, 0.22, -8, 0.5], ['cell', 0.89, 0.93, 0.22, 10, 0.3]],
  'cause-trauma': [['helmet', 0.1, 0.1, 0.22, -10, 0.5], ['bolt', 0.89, 0.93, 0.22, 12, 0.2]],
  'cause-tumor': [['lens', 0.1, 0.1, 0.22, -8, 0.5], ['spark-pink', 0.89, 0.93, 0.22, 8, 0.2]],
  'cause-infection': [['drop', 0.1, 0.1, 0.22, -10, 0.5], ['spark', 0.89, 0.93, 0.22, 8, 0.2]],
  'cause-ms': [['bolt', 0.1, 0.1, 0.22, -10, 0.5], ['spark', 0.89, 0.93, 0.22, 8, 0.2]],
  'cause-congenital': [['balloon', 0.1, 0.1, 0.22, -6, 0.8], ['egg', 0.89, 0.93, 0.22, 6, 0.3]],
  'cause-corticospinal': [['neuron', 0.1, 0.1, 0.22, -8, 0.7], ['spark', 0.89, 0.93, 0.22, 8, 0.2]],
  'cause-brainstem': [['star', 0.1, 0.1, 0.22, -12, 0.5], ['spark', 0.89, 0.93, 0.22, 8, 0.2]],
  'treatment-walk': [['shoe', 0.1, 0.1, 0.22, -8, 0.5], ['spring', 0.89, 0.93, 0.22, 0, 0.2]],
  'treatment-home': [['daisy', 0.1, 0.1, 0.22, -8, 0.5], ['hearts', 0.89, 0.93, 0.22, 6, 0.3]],
  'opening-title': [['sparkles', 0.89, 0.755, 0.19, 0, 0.3], ['neuron', 0.15, 0.935, 0.25, -8, 0.6]],
  'opening-definition': [['cloud', 0.09, 0.09, 0.26, -5, 0.4], ['star', 0.92, 0.55, 0.18, 12, 0.8], ['neuron2', 0.85, 0.945, 0.27, 8, 0.5]],
  'symptoms-opposite': [['cloud', 0.09, 0.1, 0.22, -5, 0.3], ['moon', 0.9, 0.27, 0.27, 8, 0.8], ['zzz', 0.85, 0.4, 0.14, 0, 1], ['neuron', 0.1, 0.42, 0.22, -8, 0.5]],
  'symptoms-movement': [['feet', 0.13, 0.4, 0.19, 24, 0.3], ['spill', 0.88, 0.44, 0.25, 0, 0.8], ['snail', 0.84, 0.93, 0.28, -4, 0.4]],
  'symptoms-face': [['tangle', 0.12, 0.075, 0.22, -6, 0.6], ['glass', 0.9, 0.93, 0.2, 8, 0.5]],
  'symptoms-senses': [['glasses', 0.1, 0.1, 0.23, -8, 0.4], ['eye', 0.9, 0.2, 0.22, 8, 0.7], ['butterfly', 0.85, 0.94, 0.24, 12, 0.8]],
  'symptoms-behaviour': [['cloud', 0.08, 0.09, 0.22, -5, 0.3], ['thought', 0.9, 0.28, 0.24, 4, 0.8], ['puzzle', 0.1, 0.41, 0.2, -12, 0.6], ['battery', 0.85, 0.955, 0.22, -6, 0.4]],
  'symptoms-children': [['balloon', 0.13, 0.2, 0.24, -6, 1], ['teddy', 0.86, 0.42, 0.31, 6, 0.6], ['blocks', 0.14, 0.45, 0.27, -4, 0.4], ['egg', 0.83, 0.92, 0.28, 6, 0.5]],
  'cause-stroke-types': [['cell', 0.1, 0.075, 0.2, -10, 0.6], ['clot', 0.915, 0.645, 0.19, 6, 0.8]],
  'cause-motor-cortex': [['neuron', 0.1, 0.085, 0.24, -8, 0.6], ['neuron2', 0.86, 0.94, 0.26, 10, 0.7]],
  'cause-internal-capsule': [['sign-l', 0.12, 0.475, 0.22, -4, 0.3], ['sign-r', 0.88, 0.475, 0.22, 4, 0.3], ['neuron', 0.89, 0.79, 0.2, 8, 0.7]],
  'cause-basal-ganglia': [['neuron', 0.12, 0.075, 0.23, -8, 0.6], ['star', 0.89, 0.71, 0.18, 12, 0.7]],
  'cause-decussation': [['neuron', 0.13, 0.41, 0.22, -8, 0.6], ['star', 0.9, 0.68, 0.17, 12, 0.7]],
  'cause-spinal': [['neuron', 0.15, 0.23, 0.27, -8, 0.8], ['star', 0.87, 0.21, 0.22, 12, 0.5], ['sign-l', 0.16, 0.475, 0.23, -4, 0.3], ['sign-r', 0.86, 0.475, 0.23, 4, 0.3], ['neuron2', 0.83, 0.92, 0.28, 10, 0.6]],
  'treatment-medication': [['capsule', 0.075, 0.42, 0.2, -12, 0.6], ['pill', 0.915, 0.6, 0.19, 0, 0.8]],
  'treatment-surgery': [['steth', 0.1, 0.12, 0.24, -10, 0.5], ['tulip', 0.93, 0.48, 0.22, 10, 0.8], ['hospital', 0.16, 0.925, 0.25, -4, 0.4], ['bandage', 0.86, 0.93, 0.22, 0, 0.6]],
  'treatment-physio': [['shoe', 0.13, 0.44, 0.24, -8, 0.5], ['dumbbell', 0.87, 0.42, 0.26, 6, 0.8], ['apple', 0.16, 0.93, 0.22, -8, 0.4], ['ball', 0.86, 0.91, 0.2, 10, 0.6]],
  'treatment-cimt': [['star', 0.11, 0.21, 0.21, -12, 0.6], ['mitten', 0.9, 0.23, 0.25, 10, 0.8], ['heart', 0.87, 0.93, 0.2, -6, 0.5]],
  'treatment-speech': [['letter', 0.12, 0.08, 0.22, -8, 0.4], ['rice', 0.86, 0.93, 0.23, 6, 0.6]],
  'treatment-ongoing': [['sunflower', 0.14, 0.92, 0.25, -6, 0.5], ['family', 0.84, 0.92, 0.28, 4, 0.4]],
  'sources-closing': [['ambulance', 0.83, 0.85, 0.26, -4, 0.5]],
};
const spring = (k) => { k = clamp(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };   // ends with a small overshoot
const NUDGE = [[0, 0], [0, -0.05], [0, 0.05], [0.04, 0], [-0.04, 0], [0, -0.1], [0, 0.1], [0.07, 0], [-0.07, 0]];

export function create(ctx) {
  const layer = document.createElement('div'); layer.className = 'layer layer-decor'; layer.setAttribute('aria-hidden', 'true');
  ctx.canvas.after(layer);                                    // above the picture, below every text, label and button
  let sets = [], view = { w: 1, h: 1 };

  function build(map) {
    layer.replaceChildren();
    sets = BEATS.map((b) => (map[b.id] || []).map(([name, x, y, size, tilt, depth], n) => {
      const el = document.createElement('div'), img = new Image();
      el.className = `dc${FLOAT.test(name) ? ' float' : ''}`; el.style.setProperty('--d', `${-((n * 0.37 + x) % 1) * 2}s`);
      img.alt = ''; img.decoding = 'async'; img.draggable = false; img.src = `img/decor/${name}.svg`; img.onerror = () => el.remove();
      el.append(img); layer.append(el);
      return { el, x, y, size, tilt, depth, n, px: 0, dx: 0, dy: 0, ok: true, shown: false };
    }));
    sets.forEach((s) => { s.ready = false; });
  }
  // Copy can change, so look at where the words really are: step aside a little, or stay out.
  function settle(i) {
    const id = BEATS[i].id, o = ctx.stage.getBoundingClientRect(), boxes = [], root = document.getElementById(`text-${id}`);
    if (root) {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), r = document.createRange();
      while (walk.nextNode()) if (walk.currentNode.data.trim()) { r.selectNodeContents(walk.currentNode); for (const c of r.getClientRects()) if (c.width) boxes.push([c.left - o.left, c.top - o.top + c.height * 0.12, c.right - o.left, c.bottom - o.top - c.height * 0.12]); }
    }
    for (const b of ctx.shared.mediaBoxes?.[id] || []) boxes.push([b.x, b.y, b.x + b.w, b.y + b.h]);
    if (!view.portrait) boxes.push([0, view.h - (ctx.shared.chrome?.bottom ?? 76), view.w, view.h]);
    const short = Math.min(view.h, view.w * 0.6);
    for (const p of sets[i]) {
      p.px = Math.round(p.size * (view.portrait ? Math.min(view.w, view.h * 0.56) : short));
      const s = p.px * 0.42, free = ([a, b]) => {
        const x = (p.x + a) * view.w, y = (p.y + b) * view.h;
        return boxes.every((q) => x + s < q[0] || x - s > q[2] || y + s < q[1] || y - s > q[3]);
      }, go = NUDGE.find(free);
      p.ok = !!go; [p.dx, p.dy] = go || [0, 0];
      p.el.style.width = p.el.style.height = `${p.px}px`;
    }
    sets[i].ready = boxes.length > 1 || !root;
  }
  function draw(i, d, reduced) {
    for (const p of sets[i]) {
      const inn = reduced ? 1 : range(d, -0.46 + p.n * 0.03, -0.2 + p.n * 0.03), out = reduced ? 0 : range(d, 0.3 + p.n * 0.012, 0.42 + p.n * 0.012);
      const k = spring(inn) * (1 - out * out), show = p.ok && k > 0.01;
      if (show !== p.shown) { p.shown = show; p.el.style.visibility = show ? 'visible' : 'hidden'; p.el.style.display = show ? '' : 'none'; }
      if (!show) continue;
      const x = (p.x + p.dx) * view.w - p.px / 2, y = (p.y + p.dy) * view.h - p.px / 2 - d * (0.04 + p.depth * 0.22) * view.h;
      p.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(p.tilt + d * 14 * (p.n % 2 ? 1 : -1)).toFixed(2)}deg) scale(${Math.max(0.01, k).toFixed(3)})`;
    }
  }
  const hide = (i) => { for (const p of sets[i]) if (p.shown) { p.shown = false; p.el.style.visibility = 'hidden'; p.el.style.display = 'none'; } };
  let mode = null, live = new Set();
  return {
    resize(v) {
      const slim = v.portrait; view = v;
      if (mode !== slim) { mode = slim; live.clear(); build(slim ? TALL : WIDE); }
      sets.forEach((s) => { s.ready = false; });
    },
    update(f) {
      const now = new Set();
      for (let i = Math.max(0, f.index - 1); i <= Math.min(BEATS.length - 1, f.index + 1); i++) {
        const d = f.reduced ? Math.round(f.k) - i : f.t - i;
        if (Math.abs(d) >= 0.5) continue;
        if (!sets[i].ready) settle(i);
        now.add(i); draw(i, d, f.reduced);
      }
      for (const i of live) if (!now.has(i)) hide(i);
      live = now;
    },
  };
}
