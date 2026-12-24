# Canvas 2D, SVG and WebGL with GLSL: drawing frames by hand

Read when a piece, or part of one, is drawn with the browser's own
drawing APIs: paths in Canvas 2D, strokes and filters in
SVG, a full-screen shader background or a shader transition in WebGL.
They need no library and no licence; they need a clock they do not own.

Verified: 2026-12-06, in Chromium with software graphics, seeked by
HyperFrames 0.10.15 (latest 0.10.42, read 2026-12-14 [S17800]) and
by a 30-line capture loop of my own [S52][S65]

Fits: a piece, or part of one, drawn with the browser's own drawing APIs:
Canvas 2D paths, SVG strokes and filters, a WebGL transition, for
lettering and figures, plus plain colour fields, gradients, wipes and
particles that move over a real picture and never form one. Backgrounds
made as pictures and objects are never drawn by code.

Not for: how a HyperFrames page is built (tool-hyperframes.md).
Remotion is not used.

**No picture is drawn by code.** The particle and background snippets
below show the method: particles only over a real picture, and the
background only as a plain gradient, never a scene.

## The one rule

The picture at time `t` is a pure function of `t`: one `renderAt(t)`
that clears and draws everything. No `requestAnimationFrame` loop, no
timer, no `Date.now()`, no unseeded `Math.random()`. Randomness comes
from a seeded generator (mulberry32); animation from the argument.
A host (HyperFrames) calls `renderAt` on its `hf-seek` event; a capture
loop calls it itself.

## What was proved

One page, four bands, 4 s, 1080 x 1920: a Canvas 2D band (80 seeded
particles drifting, a sine path), an SVG band (a path drawing itself,
a dot riding it by `getPointAtLength`, a blur filter breathing), a GLSL
background (domain-warped noise colour, `u_time`), and a GLSL transition
(photograph to a card, warp, mix and grain, `p` from 0 to 1).

- HyperFrames: 19 s for 120 frames; two renders had the same bytes.
- Own capture loop (below): 21 s; two renders had the same bytes; the
  file carries BT.709 tags.
- Arabic: Canvas 2D text with `ctx.direction = 'rtl'` and a loaded font
  was shaped and ordered correctly; SVG text needs `direction="rtl"` and
  a font file; a WebGL surface gets Arabic as a texture drawn on a 2D
  canvas first (three and Pixi: [tool-motion-libraries.md]
  (tool-motion-libraries.md)). Never one box or one texture per letter:
  joining breaks.

## Canvas 2D, SVG: the shape of the code

```
const c2 = document.getElementById("c2d").getContext("2d");
function draw2d(t) {
  c2.clearRect(0, 0, 1080, 480);
  for (const p of P) {                       // P: seeded, built once
    const x = (p.x + p.s * t) % 1080;
    const y = p.y + Math.sin(t * 2 + p.x) * 12;
    c2.beginPath(); c2.arc(x, y, p.rad, 0, 6.2832); c2.fill();
  }
}
const pth = document.getElementById("pth");   // SVG path
const L = pth.getTotalLength();
pth.setAttribute("stroke-dasharray", L);
function drawSvg(t) {
  const e = 1 - Math.pow(1 - Math.min(1, t / 2.5), 3);
  pth.setAttribute("stroke-dashoffset", L * (1 - e));
  const pt = pth.getPointAtLength(L * e);
  dot.setAttribute("cx", pt.x); dot.setAttribute("cy", pt.y);
}
window.addEventListener("hf-seek", (e) => {
  draw2d(e.detail.time); drawSvg(e.detail.time); });
```

Do not use SMIL (`<animate>`), CSS `@keyframes` on SVG, or
`element.animate` without a host that seeks them: they run on the
page's clock.

## WebGL with GLSL: a helper, a background, a transition

A full-screen triangle, one program, uniforms from `t`:

