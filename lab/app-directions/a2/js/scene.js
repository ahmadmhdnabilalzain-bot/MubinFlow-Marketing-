// The space: a dark void with an amber rim light, and the order's rings.
// Real-time WebGL (three.js, bundled in vendor/). Six draw calls.
import * as THREE from '../vendor/three.module.min.js';
import { Spring, reduced } from './motion.js';

const BG_FRAG = `
uniform vec2 uRes; uniform vec2 uGlow; uniform float uWarm;
uniform sampler2D uTex; uniform vec2 uTexSize; uniform vec2 uOff;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
  vec3 c = vec3(.031,.031,.039);
  float ia = uTexSize.x / uTexSize.y;
  vec2 tuv = (uv - .5) * vec2(min(1., asp / ia), min(1., ia / asp));
  tuv = tuv * .94 + .5 + uOff;
  vec3 plate = texture2D(uTex, tuv).rgb;
  plate *= smoothstep(1.25, .35, length((uv - .5) * vec2(asp * .55, 1.)));
  c = mix(c, plate * 1.05, uTexSize.x > 1. ? .92 : 0.);
  c += vec3(.03,.045,.062) *
    smoothstep(1.1,.0,length((uv-vec2(.35,1.1))*vec2(asp*.7,1.)));
  c += vec3(.02,.03,.04) *
    smoothstep(.9,.0,length((uv-vec2(1.,.55))*vec2(asp*.6,1.)));
  vec2 g = (uv - uGlow) * vec2(asp*.9, 2.6);
  c += vec3(.97,.62,.2) * uWarm * .15 * exp(-pow(length(g)*2.4,2.));
  c += vec3(.97,.79,.28) * uWarm * .035 * exp(-pow(length(g)*1.2,2.));
  c += (h(gl_FragCoord.xy) + h(gl_FragCoord.xy+7.1) - 1.) / 255. * 1.6;
  gl_FragColor = vec4(c,1.);
}`;

const RING_FRAG = `
uniform float uProg, uSegs, uGlide, uDir, uAlpha, uW, uDash;
uniform vec3 uGold, uSlate, uPaper;
varying vec2 vP;
void main(){
  float r = length(vP);
  float v = (r - (1. - uW)) / (2. * uW);
  float a = fract(.25 - atan(vP.y, vP.x) / 6.28318);
  if (uDir < 0.) a = 1. - a;
  float line = exp(-pow((v - .5) * 12., 2.));
  float glow = exp(-pow((v - .5) * 3.6, 2.)) * .22;
  float tick = 1.;
  if (uSegs > 0.) tick = smoothstep(.0,.02,fract(a*uSegs)) *
    (1.-smoothstep(.9,.93,fract(a*uSegs)));
  if (uDash > 0.) tick = step(.5, fract(a * uDash));
  float lit = step(a, uProg);
  float head = exp(-pow((a - uProg) * 46., 2.)) * step(.001, uProg);
  float d = abs(a - uGlide); d = min(d, 1. - d);
  float sheen = exp(-pow(d * 9., 2.));
  vec3 base = uSlate * (line * .55 + glow * .4) * tick;
  vec3 gold = uGold * (line * 1.25 + glow * 1.4) * lit * tick;
  vec3 hd = uGold * head * (line * 2.2 + glow * 5.);
  vec3 sh = mix(uPaper, uGold, .35) * sheen * line * .9;
  vec3 col = (base + gold + hd + sh) * uAlpha;
  gl_FragColor = vec4(col, min(1., max(col.r, max(col.g, col.b))));
}`;

const VERT = 'varying vec2 vP; void main(){ vP = position.xy;'
  + ' gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }';
const BG_VERT = 'void main(){ gl_Position = vec4(position.xy,0.,1.); }';

