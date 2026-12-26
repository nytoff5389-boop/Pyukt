export function detectTier() {
  const q = new URLSearchParams(location.search).get('tier');
  const mobile = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;
  let tier = mobile ? 'mid' : 'high';
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) tier = 'none';
    else {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const name = gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '';
      // Half-float render targets are what the HDR chain needs.
      const hdr = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
      if (!hdr || /swiftshader|llvmpipe|basic render|mali-4|mali-t|adreno \(tm\) [345]/i.test(name)) tier = 'low';
      else if (/intel/i.test(name) && !/arc/i.test(name)) tier = 'mid';
      if (mobile && (navigator.hardwareConcurrency || 4) < 4) tier = 'low';
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch { tier = 'none'; }
  if (['low', 'mid', 'high', 'none'].includes(q)) tier = q;
  const cap = { none: 1, low: 1.25, mid: 1.6, high: 2 }[tier];
  return { tier, mobile, dpr: Math.min(devicePixelRatio || 1, cap) };
}

// Drops resolution when frames run long, e.g. a phone that is heating up.
// If a drop does not help, the limit is not pixels (iOS Low Power Mode holds rAF at 30 fps): undo it and stop.
export function createGovernor({ max, min = max * .55, apply, slow = 20, window: win = 45 }) {
  let scale = max, n = 0, sum = 0, before = 0, off = false;
  return {
    get scale() { return scale; },
    get locked() { return off; },
    frame(ms) {                                         // ms between two consecutive animation frames
      if (off || ms > 250) return;                      // ignore tab switches and idle gaps
      sum += ms;
      if (++n < win) return;
      const avg = sum / n; n = sum = 0;
      if (before) {
        const helped = avg < before * .93; before = 0;
        if (!helped) { scale = Math.min(max, scale / .8); off = true; apply(scale); return; }
      }
      if (avg > slow && scale > min + 1e-3) { before = avg; scale = Math.max(min, scale * .8); apply(scale); }
      // never steps back up by itself: that makes the picture hunt. Call reset() on a scene change if wanted.
    },
    reset() { off = false; before = n = sum = 0; scale = max; apply(scale); },
  };
}