```
function gl(id, frag, textures) {
  const cv = document.getElementById(id);
  const g = cv.getContext("webgl", { preserveDrawingBuffer: true,
    antialias: false });
  const vs = "attribute vec2 a;varying vec2 uv;void main(){" +
    "uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
  const pr = g.createProgram();
  for (const [type, src] of [[g.VERTEX_SHADER, vs],
      [g.FRAGMENT_SHADER, frag]]) {
    const s = g.createShader(type); g.shaderSource(s, src);
    g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS))
      throw new Error(g.getShaderInfoLog(s));
    g.attachShader(pr, s);
  }
  g.linkProgram(pr); g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]),
    g.STATIC_DRAW);
  const loc = g.getAttribLocation(pr, "a");
  g.enableVertexAttribArray(loc);
  g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
  (textures || []).forEach((src, i) => {         // canvases or images
    g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D,
      g.createTexture());
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR],
        [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S,
        g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]])
      g.texParameteri(g.TEXTURE_2D, k, v);
    g.uniform1i(g.getUniformLocation(pr, "t" + i), i);
  });
  g.viewport(0, 0, cv.width, cv.height);
  return { draw(u) {
    for (const k in u) g.uniform1f(g.getUniformLocation(pr, k), u[k]);
    g.drawArrays(g.TRIANGLES, 0, 3); } };
}
```

Background fragment shader (colour from two noise octaves, a little
grain; `u_time` is the seek time):

```
precision highp float; varying vec2 uv; uniform float u_time;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),
            mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=uv*vec2(2.25,1.)*3.;
 float a=n(p+vec2(u_time*.4,0.)); float b=n(p*1.7+a*2.+u_time*.3);
 vec3 c=mix(vec3(.06,.10,.18),vec3(.95,.62,.10),smoothstep(.25,.85,b));
 c+=.06*(h(uv*900.+u_time)-.5);
 gl_FragColor=vec4(c,1.);}
```

Transition fragment shader (two textures `t0`, `t1`; `p` is progress):

```
precision highp float; varying vec2 uv;
uniform sampler2D t0; uniform sampler2D t1; uniform float p;
float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){ vec2 f=vec2(uv.x,1.-uv.y);
 float x=smoothstep(0.,1.,p*2.-1.+f.x);          // sweep with a soft edge
 vec4 a=texture2D(t0,(f-.5)*(1.-x*.5)+.5);       // outgoing shrinks away
 vec4 b=texture2D(t1,(f-.5)*(.5+x*.5)+.5);       // incoming grows in
 vec4 c=mix(a,b,x); c.rgb+=.05*(h(f*900.+p)-.5)*sin(x*3.1416);
 gl_FragColor=vec4(c.rgb,1.);}
```

