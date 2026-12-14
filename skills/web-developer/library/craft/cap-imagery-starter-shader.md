# Imagery starter, part 2: shader and scripts

Verified: 2026-12-14

Companion to [part 1](cap-imagery-starter.md). Each slot is a canvas
that grades one generated photograph at runtime; a look is a row in
`looks.js`. No offline image tooling is needed.

## `src/looks.js`

```js
// A look is a set of shader uniforms. Add one by adding a row.
// lo/hi: levels (0..1). gamma: mid tone. mix: how far to the ramp.
// dot: halftone cell in CSS px (0 = off). grain: noise amount.
// reg: plate mis-registration in CSS px (riso).
export const LOOKS = {
  duotone: { lo: 0.03, hi: 0.97, gamma: 0.95, ramp: 'inkpaper',
    dot: 0, grain: 0.07, reg: 0 },
  accent: { lo: 0.03, hi: 0.97, gamma: 1.1, ramp: 'inkaccent',
    dot: 0, grain: 0.07, reg: 0 },
  riso: { lo: 0.04, hi: 0.96, gamma: 1.05, ramp: 'inkpaper',
    dot: 0, grain: 0.12, reg: 2.5 },
  halftone: { lo: 0.03, hi: 0.97, gamma: 1.0, ramp: 'inkpaper',
    dot: 6, grain: 0.05, reg: 0 },
};
```

## `src/shader.js`

```js
// Fragment shader for one image slot: crop to cover with a focal point,
// levels, two-colour ramp, optional halftone and plate shift, grain.
export const VERT = `attribute vec2 p;varying vec2 v;
void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;

export const FRAG = `precision mediump float;
varying vec2 v;uniform sampler2D tex;
uniform vec2 res,img,focus;uniform float lo,hi,gamma,dot_,grain,reg,seed;
uniform vec3 dark,light;
float h(vec2 p){return fract(sin(dot(p+seed,vec2(127.1,311.7)))*43758.5);}
vec2 cover(vec2 uv){float a=res.x/res.y,b=img.x/img.y;vec2 s=a>b?
vec2(1.,b/a):vec2(a/b,1.);return (uv-focus)*s+focus;}
float L(vec2 uv,float off){vec2 c=cover(uv)+vec2(off,0.)/res;
vec3 t=texture2D(tex,vec2(c.x,1.-c.y)).rgb;
return dot(t,vec3(.2126,.7152,.0722));}
void main(){
// Two plates, shifted apart, averaged: the ghosted edge of a riso print.
float l=reg>0.?.5*(L(v,reg)+L(v,-reg)):L(v,0.);
l=pow(clamp((l-lo)/(hi-lo),0.,1.),gamma);
if(dot_>0.){vec2 g=gl_FragCoord.xy;float a=.45;
vec2 u=vec2(g.x*cos(a)+g.y*sin(a),-g.x*sin(a)+g.y*cos(a))/dot_;
float d=length(u-floor(u+.5));l=step(d,sqrt(1.-l)*.62)>.5?0.:1.;}
vec3 c=mix(dark,light,l);
c+=(h(gl_FragCoord.xy)-.5)*grain;
gl_FragColor=vec4(c,1.);}`;
```

## `src/slot.js`

```js
// One image slot: a canvas that grades a generated photograph.
// Created when the slot nears the viewport, released when far away,
// so a long page never holds more than a few GL contexts.
import { VERT, FRAG } from './shader.js';
import { LOOKS } from './looks.js';

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

function program(gl) {
  const sh = (t, src) => {
    const s = gl.createShader(t);
    gl.shaderSource(s, src); gl.compileShader(s); return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'p');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  return p;
}

function upload(gl, image) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA,
    gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

// Grade `image` onto `canvas` with a look. Returns { draw, free }.
export function gradeInto(canvas, image, look, colours, focus, seed = 1) {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;
  const pr = program(gl);
  const tex = upload(gl, image);
  const u = (n) => gl.getUniformLocation(pr, n);
  const ramp = look.ramp === 'inkaccent'
    ? [colours.ink, colours.accent] : [colours.ink, colours.paper];
  gl.uniform3fv(u('dark'), rgb(ramp[0]));
  gl.uniform3fv(u('light'), rgb(ramp[1]));
  gl.uniform2f(u('img'), image.naturalWidth, image.naturalHeight);
  gl.uniform2f(u('focus'), focus[0], focus[1]);
  for (const k of ['lo', 'hi', 'gamma', 'grain', 'seed']) {
    gl.uniform1f(u(k), k === 'seed' ? seed : look[k]);
  }
  const draw = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u('res'), w, h);
    gl.uniform1f(u('dot_'), look.dot * dpr);
    gl.uniform1f(u('reg'), look.reg * dpr);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const free = () => {
    gl.deleteTexture(tex);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  return { draw, free };
}

export { LOOKS };
```

## `src/main.js`

```js
// Slots: <figure data-slot="hero"> becomes a graded photograph.
// Generated files live in assets/generated/; slots.json says which file
// and which look each slot gets. No file, no slot: the figure stays
// empty and is hidden, never filled with stand-in art.
import cfg from './slots.json';
import { gradeInto, LOOKS } from './slot.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const files = import.meta.glob('../assets/generated/*', {
  eager: true, query: '?url', import: 'default' });
const urlOf = (f) => files[`../assets/generated/${f}`];

function load(url) {
  return new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i); i.onerror = no; i.src = url;
  });
}

async function mount(fig) {
  const slot = cfg.slots[fig.dataset.slot];
  const url = slot && urlOf(slot.file);
  if (!url) { fig.hidden = true; return; }
  const canvas = fig.querySelector('canvas');
  const look = LOOKS[slot.look];
  const img = await load(url);
  const g = gradeInto(canvas, img, look, cfg.grade, slot.focus,
    fig.dataset.seed ? +fig.dataset.seed : 3);
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', slot.alt);
  if (!g) { fig.classList.add('css-look', slot.look); fig.prepend(img);
    img.alt = slot.alt; return; }
  g.draw();
  addEventListener('resize', () => g.draw());
  fig.classList.add('ready');
}

const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target); mount(e.target);
}), { rootMargin: '400px' });
document.querySelectorAll('[data-slot]').forEach((f) => io.observe(f));

// Scroll choreography: transform and opacity only; none if reduced.
if (!reduce) {
  document.documentElement.classList.add('rv');
  const rv = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); rv.unobserve(e.target);
  }), { threshold: 0.12 });
  document.querySelectorAll('[data-rv]').forEach((el, i) => {
    el.style.setProperty('--i', i % 3); rv.observe(el);
  });
  const par = [...document.querySelectorAll('[data-par]')];
  const tick = () => par.forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    const k = (r.top + r.height / 2 - innerHeight / 2) * el.dataset.par;
    el.style.translate = `0 ${k.toFixed(1)}px`;
  });
  addEventListener('scroll', () => requestAnimationFrame(tick),
    { passive: true });
  tick();
}
```

