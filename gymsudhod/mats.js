// วัสดุสมจริงแบบคำนวณในเชดเดอร์ (ไม่ใช้ไฟล์รูป): ลายยึดกับพิกัดของชิ้นงานหน่วยเมตร จึงไม่ไหลเวลาขยับ
const NOISE = `
float h3(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float nf(vec3 x){ vec3 w = fwidth(x); return mix(n3(x), .5, smoothstep(.35, 1.1, max(w.x, max(w.y, w.z)))); }
vec3 bmp(vec3 P, vec3 N, vec2 d, float fd){ vec3 a = dFdx(P), b = dFdy(P), r1 = cross(b, N), r2 = cross(N, a); float det = dot(a, r1) * fd; return normalize(abs(det) * N - sign(det) * (d.x * r1 + d.y * r2)); }`;
// q = พิกัด (เมตร), H = ความสูงผิว (เมตร), rg = ความหยาบ, c = สี, vE = ข้อมูลขอบของชิ้นงาน
const KIND = {
  steel: `float br = nf(vec3(q.x * 26., q.y * 1500., q.z * 26.)), sm = nf(q * 11.); rg = .13 + .17 * br + .09 * sm; H = br * 1.2e-5; c *= .9 + .13 * br;`,
  knurl: `float br = nf(vec3(q.x * 26., q.y * 1500., q.z * 26.)), ay = abs(q.y); float kn = vE.w > 0. ? step(ay, vE.w) * smoothstep(vE.z, vE.z + .004, ay) : 1.; kn *= 1. - smoothstep(.0025, .001, abs(ay - .405)); float an = atan(q.z, q.x) * 26., yy = q.y * 1850., wd = max(fwidth(yy), .01), kd = max(abs(sin((an + yy) * .5)), abs(sin((an - yy) * .5))); kd = mix(kd, .8, smoothstep(.8, 2.6, wd)); rg = mix(.14 + .16 * br, .42 + .1 * kd, kn); H = kn * (1. - kd) * 2.6e-4 * (1. - smoothstep(.8, 2.6, wd)); c *= mix(1., .5 + .3 * kd, kn);`,
  frame: `float op = nf(q * 520.), lo = nf(q * 7.); rg = .4 + .16 * op + .1 * lo; H = op * 7e-5; c *= .92 + .16 * lo; if (vE.w < 0.) { float e = vE.y - abs(q.y); float cp = 1. - smoothstep(.0085, .0095, e); H -= (1. - smoothstep(0., .0012, abs(e - .0095))) * 5e-4; c = mix(c, vec3(.018), cp); rg = mix(rg, .62, cp); }`,
  pad: `float a1 = nf(q * 310.), a2 = nf(q * 640. + 7.), lo = nf(q * 9.); float gr = 1. - abs(a1 * 2. - 1.); gr = gr * .7 + a2 * .3; rg = .43 + .2 * gr + .12 * lo; H = -gr * 1.3e-4 + lo * 9e-4; c *= .82 + .3 * (1. - gr) + .1 * lo;
    if (vE.x > 0.) { vec2 b = vE.xy - vE.z, p = abs(q.xz), k = p - b; float d = vE.z - (length(max(k, 0.)) + min(max(k.x, k.y), 0.)); float s = d - .013, al = k.x > k.y ? q.z : q.x, dash = smoothstep(.12, .2, abs(fract(al * 170.) - .5)); float top = step(.5, abs(vNo.y)), fd = 1. - smoothstep(.0008, .004, fwidth(d)); H -= top * exp(-s * s / 4e-6) * 1.1e-3 * max(fd, .4); float th = top * (1. - smoothstep(.0007, .0013, abs(s))) * dash; c = mix(c, vec3(.34, .33, .31), th * mix(.35, .9, fd)); }
    else if (vE.w < -1.5) {}`,
  plate: `float a1 = nf(q * 230.), a2 = nf(q * 620. + 3.), lo = nf(q * 16.); rg = .56 + .22 * a1 + .1 * lo; H = a1 * 2.1e-4 + a2 * 9e-5; c *= .78 + .3 * lo + .16 * a1;`,
  rope: `float an = atan(q.z, q.x), y = q.y * 260.; float s1 = sin(an * 2. + y), s2 = sin(an * 2. - y), w = max(abs(s1), abs(s2)); float fb = nf(vec3(q.x * 900., q.y * 260., q.z * 900.)); float k = 1. - smoothstep(.8, 2.4, fwidth(y)); H = (sqrt(w) * 1.5e-3) * k + fb * 2e-4; rg = .86 + .1 * fb; c *= (.45 + .6 * mix(.75, w, k)) * (.8 + .4 * fb);`,
  wood: `float g = nf(vec3(q.x * 7., q.y * 90., q.z * 7.) + n3(q * 6.) * 3.), fi = nf(vec3(q.x * 40., q.y * 700., q.z * 700.)); rg = .5 + .2 * fi; H = fi * 6e-5; c *= .7 + .45 * g + .1 * fi;`,
  bone: `float a1 = nf(q * 330.), lo = nf(q * 24.); rg = .5 + .14 * a1; H = a1 * 9e-5 + lo * 4e-4; c *= mix(vec3(.80, .70, .54), vec3(1.05, 1.03, .98), smoothstep(.2, .75, lo)) * (.92 + .12 * a1);`,
};
export const createMats = T => {
  const wrap = (m, kind, extra) => { m.onBeforeCompile = sh => { extra?.(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aE; varying vec3 vQ; varying vec3 vNo; varying vec4 vE;' ).replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 sc = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vQ = position * ${m.userData.unit ? m.userData.unit.toFixed(4) : 'sc'}; vNo = normal; vE = aE; ${kind === 'frame' ? 'if (aE.w < 0.) vE.y = .5 * sc.y;' : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ; varying vec3 vNo; varying vec4 vE;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat H = 0., rg = roughness; { vec3 q = vQ, c = diffuseColor.rgb; ${KIND[kind] || m.userData.glsl} diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(rg, .06, 1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = bmp(-vViewPosition, normal, vec2(dFdx(H), dFdy(H)), faceDirection);'); };
    m.customProgramCacheKey = () => 'gym-' + kind; return m; };
  return { NOISE, wrap, std: (kind, o) => { const { env = 1, ...p } = o, m = new T.MeshStandardMaterial(p); m.envMapIntensity = env; return wrap(m, kind); } };
};
