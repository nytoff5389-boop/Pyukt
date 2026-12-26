// The whole film as one table. Tune here; camera.js does the maths.
//
//   look  world point that lands on the subject centre        [x, y, z]  (+x = patient's LEFT, 1 unit = 10 cm)
//   az    orbit in degrees: 0 front, 90 patient's left side, 180 behind, 270 patient's right side.
//         Keep counting past 360: the camera travels the way the numbers run, so it never flips or doubles back.
//   el    degrees above the horizon
//   fit   [width, height] in world units that must stay fully visible inside the subject zone. Smaller = closer.
//   fov   lens (28 when left out). Changing it keeps the framing and only changes perspective.
//   at    [x, y] screen fractions for `look`, 0,0 = top left (default: centre of ZONE)
//   tall  overrides for portrait screens
// left, top, right, bottom of the subject zone. Below it sit the L/R marker and the scene line.
export const ZONE = { wide: [0.545, 0.05, 0.98, 0.85], tall: [0.04, 0.09, 0.96, 0.525] };

// Brain: about 1.5 wide, 1.3 tall, 1.8 deep. Figure: head top y 1.25, chin -1.15, feet -5.6.
const HERO = { look: [0, -0.04, 0], el: 9, fit: [1.1, 1.25], at: [0.8, 0.585], fov: 30, tall: { fit: [1.6, 0.9], at: [0.54, 0.415] } };

export const POSES = {
  'opening-title':          { ...HERO, az: 25, tall: { fit: [2.05, 1.95], at: [0.56, 0.45] } },
  'opening-members':        { ...HERO, az: 25, fit: [1.95, 1.8], at: [0.79, 0.5], tall: { fit: [2.05, 1.95], at: [0.56, 0.45] } },
  'opening-definition':     { look: [0, -0.1, 0], az: 58, el: 8, fit: [1.85, 1.5] },

  'symptoms-opposite':      { look: [0, -2.2, 0], az: 180, el: 5, fit: [4, 7.3], fov: 26 },
  'symptoms-movement':      { look: [-0.1, -2.3, 0], az: 214, el: 9, fit: [3.6, 6.7] },
  'symptoms-walking':       { look: [0, -2.3, 0], az: 318, el: 7, fit: [3.9, 6.9] },
  'symptoms-face':          { look: [0, 0.0, 0], az: 342, el: 2, fit: [2.7, 2.7], fov: 24 },
  'symptoms-speech':        { look: [0, -0.35, 0], az: 366, el: 3, fit: [3.4, 3.6], fov: 24 },
  'symptoms-senses':        { look: [0, -0.95, 0], az: 352, el: 5, fit: [3.8, 4.7], fov: 26 },
  'symptoms-vision':        { look: [0, 0.0, 0], az: 360, el: 2, fit: [3.3, 3.2], fov: 22, at: [0.655, 0.45], tall: { at: [0.42, 0.31] } },
  'symptoms-behaviour':     { look: [0, -0.75, 0], az: 368, el: 6, fit: [3.9, 4.6], fov: 24, at: [0.715, 0.46], tall: { at: [0.42, 0.31] } },
  'symptoms-emotion':       { look: [0, -0.5, 0], az: 352, el: 4, fit: [3.9, 4.2], fov: 24, at: [0.675, 0.46], tall: { at: [0.42, 0.31] } },
  'symptoms-children':      { look: [0, -1.65, 0], az: 386, el: 8, fit: [4, 6.5], fov: 26 },

  'cause-cns':              { look: [0, -0.72, -0.05], az: 435, el: 5, fit: [2.6, 2.9] },
  'cause-stroke-types':     { look: [0, -0.13, 0], az: 450, el: 5, fit: [2.45, 2.9], at: [0.655, 0.27], tall: { fit: [1.9, 2.25], at: [0.5, 0.22] } },
  'cause-stroke-scan':      { look: [0, -0.16, 0], az: 476, el: 12, fit: [3.6, 3.6], at: [0.9, 0.72], tall: { fit: [4, 4], at: [0.86, 0.5] } },
  'cause-trauma':           { look: [0, -0.16, 0], az: 498, el: 10, fit: [1.9, 1.75] },
  'cause-tumor':            { look: [0, -0.16, 0], az: 470, el: 8, fit: [1.9, 1.75] },
  'cause-infection':        { look: [0, -0.16, 0], az: 446, el: 14, fit: [2.5, 2.3] },
  'cause-ms':               { look: [0, -0.16, 0], az: 420, el: 12, fit: [3.2, 3], at: [0.72, 0.27], tall: { fit: [3.2, 2.4], at: [0.5, 0.2] } },
  'cause-congenital':       { look: [0, -0.16, 0], az: 404, el: 14, fit: [3.6, 3.2], at: [0.6, 0.3], tall: { fit: [3.6, 2.6], at: [0.26, 0.2] } },
  'cause-motor-cortex':     { look: [0, 0.08, 0], az: 390, el: 56, fit: [1.8, 1.85] },
  'cause-corticospinal':    { look: [0, -0.18, 0], az: 540, el: 7, fit: [2.5, 1.85] },
  'cause-internal-capsule': { look: [0, -0.2, 0], az: 540, el: 8, fit: [2.5, 1.95] },
  'cause-basal-ganglia':    { look: [0.08, -0.05, 0.08], az: 536, el: 9, fit: [1.7, 1.46], at: [0.79, 0.45], fov: 22, tall: { look: [0, -0.05, 0.08], fit: [1.5, 1.1], at: [0.5, 0.31] } },
  'cause-brainstem':        { look: [0, -0.5, -0.05], az: 540, el: 5, fit: [1.25, 1.2], fov: 22 },
  'cause-decussation':      { look: [0, -0.82, -0.12], az: 540, el: 3, fit: [0.72, 0.74], fov: 18 },
  'cause-spinal':           { look: [0, -1.35, -0.1], az: 546, el: 8, fit: [1.0, 1.3], fov: 24 },

  'treatment-medication':   { look: [0, -0.13, 0], az: 452, el: 3, fit: [2.1, 2.15], at: [0.75, 0.33], tall: { fit: [1.9, 2.25], at: [0.5, 0.22] } },
  'treatment-surgery':      { look: [0, -0.06, 0], az: 396, el: 16, fit: [1.85, 1.5] },
  'treatment-physio':       { look: [0, -2.2, 0], az: 572, el: 8, fit: [3.8, 7.3] },
  'treatment-walk':         { look: [0, -2.3, 0], az: 678, el: 6, fit: [4.2, 7.6], at: [0.68, 0.45] },
  'treatment-cimt':         { look: [0, -1.0, 0], az: 708, el: 7, fit: [4, 5], fov: 26 },
  'treatment-speech':       { look: [0, 0.0, 0], az: 746, el: 2, fit: [2.75, 2.7], fov: 24 },
  'treatment-ongoing':      { look: [0, -2.2, 0], az: 730, el: 5, fit: [4, 7.3], fov: 26 },

  'treatment-home':         { look: [0, -1.9, 0], az: 712, el: 5, fit: [4.8, 8.2], fov: 26 },

  'sources-list':           { look: [0, -0.1, 0], az: 778, el: 9, fit: [4.2, 2.6], at: [0.2, 0.62], tall: { fit: [2, 6.2], at: [0.83, -0.16] } },
  'sources-closing':        { ...HERO, az: 745, fit: [1.02, 1.42], at: [0.84, 0.66], tall: { fit: [2, 1.35], at: [0.54, 0.325] } },
};

