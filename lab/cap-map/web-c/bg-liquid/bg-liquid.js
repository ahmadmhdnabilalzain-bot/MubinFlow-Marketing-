// packages/site-runtime/src/capabilities.ts
function hasWebgl(doc = document) {
  try {
    const c = doc.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
function detectEnv(win = window) {
  const mq = (q) => win.matchMedia(q).matches;
  const nav = win.navigator;
  return {
    reducedMotion: mq("(prefers-reduced-motion: reduce)"),
    coarsePointer: mq("(pointer: coarse)"),
    saveData: nav.connection?.saveData === true || mq("(prefers-reduced-data: reduce)"),
    webgl: hasWebgl(win.document),
    lowMemory: (nav.deviceMemory ?? 8) <= 2,
    width: win.innerWidth,
    dpr: win.devicePixelRatio || 1
  };
}
function pixelRatioCap(env) {
  const phone = env.coarsePointer || env.width < 700;
  return Math.min(env.dpr, phone ? 1.5 : 2);
}

// packages/site-runtime/src/shaders/fallback.ts
function tierFor(env) {
  return env.coarsePointer || env.width < 700 || env.lowMemory ? "phone" : "full";
}

// packages/site-runtime/src/scenes/math.ts
var clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
var lerp = (a, b, t) => a + (b - a) * t;
function damp(cur, target, lambda, dt) {
  return lerp(cur, target, 1 - Math.exp(-lambda * dt));
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// packages/site-runtime/src/fx/bg-liquid/ferro.ts
var MAX_SPIKE = 1;
var CELL = 0.2;
var MAGNET_RADIUS = 0.75;
function spikeTarget(x, y, p, idle = 0.12) {
  if (!p.active || !Number.isFinite(p.x + p.y)) return clamp(idle, 0, 1);
  const d = Math.hypot(x - p.x, y - p.y);
  const k = clamp(1 - d / MAGNET_RADIUS, 0, 1);
  return clamp(idle + (MAX_SPIKE - idle) * k * k, 0, MAX_SPIKE);
}
var easeStrength = (cur, target, dt) => clamp(damp(
  cur,
  clamp(target, 0, 1),
  target > cur ? 9 : 4,
  clamp(dt, 0, 0.05)
), 0, 1);
function nearestRoot(x, y, cell = CELL) {
  const sx = x / cell, sy = y / (cell * 0.8660254);
  const row = Math.round(sy), odd = row % 2 !== 0 ? 0.5 : 0;
  const col = Math.round(sx - odd);
  const a = [(col + odd) * cell, row * cell * 0.8660254];
  const r2 = row + (sy > row ? 1 : -1), o2 = r2 % 2 !== 0 ? 0.5 : 0;
  const c2 = Math.round(sx - o2);
  const b = [(c2 + o2) * cell, r2 * cell * 0.8660254];
  const da = Math.hypot(x - a[0], y - a[1]);
  return da <= Math.hypot(x - b[0], y - b[1]) ? a : b;
}
var ferroFragment = `#version 300 es
precision highp float;
uniform vec2 u_res;uniform float u_a;uniform vec2 u_m;uniform float u_s;
uniform vec3 u_base;uniform vec3 u_mid;uniform vec3 u_hi;uniform vec3 u_acc;
out vec4 o;
const float C=${CELL};const float RH=.8660254;
vec2 root(vec2 p){vec2 s=vec2(p.x/C,p.y/(C*RH));
float r=floor(s.y+.5);float o1=mod(r,2.)*.5;
vec2 a=vec2((floor(s.x-o1+.5)+o1)*C,r*C*RH);
float r2=r+(s.y>r?1.:-1.);float o2=mod(abs(r2),2.)*.5;
vec2 b=vec2((floor(s.x-o2+.5)+o2)*C,r2*C*RH);
return distance(p,a)<=distance(p,b)?a:b;}
float tall(vec2 c){float k=clamp(1.-distance(c,u_m)/${MAGNET_RADIUS},0.,1.);
float idle=.12+.03*sin(u_a*2.+c.x*9.+c.y*7.);
return clamp(idle+(1.-idle)*k*k*u_s,0.,1.);}
void main(){float m=min(u_res.x,u_res.y);
vec2 p=(gl_FragCoord.xy-.5*u_res)/m*2.;
vec2 c=root(p);vec2 d=p-c;float r=length(d);
float h=tall(c);float rs=C*.5*(.55+.45*h);
float cone=clamp(1.-r/rs,0.,1.);float z=h*cone*cone;
vec2 dir=r>1e-4?d/r:vec2(0.);
vec3 n=normalize(vec3(dir*h*cone*1.9,.7));
vec3 rf=reflect(vec3(0.,0.,-1.),n);
float env=.5+.5*rf.y;float sp=pow(max(rf.x*.5+rf.y*.86,0.),14.);
vec3 pool=u_base*(1.-.3*length(p/2.));
vec3 sp3=mix(u_base,u_mid,env*env)+u_hi*pow(env,5.)*.35+u_acc*sp*.7;
float cov=smoothstep(0.,.08,z);
float rim=smoothstep(.0,.35,cone)*(1.-smoothstep(.35,.8,cone));
vec3 c3=mix(pool+u_mid*.05*(.5+.5*sin(u_a+p.x*3.)),sp3+u_hi*rim*.06,cov);
o=vec4(c3,1.);}`;

// packages/site-runtime/src/fx/bg-liquid/gl.ts
var VERTEX = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
var GL_OPTIONS = {
  alpha: true,
  premultipliedAlpha: true,
  antialias: false
};
function releaseContext(gl) {
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
}
function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) ?? "shader failed");
  }
  return s;
}
function buildProgram(canvas, fragment) {
  const gl = canvas.getContext("webgl2", GL_OPTIONS);
  if (!gl) return null;
  try {
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      releaseContext(gl);
      return null;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return {
      gl,
      prog,
      u: (n) => gl.getUniformLocation(prog, n),
      dispose: () => {
        gl.deleteProgram(prog);
        releaseContext(gl);
      }
    };
  } catch {
    releaseContext(gl);
    return null;
  }
}
function maskTexture(gl, w, h, alpha) {
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const flip = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) flip.set(alpha.subarray(
    (h - 1 - y) * w,
    (h - y) * w
  ), y * w);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.R8,
    w,
    h,
    0,
    gl.RED,
    gl.UNSIGNED_BYTE,
    flip
  );
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
    gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