const RINGS = [
  { k: 1.0, segs: 7, w: .05, spin: .035, key: 'stage' },
  { k: .8, segs: 5, w: .05, spin: -.05, key: 'concepts' },
  { k: .62, segs: 2, w: .055, spin: .07, key: 'rounds' },
  { k: .46, segs: 0, w: .06, spin: -.09, key: 'clock' },
  { k: 1.22, segs: 0, w: .012, spin: .02, key: null, dash: 90 },
];

export function createScene(canvas, ringCanvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true,
    powerPreference: 'high-performance' });
  const narrow = innerWidth < 700;
  // Calm: reduced motion or a low-power device gets a still scene that
  // only redraws on a change. Hidden tabs draw nothing.
  const reducedMotion = reduced;
  const calm = reducedMotion || navigator.connection?.saveData
    || (navigator.hardwareConcurrency || 8) <= 2;
  let hidden = document.hidden;
  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden; });
  gl.setPixelRatio(Math.min(Math.min(devicePixelRatio || 1, 2),
    narrow ? 1 : 1.75));
  const gl2 = new THREE.WebGLRenderer({ canvas: ringCanvas, alpha: true,
    antialias: true, premultipliedAlpha: true });
  gl2.setPixelRatio(gl.getPixelRatio()); gl2.setClearColor(0, 0);
  const scene = new THREE.Scene(), scene2 = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 10, 6000);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: BG_VERT,
      fragmentShader: BG_FRAG, depthTest: false, depthWrite: false,
      uniforms: { uRes: { value: new THREE.Vector2(1, 1) },
        uGlow: { value: new THREE.Vector2(.5, .12) },
        uWarm: { value: .35 }, uTex: { value: null },
        uTexSize: { value: new THREE.Vector2(1, 1) },
        uOff: { value: new THREE.Vector2(0, 0) } } }));
  new THREE.TextureLoader().load('assets/art/plate.jpg', (tx) => {
    tx.colorSpace = THREE.NoColorSpace;
    tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false;
    const u = bg.material.uniforms;
    u.uTex.value = tx; u.uTexSize.value.set(tx.image.width, tx.image.height);
    dirty = true; bgDirty = true;
  });
  bg.frustumCulled = false; bg.renderOrder = -1;
  scene.add(bg);
  const group = new THREE.Group();
  scene2.add(group);
  const geo = new THREE.RingGeometry(.9, 1.1, 192, 1);
  const rings = RINGS.map((d) => {
    const w = d.w;
    const g = new THREE.RingGeometry(1 - w, 1 + w, 192, 1);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: RING_FRAG, transparent: true,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneFactor, depthWrite: false, depthTest: false,
      uniforms: { uProg: { value: 0 }, uSegs: { value: d.segs },
        uGlide: { value: 0 }, uDir: { value: 1 }, uAlpha: { value: 1 },
        uW: { value: w }, uDash: { value: d.dash || 0 },
        uGold: { value: new THREE.Color(0xf7c948).multiplyScalar(1) },
        uSlate: { value: new THREE.Color(0xaeb7c4) },
        uPaper: { value: new THREE.Color(0xf4f6f8) } } }));
    m.frustumCulled = false;
    group.add(m);
    return { d, m, p: new Spring(0), a: new Spring(1) };
  });
  geo.dispose();

  const pos = { x: new Spring(0), y: new Spring(0), s: new Spring(1) };
  const grow = new Spring(1);
  const tilt = { x: new Spring(0), y: new Spring(0) };
  let W = 1, H = 1, z0 = 1, push = 0, pushAt = -1, t = 0;
  let dirty = true, dir = 1, shown = true, bgDirty = true;
  const state = { stage: 0, concepts: 0, rounds: 0, clock: 0 };

  function resize() {
    W = innerWidth; H = innerHeight;
    gl.setSize(W, H, false); gl2.setSize(W, H, false);
    cam.aspect = W / H;
    z0 = (H / 2) / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    cam.position.set(0, 0, z0);
    cam.updateProjectionMatrix();
    bg.material.uniforms.uRes.value.set(canvas.width, canvas.height);
    dirty = true; bgDirty = true;
  }
  addEventListener('resize', resize);
  resize();

  function api() {}
  api.setState = (s) => {
    const prev = JSON.stringify(state);
    Object.assign(state, s);
    rings.forEach((r) => { if (r.d.key) r.p.set(state[r.d.key]); });
    if (prev !== JSON.stringify(state)) grow.kick(7);
    dirty = true;
  };
  /** Place the rings on a DOM rect (pixels, top-left origin). */
  api.anchor = (rect, scale = .46, ghost = false, glow) => {
    if (!rect) { shown = false; rings.forEach((r) => r.a.set(0)); return; }
    shown = true; rings.forEach((r) => r.a.set(ghost ? .1 : 1));
    pos.x.set(rect.left + rect.width / 2 - W / 2);
    pos.y.set(H / 2 - (rect.top + rect.height / 2));
    pos.s.set(Math.min(rect.width, rect.height) * scale);
    if (glow) bg.material.uniforms.uGlow.value.set(glow[0], glow[1]);
    dirty = true; bgDirty = true;
  };
  api.dir = (d) => { dir = d; rings.forEach((r) => {
    r.m.material.uniforms.uDir.value = d; }); };
  /** Camera push-in, 300 ms ease-out, on every screen change. */
  api.push = () => { if (!calm) { push = 1; pushAt = t; } };
  api.look = (nx, ny) => {
    tilt.x.set(-ny * .06); tilt.y.set(nx * .08);
    bg.material.uniforms.uOff.value.set(-nx * .012, ny * .008);
    dirty = true; bgDirty = true;
  };
  api.edge = () => (t * .6) % (Math.PI * 2);
  api.snap = () => {
    [pos.x, pos.y, pos.s].forEach((s) => s.snap(s.t));
    rings.forEach((r) => { r.p.snap(r.p.t); r.a.snap(r.a.t); });
  };

  function update(time, dt) {
    if (hidden) return;
    t = time;
    const camT = pushAt >= 0 ? Math.min(1, (t - pushAt) / .3) : 1;
    const ease = 1 - Math.pow(1 - camT, 3);
    push = pushAt >= 0 ? 1 - ease : 0;
    cam.position.z = z0 * (1 + .12 * push);
    cam.updateProjectionMatrix();
    let moving = camT < 1 || !calm;
    [pos.x, pos.y, pos.s, grow, tilt.x, tilt.y].forEach((s) => {
      s.step(dt); if (!s.rest) moving = true; });
    group.position.set(pos.x.x, pos.y.x, 0);
    const g = pos.s.x * Math.max(.2, grow.x);
    group.scale.set(g, g, 1);
    group.rotation.set(tilt.x.x, tilt.y.x, 0);
    rings.forEach((r, i) => {
      r.p.step(dt); r.a.step(dt);
      if (!r.p.rest || !r.a.rest) moving = true;
      const u = r.m.material.uniforms;
      const rad = r.d.k * (1 + (1 - r.a.x) * -.3);
      r.m.scale.set(rad, rad, 1);
      if (!calm) r.m.rotation.z += r.d.spin * dt * dir;
      u.uProg.value = r.d.key ? Math.max(0, Math.min(1, r.p.x)) : 0;
      u.uGlide.value = calm ? .3 + i * .1 : (t * .1 + i * .17) % 1;
      u.uAlpha.value = Math.max(0, Math.min(1, r.a.x)) * (shown ? 1 : 0);
    });
    if (moving || dirty) {
      // The backdrop only redraws when it changed; the rings every frame.
      if (bgDirty) { gl.render(scene, cam); bgDirty = false; }
      gl2.render(scene2, cam); dirty = false;
    }
  }
  api.update = update;
  api.renderOnce = () => { dirty = true; update(t, 0.0001); };
  api.stats = () => ({ calls: gl.info.render.calls,
    tris: gl.info.render.triangles });
  return api;
}