`gl-transitions` (a library of transition shaders, MIT or BSD per file
by the lead's note, [unverified] here) compiled and drew 29 of its 482
shaders byte-identically in the survey [S66]; the two above are my own,
so nothing is borrowed. Both compiled and drew under software graphics
(SwiftShader), twice with the same bytes. The grain is a hash of position and
`p`, not a random
call, so it does not shimmer between renders.

## A capture loop with no framework (30 lines)

For a page that is already a pure function of `t`, Playwright and FFmpeg
are a renderer. The proved loop (`node capture.cjs out.mp4`, with the
page served by `python3 -m http.server 9200`):

```
const {chromium} = require('playwright');
const {spawn} = require('child_process');
const FPS = 30, SECONDS = 4, W = 1080, H = 1920;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: W, height: H}});
  await p.goto('http://127.0.0.1:9200/page.html');
  await p.evaluate(() => Promise.all(Object.values(window.__hf.buildReady)));
  await p.evaluate(() => document.fonts.ready);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f',
    'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264',
    '-crf', '14', '-pix_fmt', 'yuv420p', '-vf',
    'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range',
    'tv', process.argv[2] || 'out.mp4'],
    {stdio: ['pipe', 'inherit', 'inherit']});
  for (let n = 0; n < FPS * SECONDS; n++) {
    await p.evaluate((t) => window.renderAt(t), n / FPS);   // set the clock
    const png = await p.screenshot({type: 'png'});
    if (!ff.stdin.write(png))
      await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await b.close();
})();
```

The page sets `window.renderAt = renderAt` and `window.__hf.buildReady`
(promises for fonts, images, shader compiles). Sound is added afterwards
in FFmpeg ([tool-ffmpeg-assembly.md](tool-ffmpeg-assembly.md)).

## What makes the output look expensive or cheap here

Measured on these drawing APIs; the method for each test is the rig in
the research note (`docs/research/s3-toolbox.md`).

- **Anti-aliasing.** WebGL contexts made with `antialias: false` show
  stair-stepped edges (a thin rotating bar had 5 intermediate grey
  levels along its edge); with `antialias: true` (multisampling) 29;
  with a 2x pixel ratio and the page downscaled 114, and the edge looked
  clean at 8x zoom. Raw WebGL contexts and three's renderer both start
  with it off (the helper above says so): turn it on, and for hairlines
  and small text use the 2x pixel ratio. Canvas 2D at 1x drew a 2 px
  diagonal line with 48 levels and looked soft; drawn at 2x (`canvas.width = 2 *
  css`, `ctx.scale(2, 2)`)
  and downscaled, 114 levels and a crisper line. Circles and text changed
  little (200 against 203, 194 against 207) [S65].
- **Sub-frame motion blur.** None of these APIs blurs by itself.
  Render the page at several times inside the shutter and average:
  draw `renderAt(t + offset)` for `offset` spread over
  `shutter / FPS` (shutter 0.5 for a 180 degree shutter) into one 2D
  canvas with `globalAlpha = 1 / (i + 1)` (a running average). Too
  few samples show copies, not blur: with 2 averaged samples a 106 px
  smear was two ghost edges; with 4 it was nearly smooth ([S65]); a
  working rule is one sample per 4 px of smear [judgment]. Cost is
  linear in samples; see
  [tool-motion-libraries.md](tool-motion-libraries.md) for the three
  result with 4 samples.
- **Easing and overlap.** A hand-written `renderAt` is where easing
  lives: `e = 1 - Math.pow(1 - u, 3)` is the same curve as GSAP's
  `power3.out`; stagger by starting each element's `u` a fixed number of
  frames later. Linear motion reads as mechanical (constant 60 px a frame
  in the test); an ease-out starts at 212 px a frame and settles over
  about eight frames.
- **Colour management.** A capture loop writes whatever FFmpeg is told:
  without the `scale=out_color_matrix=bt709` and the four tags above the
  file is converted with BT.601 and untagged ([tool-ffmpeg-assembly.md]
  (tool-ffmpeg-assembly.md) has the measured shift). WebGL output is
  sRGB; do not tone-map a flat graphic [judgment].
- **Frame pacing.** The loop writes frame `n` at `n / FPS`: constant
  frame rate by construction, 120 frames for 4 s. Render at the delivery
  rate: a 24 fps render converted to 30 repeated every fifth frame.

## Failure modes met

- A page opened from `file://`: `Tainted canvases may not be loaded` on
  the first WebGL texture. Serve the page over local HTTP.
- Canvas text drawn before the font had loaded: the card text came out in
  a serif fallback in my loop (HyperFrames hid it by luck); draw canvas
  text only after `await document.fonts.load('700 120px Name')`.
- `preserveDrawingBuffer: true` is needed for capture on a WebGL canvas
  that is read after the frame is drawn.
- Several WebGL contexts on one page rendered fine here (two); count
  them on a heavier page.

## Checks on the output

Frames at three times per band; no black canvas (a context that did not
start or a shader that did not compile: the compile log is thrown);
Arabic joined and ordered; two renders compared by checksum.

## Choosing

- Canvas 2D, SVG or WebGL: SVG for lettering and bars that need crisp
  edges, masks and path draws; Canvas 2D for particles over a real
  picture; WebGL with GLSL for a plain gradient field, a displacement
  of a real picture or a shader transition. Do not reach for WebGL for
  something an SVG filter does in ten lines.
- Hand-drawn or library: a hand-written `renderAt(t)` when determinism
  matters and the effect is small; three or PixiJS ([tool-motion-
  libraries.md](tool-motion-libraries.md)) when the scene needs
  lights on 3D lettering or hundreds of particles.
- Live page or render: on a live page the same drawing needs a frame
  budget (about 16 ms at 60 fps) and a pause when off screen and under
  reduced motion; in a render the only budget is time to finish.
  [judgment]
- Shader gradient or video loop: a shader stays sharp at any size and
  weighs a few kilobytes; a video loop of the same look is simpler to
  guarantee on old phones. Code may make only the plain gradient; an
  abstract picture is generated or supplied.

Traps: `requestAnimationFrame` left in; random numbers without a seed;
a shader that compiles on one GPU and not another; filters on large
areas costing the frame budget.