// packages/brand-kit/src/colour.ts
function hexToRgb(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`not a six-digit hex colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}

// packages/site-runtime/src/fx/bg-liquid/metaballs.ts
var MAX_BLOBS = 8;
var THRESHOLD = 1;
var EPS = 3e-3;
function fieldAt(blobs, x, y) {
  let f = 0;
  for (const b of blobs) {
    const dx = x - b.x, dy = y - b.y;
    f += b.r * b.r / (dx * dx + dy * dy + EPS);
  }
  return f;
}
var metaballFragment = `#version 300 es
precision highp float;
uniform vec2 u_res;uniform float u_a;uniform int u_n;
uniform vec3 u_b[${MAX_BLOBS}];
uniform vec3 u_base;uniform vec3 u_mid;uniform vec3 u_hi;uniform vec3 u_acc;
out vec4 o;
float fld(vec2 p){float f=0.;
for(int i=0;i<${MAX_BLOBS};i++){if(i>=u_n)break;vec2 d=p-u_b[i].xy;
f+=u_b[i].z*u_b[i].z/(dot(d,d)+${EPS});}return f;}
void main(){float m=min(u_res.x,u_res.y);
vec2 p=(gl_FragCoord.xy-.5*u_res)/m*2.;
float f=fld(p),e=.01;
vec2 g=vec2(fld(p+vec2(e,0.))-fld(p-vec2(e,0.)),
fld(p+vec2(0.,e))-fld(p-vec2(0.,e)))/(2.*e);
float h=clamp((f-${THRESHOLD.toFixed(1)})/2.4,0.,1.);
vec3 n=normalize(vec3(-g*.035,1.));
vec3 r=reflect(vec3(0.,0.,-1.),n);
float env=.5+.5*r.y;float sp=pow(max(r.x*.55+r.y*.83,0.),10.);
vec3 c=mix(u_mid,u_hi,env*env);c=mix(u_base,c,.35+.65*h);
c+=u_acc*sp*.5+u_hi*pow(env,6.)*.12;
float edge=smoothstep(.98,1.0,f)*(1.-smoothstep(1.0,1.12,f));
c+=u_acc*edge*.25;
float cov=smoothstep(.96,1.04,f);
vec3 bg=u_base*(1.-.25*length(p/2.))+u_mid*.08*smoothstep(.1,1.,f);
o=vec4(mix(bg,c,cov),1.);}`;

// packages/site-runtime/src/fx/bg-liquid/sim.ts
var LOOP_SECONDS = 12;
var MAX_FORCE = 2.4;
var MAX_SPEED = 1.6;
var MAX_DT = 1 / 20;
var DEFAULT_FORCE = {
  radius: 0.7,
  strength: 5,
  max: MAX_FORCE
};
var loopAngle = (timeS) => 2 * Math.PI * (timeS % LOOP_SECONDS) / LOOP_SECONDS;
var limit = (x, y, max) => {
  const m = Math.hypot(x, y);
  return m > max ? [x / m * max, y / m * max] : [x, y];
};
function pointerForce(x, y, p, o = DEFAULT_FORCE) {
  if (!p.active || !Number.isFinite(p.x + p.y)) return [0, 0];
  const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
  if (d >= o.radius) return [0, 0];
  const k = (1 - d / o.radius) ** 2 * o.strength;
  if (d < 1e-6) return [0, 0];
  return limit(dx / d * k, dy / d * k, Math.max(0, o.max));
}
function makeBlobs(seed, count, aspect, maxCount = 8) {
  const n = Math.round(clamp(count, 3, maxCount)), rand = rng(seed);
  const out = [];
  for (let i = 0; i < n; i++) {
    const hx = (rand() * 2 - 1) * aspect * 0.55, hy = (rand() * 2 - 1) * 0.5;
    out.push({
      x: hx,
      y: hy,
      vx: 0,
      vy: 0,
      r: 0.2 + rand() * 0.14,
      hx,
      hy,
      ax: 0.12 + rand() * 0.22,
      ay: 0.1 + rand() * 0.2,
      fx: 1 + Math.floor(rand() * 3),
      fy: 1 + Math.floor(rand() * 3),
      ph: rand() * Math.PI * 2
    });
  }
  return out;
}
var homeAt = (b, t) => {
  const a = loopAngle(t);
  return [
    b.hx + b.ax * Math.sin(a * b.fx + b.ph),
    b.hy + b.ay * Math.cos(a * b.fy + b.ph * 1.7)
  ];
};
function stepBlobs(blobs, t, dt, aspect, p, o = DEFAULT_FORCE) {
  const h = clamp(dt, 0, MAX_DT);
  for (const b of blobs) {
    const [tx, ty] = homeAt(b, t), [fx, fy] = pointerForce(b.x, b.y, p, o);
    b.vx = (b.vx + ((tx - b.x) * 9 + fx) * h) * Math.exp(-3.2 * h);
    b.vy = (b.vy + ((ty - b.y) * 9 + fy) * h) * Math.exp(-3.2 * h);
    [b.vx, b.vy] = limit(b.vx, b.vy, MAX_SPEED);
    b.x = clamp(b.x + b.vx * h, -aspect, aspect);
    b.y = clamp(b.y + b.vy * h, -1, 1);
  }
}
function toSpace(px, py, w, h) {
  const m = Math.max(1, Math.min(w, h));
  return [(px - w / 2) / m * 2, -(py - h / 2) / m * 2];
}

// packages/site-runtime/src/fx/bg-liquid/live.ts
var vec = (hex) => hexToRgb(hex).map((v) => v / 255);
function colours(a) {
  const { gl, u } = a.pg;
  gl.uniform3fv(u("u_base"), vec(a.pal.base));
  gl.uniform3fv(u("u_mid"), vec(a.pal.mid));
  gl.uniform3fv(u("u_hi"), vec(a.pal.hi));
  gl.uniform3fv(u("u_acc"), vec(a.pal.acc));
  if (a.kind === "metal" && a.mask) {
    maskTexture(gl, a.mask.width, a.mask.height, a.mask.alpha);
    gl.uniform1i(u("u_mask"), 0);
  }
}
function size(a) {
  const c = a.canvas, k = Math.min(pixelRatioCap(a.env), a.ratio);
  const w = Math.max(1, Math.round(c.clientWidth * k));
  const h = Math.max(1, Math.round(c.clientHeight * k));
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
    a.pg.gl.viewport(0, 0, w, h);
  }
}
function startLive(a) {
  const { gl, u } = a.pg, pointer = { x: 9, y: 9, active: false };
  const aspect = () => a.canvas.width / Math.max(1, Math.min(
    a.canvas.width,
    a.canvas.height
  ));
  const blobs = makeBlobs(a.seed, a.blobs, 2.2), buf = new Float32Array(
    MAX_BLOBS * 3
  );
  const st = {
    t0: -1,
    last: 0,
    frames: 0,
    on: true,
    vis: true,
    s: 0,
    raf: 0
  };
  colours(a);
  const move = (e) => {
    const r = a.host.getBoundingClientRect();
    [pointer.x, pointer.y] = toSpace(
      e.clientX - r.left,
      e.clientY - r.top,
      r.width,
      r.height
    );
    pointer.active = true;
  };
  const leave = () => {
    pointer.active = false;
  };
  const draw2 = (now) => {
    st.raf = 0;
    if (!st.on) return;
    if (st.t0 < 0) {
      st.t0 = now;
      st.last = now;
    }
    const t = (now - st.t0) / 1e3;
    const dt = Math.min(0.1, (now - st.last) / 1e3);
    st.last = now;
    size(a);
    gl.uniform2f(u("u_res"), a.canvas.width, a.canvas.height);
    gl.uniform1f(u("u_a"), loopAngle(t));
    st.s = easeStrength(st.s, pointer.active ? 1 : 0, dt);
    if (a.kind === "metaballs") {
      stepBlobs(blobs, t, dt, aspect(), pointer);
      blobs.forEach((b, i) => buf.set([b.x, b.y, b.r], i * 3));
      gl.uniform3fv(u("u_b"), buf);
      gl.uniform1i(u("u_n"), blobs.length);
    } else {
      gl.uniform2f(u("u_m"), pointer.x, pointer.y);
      gl.uniform1f(u("u_s"), st.s);
    }
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    st.frames++;
    schedule();
  };
  const schedule = () => {
    if (st.on && st.vis && !st.raf && !a.host.ownerDocument.hidden) {
      st.raf = requestAnimationFrame(draw2);
    }
  };
  const io = new IntersectionObserver((es) => {
    st.vis = es.some((e) => e.isIntersecting);
    schedule();
  });
  io.observe(a.host);
  const doc = a.host.ownerDocument;
  const seen = () => schedule();
  const lost = (e) => {
    e.preventDefault();
    st.on = false;
    cancelAnimationFrame(st.raf);
    st.raf = 0;
    a.onLost?.();
  };
  doc.addEventListener("visibilitychange", seen);
  a.canvas.addEventListener("webglcontextlost", lost);
  a.host.addEventListener("pointermove", move);
  a.host.addEventListener("pointerleave", leave);
  schedule();
  return { frames: () => st.frames, stop: () => {
    st.on = false;
    io.disconnect();
    cancelAnimationFrame(st.raf);
    doc.removeEventListener("visibilitychange", seen);
    a.canvas.removeEventListener("webglcontextlost", lost);
    a.host.removeEventListener("pointermove", move);
    a.host.removeEventListener("pointerleave", leave);
  } };
}

// packages/site-runtime/src/fx/bg-liquid/metal-paint.ts
var MIN_COVER = 0.01;
var MAX_COVER = 0.92;
var MAX_RIPPLE = 0.06;
function checkSpec(s) {
  if (s.kind === "svg") {
    if (!/<svg[\s>]/i.test(s.svg)) throw new Error("mask: not an SVG");
  } else if (!s.text.trim()) throw new Error("mask: the word is empty");
}
function coverage(m) {
  let n = 0;
  for (let i = 0; i < m.alpha.length; i++) if ((m.alpha[i] ?? 0) > 127) n++;
  return m.alpha.length ? n / m.alpha.length : 0;
}
function assertUsable(m) {
  const c = coverage(m);
  if (m.alpha.length !== m.width * m.height) throw new Error("mask: size");
  if (c < MIN_COVER) throw new Error("mask: empty, nothing to paint");
  if (c > MAX_COVER) throw new Error("mask: fills the whole frame");
  return m;
}
var draw = (doc, w, h) => {
  const c = doc.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, g: c.getContext("2d", { willReadFrequently: true }) };
};
var read = (g, w, h) => {
  const px = g.getImageData(0, 0, w, h).data;
  const alpha = new Uint8ClampedArray(w * h);
  for (let i = 0; i < alpha.length; i++) alpha[i] = px[i * 4 + 3] ?? 0;
  return assertUsable({ width: w, height: h, alpha });
};
async function maskFromSvg(svg, w, h, doc = document) {
  checkSpec({ kind: "svg", svg });
  const { g } = draw(doc, w, h), img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  const k = Math.min(
    w * 0.84 / (img.width || w),
    h * 0.6 / (img.height || h)
  );
  const iw = (img.width || w) * k, ih = (img.height || h) * k;
  g.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
  return read(g, w, h);
}
var metalFragment = `#version 300 es
precision highp float;
uniform vec2 u_res;uniform float u_a;uniform vec2 u_m;uniform float u_s;
uniform sampler2D u_mask;
uniform vec3 u_base;uniform vec3 u_mid;uniform vec3 u_hi;uniform vec3 u_acc;
out vec4 o;
float h(vec2 s){return fract(sin(dot(s,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 s){float a=.5,t=0.;
for(int i=0;i<4;i++){t+=a*nz(s);s=s*2.03+7.1;a*=.5;}return t;}
vec2 lp(float r){return r*vec2(cos(u_a),sin(u_a));}
float ht(vec2 q){vec2 w=vec2(fbm(q+lp(.3)),fbm(q+vec2(5.2,1.3)-lp(.3)));
return fbm(q*1.2+(w-.5)*1.7+lp(.25));}
void main(){vec2 uv=gl_FragCoord.xy/u_res;float m=min(u_res.x,u_res.y);
vec2 p=(gl_FragCoord.xy-.5*u_res)/m*2.;
vec2 d=p-u_m;float dl=length(d);
vec2 rip=vec2(0.);
if(dl>1e-4&&dl<.8)rip=d/dl*pow(1.-dl/.8,2.)*${MAX_RIPPLE.toFixed(2)}*u_s;
float a=texture(u_mask,uv).r;
vec2 q=(p+rip)*1.6;float e=.02,z=ht(q);
float dx=ht(q+vec2(e,0.))-z,dy=ht(q+vec2(0.,e))-z;
vec3 n=normalize(vec3(-dx/e*.09,-dy/e*.09,1.));
vec3 r=reflect(vec3(0.,0.,-1.),n);float env=.5+.5*r.y;
float sp=pow(max(r.x*.6+r.y*.8,0.),9.);
vec3 c=mix(u_base,u_mid,env);c=mix(c,u_hi,env*env*.8);
c+=u_acc*sp*.55+u_hi*pow(env,6.)*.2;
o=vec4(c*a,a);}`;

// packages/site-runtime/src/fx/bg-liquid/poster.ts
var BRASS = {
  base: "#16130f",
  mid: "#8a8274",
  hi: "#ece6d8",
  acc: "#c9a66b"
};
var STILL_AT = 3;
var rgb = (hex) => hexToRgb(hex).map((v) => v / 255);
var mixc = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t
];
function metalShade(n, pal, glow = 1) {
  const l = Math.hypot(...n) || 1, nx = n[0] / l, ny = n[1] / l, nz = n[2] / l;
  const rx = -2 * nz * nx, ry = -2 * nz * ny;
  const env = 0.5 + 0.5 * ry, sp = Math.max(rx * 0.55 + ry * 0.83, 0) ** 10;
  const base = rgb(pal.base), mid = rgb(pal.mid), hi = rgb(pal.hi);
  const acc = rgb(pal.acc);
  const c = mixc(mixc(base, mid, env), hi, env * env * 0.8);
  const add = (i) => (acc[i] * sp * 0.55 + hi[i] * env ** 6 * 0.2) * glow;
  return [c[0] + add(0), c[1] + add(1), c[2] + add(2)];
}
var put = (f, i, c, a = 1) => {
  f.data[i] = clamp(c[0]) * 255;
  f.data[i + 1] = clamp(c[1]) * 255;
  f.data[i + 2] = clamp(c[2]) * 255;
  f.data[i + 3] = clamp(a) * 255;
};
var blank = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
var space = (x, y, w, h) => {
  const m = Math.min(w, h);
  return [(x + 0.5 - w / 2) / m * 2, -(y + 0.5 - h / 2) / m * 2];
};
function posterMetaballs(w, h, pal = BRASS, seed = 7, count = 6) {
  const aspect = w / Math.min(w, h), blobs = makeBlobs(seed, count, aspect);
  for (const b of blobs) [b.x, b.y] = homeAt(b, STILL_AT);
  const f = blank(w, h), base = rgb(pal.base), e = 0.01;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [px, py] = space(x, y, w, h), v = fieldAt(blobs, px, py);
    const gx = (fieldAt(blobs, px + e, py) - fieldAt(blobs, px - e, py)) / (2 * e), gy = (fieldAt(blobs, px, py + e) - fieldAt(blobs, px, py - e)) / (2 * e);
    const hh = clamp((v - THRESHOLD) / 2.4);
    const m = metalShade([-gx * 0.035, -gy * 0.035, 1], pal);
    const cov = clamp((v - 0.96) / 0.08);
    const bg = base.map((q) => q * (1 - 0.12 * Math.hypot(px, py) / 2));
    put(f, (y * w + x) * 4, mixc(
      bg,
      mixc(base, m, 0.35 + 0.65 * hh),
      cov
    ));
  }
  return f;
}
function posterFerro(w, h, pal = BRASS) {
  const f = blank(w, h), base = rgb(pal.base);
  const mag = { x: 0.25, y: 0.05, active: true };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [px, py] = space(x, y, w, h), [cx, cy] = nearestRoot(px, py);
    const hh = spikeTarget(cx, cy, mag), r = Math.hypot(px - cx, py - cy);
    const rs = CELL * 0.5 * (0.55 + 0.45 * hh);
    const cone = clamp(1 - r / rs), z = hh * cone * cone;
    const k = r > 1e-4 ? hh * cone * 1.9 / r : 0;
    const m = metalShade([(px - cx) * k, (py - cy) * k, 0.7], pal, 1.3);
    const pool = base.map((q) => q * (1 - 0.15 * Math.hypot(px, py)));
    put(f, (y * w + x) * 4, mixc(pool, m, clamp(z / 0.08)));
  }
  return f;
}
var hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * u;
  const b = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * u;
  return a + (b - a) * v;
}
function fbm(x, y) {
  let a = 0.5, t = 0, px = x, py = y;
  for (let i = 0; i < 4; i++) {
    t += a * noise(px, py);
    px = px * 2.03 + 7.1;
    py = py * 2.03 + 7.1;
    a *= 0.5;
  }
  return t;
}
var height = (x, y) => {
  const wx = fbm(x + 0.3, y), wy = fbm(x + 5.2, y + 1.3);
  return fbm(x * 1.2 + (wx - 0.5) * 1.7, y * 1.2 + (wy - 0.5) * 1.7);
};
function posterMetal(mask, pal = BRASS) {
  const { width: w, height: h } = mask, f = blank(w, h), e = 0.02;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = mask.alpha[y * w + x] ?? 0;
    if (a === 0) continue;
    const [px, py] = space(x, y, w, h), qx = px * 1.6, qy = py * 1.6;
    const z = height(qx, qy);
    const nx = -((height(qx + e, qy) - z) / e) * 0.09;
    const ny = -((height(qx, qy + e) - z) / e) * 0.09;
    put(f, (y * w + x) * 4, metalShade([nx, ny, 1], pal), a / 255);
  }
  return f;
}

// packages/site-runtime/src/fx/bg-liquid/index.ts
function planBgLiquid(env, webgl2) {
  const tier = tierFor(env);
  const base = {
    tier,
    blobs: tier === "phone" ? 4 : 6,
    pixelRatio: tier === "phone" ? 1 : 1.5
  };
  const no = (reason) => ({ ...base, mode: "fallback", reason });
  if (!env.webgl) return no("no WebGL");
  if (env.saveData) return no("data saver");
  if (!webgl2) return no("no WebGL2");
  return env.reducedMotion ? {
    ...base,
    mode: "still",
    reason: "reduced motion"
  } : { ...base, mode: "live", reason: "ready" };
}
var FRAGMENT = {
  metaballs: metaballFragment,
  ferro: ferroFragment,
  metal: metalFragment
};
function posterOf(o, plan) {
  const pal = o.palette ?? BRASS;
  const w = plan.tier === "phone" ? 270 : 480, h = plan.tier === "phone" ? 480 : 270;
  if (o.kind === "metal") return posterMetal(assertUsable(o.mask), pal);
  return o.kind === "ferro" ? posterFerro(w, h, pal) : posterMetaballs(w, h, pal, o.seed ?? 7, plan.blobs);
}
function paint(host, f) {
  const c = host.ownerDocument.createElement("canvas");
  c.width = f.width;
  c.height = f.height;
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  c.getContext("2d").putImageData(new ImageData(f.data, f.width, f.height), 0, 0);
  host.appendChild(c);
  return c;
}
function mountBgLiquid(host, env, o) {
  if (o.kind === "metal" && !o.mask) {
    throw new Error("metal paint needs a mask");
  }
  const canvas = host.ownerDocument.createElement("canvas");
  const gl = env.webgl && !env.saveData ? canvas.getContext("webgl2", GL_OPTIONS) : null;
  const plan = planBgLiquid(env, !!gl), poster = posterOf(o, plan);
  const still = (p) => {
    releaseContext(gl);
    return {
      plan: p,
      poster,
      canvas: paint(host, poster),
      frames: () => 0,
      stop: () => {
      }
    };
  };
  if (plan.mode !== "live") return still(plan);
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const pg = buildProgram(canvas, FRAGMENT[o.kind]);
  if (!pg) return still({ ...plan, mode: "fallback", reason: "GL failed" });
  host.appendChild(canvas);
  let live;
  const handle = {
    plan,
    canvas,
    poster,
    frames: () => live?.frames() ?? 0,
    stop: () => {
      live?.stop();
      pg.dispose();
      canvas.remove();
    }
  };
  const onLost = () => {
    live?.stop();
    pg.dispose();
    canvas.remove();
    handle.plan = { ...plan, mode: "fallback", reason: "context lost" };
    handle.canvas = paint(host, poster);
    handle.stop = () => handle.canvas.remove();
  };
  live = startLive({
    host,
    canvas,
    pg,
    kind: o.kind,
    env,
    pal: o.palette ?? BRASS,
    seed: o.seed ?? 7,
    blobs: plan.blobs,
    ...o.mask ? { mask: o.mask } : {},
    ratio: plan.pixelRatio,
    onLost
  });
  return handle;
}

// lab/cap-map/web-c/bg-liquid/entry.ts
var lab = { handles: {}, masks: {}, errors: [], ready: Promise.resolve() };
window.__liquid = lab;
async function mountOne(id, kind, svg) {
  const host = document.getElementById(id);
  const env = detectEnv();
  let mask;
  if (svg) {
    const w = Math.min(1280, Math.max(240, host.clientWidth));
    const h = Math.max(120, host.clientHeight);
    const text = await (await fetch(svg)).text();
    mask = await maskFromSvg(text, w, h);
    lab.masks[id] = mask;
  }
  lab.handles[id] = mountBgLiquid(host, env, {
    kind,
    ...mask ? { mask } : {}
  });
}
lab.ready = (async () => {
  try {
    await mountOne("metaballs", "metaballs");
    await mountOne("ferro", "ferro");
    await mountOne("metal-en", "metal", "wordmark-en.svg");
    await mountOne("metal-ar", "metal", "wordmark-ar.svg");
  } catch (e) {
    lab.errors.push(String(e));
  }
})();
window.addEventListener("error", (e) => lab.errors.push(e.message));