// How the camera travels INTO a beat (all zero at both ends, largest halfway).
//   dive  >0 skims closer on the way, <0 pulls back (0.7 = half the framing size)
//   lens  extra degrees of field of view: more = more rush    lift  extra elevation    bank  roll into the turn
//   early >1 arrives sooner (1.6 = settled at 0.9 of the move)
//   over  soft overshoot of the framing just before it settles (0.08 = 8%)
export const TRAVEL = {
  'opening-definition':     { lift: 3 },
  'symptoms-opposite':      { dive: 0.35, lens: 24, lift: 12, bank: 8, over: 0.09 },    // out of the head
  'symptoms-movement':      { lens: 6 },
  'symptoms-face':          { lens: 14, lift: 7, bank: -5, over: 0.07 },                // swing round to the front
  'symptoms-senses':        { lens: 5, over: 0.04 },
  'symptoms-children':      { lens: 5, over: 0.04 },
  'symptoms-behaviour':     { lens: 14, lift: 7, bank: -5, over: 0.07 },
  'cause-cns':              { dive: 0.05, lens: 26, lift: 10, bank: 8, early: 1.6 },    // back into the head
  'cause-stroke-types':     { dive: 0.05, lens: 26, lift: 10, bank: 8, early: 1.6 },
  'cause-motor-cortex':     { dive: -0.15 },
  'cause-internal-capsule': { dive: -0.35, lift: 6, bank: 4 },
  'cause-corticospinal':    { dive: -0.35, lift: 6, bank: 4 },
  'cause-basal-ganglia':    { over: 0.05 },
  'cause-spinal':           { lens: 4 },
  'treatment-medication':   { dive: -0.5, lift: 10, bank: -4, early: 1.6 },
  'treatment-physio':       { dive: 0.3, lens: 24, lift: 12, bank: 8, over: 0.09 },     // out again
  'treatment-cimt':         { lens: 10, lift: 6, bank: 5, over: 0.04 },
  'treatment-speech':       { lens: 6, over: 0.05 },
  'treatment-ongoing':      { lens: 6, over: 0.04 },
  'sources-list':           { lens: 20, lift: 10, bank: 6 },                            // home
  'sources-closing':        { lift: 3, over: 0.06 },
};
