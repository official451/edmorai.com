/* EDMOR Capabilities Strands | original source: user-supplied React Bits Strands.
   Converted to native WebGL2 for the existing HTML/CSS/Vanilla JS site.
   Corporate blue palette only; orb disabled; preserves 5-service focus state. */
(() => {
  'use strict';
  const visual = document.querySelector('.capability-art');
  const canvas = document.getElementById('capability-strands-canvas');
  if (!visual || !canvas) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let gl;
  try { gl = canvas.getContext('webgl2', { alpha:true, premultipliedAlpha:true, antialias:false, powerPreference:'low-power' }); }
  catch (_) { gl = null; }
  if (!gl) { visual.classList.add('is-webgl-unavailable'); return; }

const VERT = '#version 300 es\nin vec2 position;\nvoid main() {\n  gl_Position = vec4(position, 0.0, 1.0);\n}\n';
const FRAG = '#version 300 es\nprecision highp float;\n\nuniform vec2 uResolution;\nuniform vec3 uMotion;\nuniform float uLevel;\nuniform vec3 uColors[8];\nuniform int uCount;\nuniform float uAmplitude;\nuniform float uWaviness;\nuniform float uThickness;\nuniform float uGlow;\nuniform float uTaper;\nuniform float uSpread;\nuniform float uHueShift;\nuniform float uIntensity;\nuniform float uSaturation;\nuniform float uScale;\nuniform float uGlass;\nuniform float uRadius;\nuniform float uRefraction;\nuniform float uDispersion;\nuniform float uRim;\nuniform vec2 uLean;\nuniform float uIntro;\nuniform float uPulse;\nuniform float uLight;\nuniform float uOpacity;\n\nout vec4 fragColor;\n\nconst int NB = 10;\nconst float PI = 3.14159265;\n\nvec3 hueRotate(vec3 c, float a) {\n  const mat3 toYiq = mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312);\n  const mat3 toRgb = mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703);\n  vec3 yiq = toYiq * c;\n  float ca = cos(a);\n  float sa = sin(a);\n  yiq.yz = mat2(ca, sa, -sa, ca) * yiq.yz;\n  return max(toRgb * yiq, 0.0);\n}\n\nvec3 grade(vec3 c) {\n  float g = dot(c, vec3(0.2126, 0.7152, 0.0722));\n  c = clamp(mix(vec3(g), c, 1.5 * uSaturation), 0.0, 1.0);\n  return hueRotate(c, uHueShift * 6.2831853);\n}\n\nvec3 lightInk(vec3 L, float halo, vec3 body) {\n  vec3 Lg = grade(L);\n  float lum = dot(Lg, vec3(0.2126, 0.7152, 0.0722));\n  float cov = 1.0 - exp(-lum * 2.6);\n  vec3 hue = Lg / max(max(Lg.r, max(Lg.g, Lg.b)), 1e-4);\n  float white = pow(clamp(min(hue.r, min(hue.g, hue.b)), 0.0, 1.0), 1.4);\n  vec3 ink = pow(hue, vec3(2.2)) * 0.88;\n  float coreAmt = white * smoothstep(0.05, 2.2, lum) * 0.92;\n  vec3 cream = mix(mix(uColors[3], vec3(1.0), 0.3), vec3(1.0, 0.985, 0.95), smoothstep(1.2, 3.5, lum));\n  vec3 c = mix(body, vec3(0.66, 0.69, 0.76), halo * 0.32);\n  c = mix(c, ink, cov * (1.0 - white));\n  return mix(c, cream, clamp(coreAmt, 0.0, 1.0));\n}\n\nfloat sstep(float a, float b, float x) {\n  float t = clamp((x - a) / (b - a), 0.0, 1.0);\n  return t * t * (3.0 - 2.0 * t);\n}\n\nfloat erfa(float x) {\n  float a = abs(x);\n  float t = 1.0 / (1.0 + 0.3275911 * a);\n  float y = 1.0 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-a * a);\n  return x < 0.0 ? -y : y;\n}\n\nvec3 grad4(vec3 c0, vec3 c1, vec3 c2, vec3 c3, float p1, float p2, float f) {\n  vec3 c = mix(c0, c1, sstep(0.0, p1, f));\n  c = mix(c, c2, sstep(p1, p2, f));\n  return mix(c, c3, sstep(p2, 1.0, f));\n}\n\nfloat smaxk(float a, float b, float k) {\n  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);\n  return mix(a, b, h) + k * h * (1.0 - h);\n}\n\nvec2 sheetW(float tt, float H, float sig, float sigB, float ridges) {\n  float ew = 0.04 * uThickness;\n  float res0;\n  float res1;\n  for (int pass = 0; pass < 2; pass++) {\n    float sg = pass == 0 ? sig : sigB;\n    float fill = 0.5 * (erfa(tt / sg) - erfa((tt - H) / sg)) / H;\n    float se = sqrt(sg * sg + 0.25 * ew * ew * H * H);\n    float de = (tt - H + 0.5 * ew * H) / se;\n    float eg = exp(-de * de) / (se * 1.7724539);\n    float rgw = sqrt(sg * sg + 0.0025 * H * H);\n    float d1 = (tt - 0.45 * H) / rgw;\n    float d2 = (tt - 0.241 * H) / rgw;\n    float rid = 0.04 * (exp(-d1 * d1) * step(1.5, ridges) + 0.7 * exp(-d2 * d2) * step(2.5, ridges)) / (rgw * 1.7724539);\n    float v = 0.6 * fill * (1.0 - 0.55 * uLight) + (1.6 * ew * 0.886 * eg + rid) * (1.0 + 1.3 * uLight);\n    if (pass == 0) res0 = v;\n    else res1 = v;\n  }\n  return vec2(res0, res1);\n}\n\nfloat axis(float x) {\n  float a = uAmplitude;\n  return -0.2318 + uLean.y * 0.06 + (-0.2394 + uLean.x * 0.1) * x + 0.2815 * a * x * x + 0.3368 * a * x * x * x;\n}\n\nfloat softp(float z) {\n  return 0.03 * log(1.0 + exp(clamp(z / 0.03, -60.0, 60.0)));\n}\n\nvec3 light(vec2 u, float fp, float bend, float level, out float halo) {\n  float amp = level < 0.65 ? mix(0.25, 1.0, sstep(0.0, 0.65, level)) : mix(1.0, 1.12, (level - 0.65) / 0.35);\n  float grow = clamp((amp - 0.25) / 0.75, 0.0, 1.25);\n  float x = u.x / uScale;\n  float uy = u.y;\n  float ya = axis(x);\n  float taper = max(uTaper, 0.05);\n  float bx = 0.0437 + uMotion.z + uLean.x * 0.08;\n  float bump = exp(-pow((x - bx) / (0.6879 * taper), 2.0));\n  float hW = 0.02 + softp(-0.12 + 0.5324 * uAmplitude * grow * uMotion.y * bump - 0.02);\n  float k = 1.0 * uWaviness;\n  float cphi = cos(0.5 * PI + k * (x + 0.0664) + uMotion.x);\n  float envC = (0.0886 + 0.3 * exp(-pow((x - 0.0634) / 0.6873, 2.0))) * uSpread * grow;\n  float hC = -envC * tanh(cphi / 0.6);\n  float th = 0.051 * uThickness * exp(-pow(cphi / 0.5, 2.0));\n  float sig = sqrt(pow(0.005 + 0.05 * bend, 2.0) + fp * fp + th * th);\n  float sigB = sqrt(0.0064 * max(uGlow, 0.05) * max(uGlow, 0.05) + fp * fp + th * th);\n  float mend = exp(-pow(abs((x + 0.0421) / (0.4235 * taper)), 2.2689));\n  vec3 red = uColors[0];\n  vec3 orange = uColors[1];\n  vec3 amber = uColors[2];\n  vec3 warmWhite = uColors[3];\n  vec3 cyan = uColors[4];\n  vec3 blue = uColors[5];\n  vec3 deep = uColors[6];\n  vec3 orangeEdge = orange * vec3(1.0, 0.85, 0.77);\n  vec3 coolCore = mix(warmWhite, vec3(1.0, 1.0, 0.7), 0.6);\n  vec3 mint = clamp(mix(cyan, warmWhite, 0.35) * vec3(0.92, 1.05, 0.95), 0.0, 1.0);\n  float ridges = float(uCount);\n  float glow = max(uGlow, 0.0);\n  vec3 L = vec3(0.0);\n  vec3 Lb = vec3(0.0);\n  {\n    float H = max(abs(hW), 1e-4);\n    float tt = uy - ya;\n    vec2 w = sheetW(tt, H, sig, sigB, ridges);\n    float f = clamp(tt / H, 0.0, 1.0);\n    vec3 c = grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, f);\n    c = mix(c, red, sstep(0.75, 1.0, f) * sstep(0.196, 0.3376, hW));\n    vec3 mean = (grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.1) + grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.35) + grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.6) + grad4(warmWhite, amber, orange, orangeEdge, 0.2351, 0.5643, 0.9)) * 0.25;\n    L += mix(c, mean, sstep(0.3, 1.2, sig / H)) * (w.x * 0.2101 * mend);\n    Lb += mix(c, mean, sstep(0.3, 1.2, sigB / H)) * (w.y * 0.2101 * mend);\n  }\n  {\n    float H = max(abs(hC), 1e-4);\n    float tt = (uy - ya) * (hC >= 0.0 ? 1.0 : -1.0);\n    vec2 w = sheetW(tt, H, sig, sigB, 1.0);\n    float f = clamp(tt / H, 0.0, 1.0);\n    vec3 c = grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, f);\n    vec3 mean = (grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.1) + grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.35) + grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.6) + grad4(coolCore, cyan, blue, deep, 0.15, 0.7931, 0.9)) * 0.25;\n    L += mix(c, mean, sstep(0.3, 1.2, sig / H)) * (w.x * 0.28 * mend);\n    Lb += mix(c, mean, sstep(0.3, 1.2, sigB / H)) * (w.y * 0.28 * mend);\n  }\n  vec3 G = vec3(0.0);\n  float wh = sqrt(0.0256 + envC * envC * cphi * cphi);\n  float dg = (uy - ya) / wh;\n  G += vec3(1.0, 0.97, 0.92) * (exp(-dg * dg) * 0.0315 / wh * mend * glow);\n  float nx = -0.0664 - uMotion.x / k + 0.2168;\n  float bxx = (x - nx) / 0.1849;\n  float byy = (uy - axis(nx) - 0.0333) / (0.0544 * mix(0.7, 1.0, min(amp, 1.0)));\n  G += mint * (exp(-bxx * bxx - byy * byy) * 1.4 * glow * sstep(0.0, 0.6, amp));\n  float hb = (uy - ya - 0.3 * hW) / (0.07 + 0.45 * hW + 0.3 * envC);\n  halo = exp(-hb * hb) * mend * smoothstep(0.0, 0.3, uIntro);\n  vec3 total = L + 0.16 * glow * Lb + 1.16 * G;\n  return total * 2.4 * uIntensity * smoothstep(0.0, 0.3, uIntro) * sstep(uIntro * 1.6, uIntro * 1.6 - 0.5, abs(x));\n}\n\nvec2 remap(vec2 p, float f, out float r, out float bend) {\n  r = min(length(p), 0.9995);\n  bend = pow(r, 5.17);\n  float k = clamp(uRefraction, 0.0, 1.8);\n  float sc = (1.0 - 0.278 * k * (1.0 - bend)) * (1.0 - 0.632 * k * bend) / (1.0 - 0.278 * k);\n  return p * sc * f;\n}\n\nvoid main() {\n  vec2 res = uResolution;\n  vec2 p = (gl_FragCoord.xy - 0.5 * res) / min(res.x, res.y);\n  float level = clamp(uLevel, 0.0, 1.0);\n  float appear = smoothstep(0.0, 0.35, uIntro);\n\n  if (uGlass > 0.5) {\n    float R = uRadius * mix(0.94, 1.0, uIntro) * (1.0 + 0.03 * uPulse);\n    float px = 1.0 / (min(res.x, res.y) * R);\n    vec2 pc = p / R;\n    float rho = length(pc);\n    if (rho > 1.0 + 2.0 * px) {\n      float sh = uLight * 0.07 * exp(-pow((rho - 0.985) / 0.07, 2.0)) * smoothstep(-0.6, 0.4, -pc.y) * appear * uOpacity;\n      fragColor = vec4(0.0, 0.0, 0.0, sh);\n      return;\n    }\n    float r;\n    float bend;\n    vec2 u = remap(pc, 1.0, r, bend);\n    float fp = 0.5 * max(length(dFdx(u)), length(dFdy(u)));\n    float halo;\n    float skip;\n    vec3 L = light(u, fp, bend, level, halo);\n    float ca = 0.02 * uDispersion * bend;\n    if (ca > 0.0015) {\n      float r2;\n      float b2;\n      L.r = light(remap(pc, 1.0 - ca, r2, b2), fp, bend, level, skip).r;\n      L.b = light(remap(pc, 1.0 + ca, r2, b2), fp, bend, level, skip).b;\n    }\n    vec3 col = 1.0 - exp(-L);\n    vec2 d = pc / max(rho, 1e-6);\n    float key = 0.4 * pow(max(0.0, d.x * 0.94 - d.y * 0.34), 6.0) + 0.2 * pow(max(0.0, -d.x * 0.5 + d.y * 0.87), 6.0);\n    float ring = exp(-pow((r - 0.985) / 0.011, 2.0));\n    float hzk = 0.25 + 0.7 * pow(max(0.0, -d.x * 0.6 + d.y * 0.8), 2.0) + pow(max(0.0, d.x * 0.8 - d.y * 0.6), 2.0);\n    float haze = exp(-pow((1.0 - r) / 0.09, 2.0)) * hzk * 0.13 * uRim;\n    vec3 orb;\n    if (uLight > 0.5) {\n      float lz = dot(d * r, vec2(-0.55, 0.83));\n      vec3 body = mix(vec3(0.885, 0.893, 0.915), vec3(0.972, 0.975, 0.983), 0.5 + 0.5 * lz);\n      float fres = smoothstep(0.8, 1.0, r);\n      body = mix(body, vec3(0.82, 0.83, 0.86), fres * fres * 0.5);\n      orb = lightInk(L, halo, body);\n      float spec = exp(-pow((r - 0.955) / 0.03, 2.0)) * pow(max(0.0, dot(d, vec2(-0.55, 0.83))), 3.0);\n      orb = mix(orb, vec3(1.0), clamp(spec * 0.85 * uRim + haze * 0.6, 0.0, 1.0));\n      float edge = exp(-pow((1.0 - r) / (0.01 + 1.2 * px), 2.0));\n      orb *= 1.0 - 0.12 * edge;\n    } else {\n      orb = vec3(0.04) + col * (1.0 + 0.1 * bend * uRim) + ring * key * uRim * (1.0 + 0.4 * level) + haze * vec3(1.0, 1.02, 1.04);\n      orb = grade(clamp(orb, 0.0, 1.0));\n    }\n    float inside = clamp((1.0 - rho) / px + 0.5, 0.0, 1.0) * appear;\n    vec3 rgb = orb * inside;\n    fragColor = vec4(rgb, max(inside * mix(0.92, 1.0, uLight), max(max(rgb.r, rgb.g), rgb.b))) * uOpacity;\n  } else {\n    float span = 0.5 * res.x / min(res.x, res.y);\n    vec2 u = p * (0.78 / span) + vec2(0.0, -0.15);\n    float fp = 0.5 * max(length(dFdx(u)), length(dFdy(u)));\n    float halo;\n    float fade = sstep(0.82, 0.55, abs(u.x));\n    vec3 L = light(u, fp, 0.0, level, halo) * fade;\n    vec3 col = grade(1.0 - exp(-L)) * appear;\n    if (uLight > 0.5) {\n      vec3 c = lightInk(L, halo * fade * 0.6, vec3(1.0));\n      float a = clamp(1.0 - min(c.r, min(c.g, c.b)), 0.0, 1.0) * appear;\n      fragColor = vec4((c - (1.0 - a)) * appear, a) * uOpacity;\n    } else {\n      fragColor = vec4(col, max(max(col.r, col.g), col.b)) * uOpacity;\n    }\n  }\n}\n';

  // Share the original React Bits shader with the hero's text-mask renderer.
window.EDMORStrandsShaders = { VERT, FRAG };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const palette = ['#001827','#003d66','#0066AA','#CDEBF7','#94CBE6','#0092DA','#003257'];
  const rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16) / 255);
  const colors = new Float32Array(8 * 3);
  palette.forEach((h,i) => colors.set(rgb(h), i*3));
  const uniformNames = [
    'uResolution','uMotion','uLevel','uColors','uCount','uAmplitude','uWaviness',
    'uThickness','uGlow','uTaper','uSpread','uHueShift','uIntensity','uSaturation',
    'uScale','uGlass','uRadius','uRefraction','uDispersion','uRim','uLean',
    'uIntro','uPulse','uLight','uOpacity'
  ];
  let program = null, buffer = null, uniforms = {};
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
      console.warn('EDMOR Strands shader:',gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }
  function setup() {
    const vs = compile(gl.VERTEX_SHADER,VERT);
    const fs = compile(gl.FRAGMENT_SHADER,FRAG);
    if (!vs || !fs) return false;
    program = gl.createProgram();
    gl.attachShader(program,vs); gl.attachShader(program,fs);
    gl.bindAttribLocation(program,0,'position');
    gl.linkProgram(program);
    gl.deleteShader(vs);gl.deleteShader(fs);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
      console.warn('EDMOR Strands program:',gl.getProgramInfoLog(program));
      return false;
    }
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.useProgram(program);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    uniforms = Object.fromEntries(uniformNames.map(name => [name,gl.getUniformLocation(program,name)]));
    gl.clearColor(0,0,0,0);
    gl.disable(gl.BLEND);
    visual.classList.add('is-webgl-ready');
    return true;
  }
  if (!setup()) { visual.classList.add('is-webgl-unavailable'); return; }

  const moods = [
    { energy:.60, amplitude:.83, waviness:.75, spread:.85, intensity:1.16, glow:.59 },
    { energy:.70, amplitude:.92, waviness:1.10, spread:.98, intensity:1.23, glow:.65 },
    { energy:.56, amplitude:.71, waviness:.58, spread:.76, intensity:1.13, glow:.57 },
    { energy:.65, amplitude:.84, waviness:.90, spread:.87, intensity:1.20, glow:.62 },
    { energy:.75, amplitude:.94, waviness:1.18, spread:1.03, intensity:1.19, glow:.67 }
  ];
  let selected = clamp(Number(visual.dataset.capabilityArt)||0,0,4);
  let lastTime = 0, time = 0, raf = 0, visible = false, destroyed = false;
  let intro = reducedMotion.matches ? 1 : 0;
  let energy = moods[selected].energy;
  let leanX = 0, leanY = 0, targetLeanX = 0, targetLeanY = 0;
  let w = 0, h = 0;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 700 ? 1.1 : 1.4);
    const nextW = Math.max(1,Math.round(rect.width*dpr));
    const nextH = Math.max(1,Math.round(rect.height*dpr));
    if (w===nextW && h===nextH) return;
    w=nextW;h=nextH;
    canvas.width=w;canvas.height=h;
    if (reducedMotion.matches) draw();
  }
  function draw() {
    if (destroyed || !program || !w || !h) return;
    const mood = moods[selected];
    gl.viewport(0,0,w,h);
    gl.useProgram(program);
    gl.uniform2f(uniforms.uResolution,w,h);
    const sway = .7 + energy * .45;
    gl.uniform3f(uniforms.uMotion,
      (.25*Math.sin(time*.50) + .085*Math.sin(time*1.13+1.3))*sway,
      1+(.054*Math.sin(time*.68)+.032*Math.sin(time*1.34+.4))*sway,
      .052*Math.sin(time*.40+2)*sway
    );
    gl.uniform1f(uniforms.uLevel,energy);
    gl.uniform3fv(uniforms.uColors,colors);
    gl.uniform1i(uniforms.uCount,2);
    gl.uniform1f(uniforms.uAmplitude,mood.amplitude);
    gl.uniform1f(uniforms.uWaviness,mood.waviness);
    gl.uniform1f(uniforms.uThickness,.82);
    gl.uniform1f(uniforms.uGlow,mood.glow);
    gl.uniform1f(uniforms.uTaper,1.05);
    gl.uniform1f(uniforms.uSpread,mood.spread);
    gl.uniform1f(uniforms.uHueShift,0);
    gl.uniform1f(uniforms.uIntensity,mood.intensity);
    gl.uniform1f(uniforms.uSaturation,.94);
    gl.uniform1f(uniforms.uScale,.98);
    gl.uniform1f(uniforms.uGlass,0); /* No glass orb */
    gl.uniform1f(uniforms.uRadius,.42);
    gl.uniform1f(uniforms.uRefraction,0);
    gl.uniform1f(uniforms.uDispersion,0);
    gl.uniform1f(uniforms.uRim,0);
    gl.uniform2f(uniforms.uLean,leanX,leanY);
    gl.uniform1f(uniforms.uIntro,intro);
    gl.uniform1f(uniforms.uPulse,0);
    gl.uniform1f(uniforms.uLight,0);
    gl.uniform1f(uniforms.uOpacity,.94);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function frame(timestamp) {
    raf=0;
    if (!visible || document.hidden || destroyed) return;
    const dt = lastTime ? clamp((timestamp-lastTime)/1000,0,.05) : 0;
    lastTime=timestamp;
    if (!reducedMotion.matches) {
      time+=dt*.43;
      intro+=(1-intro)*Math.min(1,dt*2.8);
      energy+=(moods[selected].energy-energy)*Math.min(1,dt*2.7);
      leanX+=(targetLeanX-leanX)*Math.min(1,dt*3.4);
      leanY+=(targetLeanY-leanY)*Math.min(1,dt*3.4);
    } else intro=1;
    draw();
    if (!reducedMotion.matches) raf=requestAnimationFrame(frame);
  }
  function wake() {
    if (raf || destroyed || !visible || document.hidden) return;
    lastTime=0;
    raf=requestAnimationFrame(frame);
  }
  function stop() { if(raf)cancelAnimationFrame(raf);raf=0;lastTime=0; }
  const selectObserver = new MutationObserver(() => {
    selected=clamp(Number(visual.dataset.capabilityArt)||0,0,4);
    if (reducedMotion.matches) draw(); else wake();
  });
  selectObserver.observe(visual,{attributes:true,attributeFilter:['data-capability-art']});
  function pointerMove(e) {
    const r=canvas.getBoundingClientRect();
    targetLeanX=clamp((e.clientX-r.left)/r.width-.5,-.5,.5)*.24;
    targetLeanY=clamp(.5-(e.clientY-r.top)/r.height,-.5,.5)*.18;
  }
  function pointerLeave() {targetLeanX=targetLeanY=0;}
  canvas.addEventListener('pointermove',pointerMove,{passive:true});
  canvas.addEventListener('pointerleave',pointerLeave);
  const visibility = new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible) {resize(); wake();} else stop();
  },{threshold:[0,.01,.15]});
  visibility.observe(visual);
  const sizeObserver = new ResizeObserver(()=>{resize();if(reducedMotion.matches)draw();else wake();});
  sizeObserver.observe(visual);
  function onPageVisibility(){if(document.hidden)stop();else wake();}
  function onReduced(){intro=reducedMotion.matches?1:0;if(reducedMotion.matches)stop(); wake();}
  document.addEventListener('visibilitychange',onPageVisibility);
  reducedMotion.addEventListener('change',onReduced);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();visual.classList.remove('is-webgl-ready');});
  canvas.addEventListener('webglcontextrestored',()=>{if(setup()){resize();wake();}});
  resize();
  document.documentElement.dataset.capabilityStrands='v10';
})();
