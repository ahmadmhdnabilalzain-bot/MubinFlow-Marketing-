// The space: ink backdrop, holographic state rings, drifting dust.
import { WebGLRenderer, Scene, PerspectiveCamera, Mesh, Group, Points,
  PlaneGeometry, BufferGeometry, BufferAttribute, ShaderMaterial,
  PointsMaterial, AdditiveBlending, Color, Vector2, Vector4 } from 'three';

const MF = window.MF;
const VERT = 'varying vec2 vUv;void main(){vUv=uv;'
  + 'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const HASH = 'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))'
  + '*43758.5453);}';
const RING = HASH + `
varying vec2 vUv;
uniform float uT,uProg,uSeg,uOn,uSpin;
const float TAU=6.2831853;
void main(){
  vec2 p=(vUv-.5)*2.;float r=length(p);
  float f=fract(.25-atan(p.y,p.x)/TAU);
  float d=abs(r-.82);
  float line=smoothstep(.0045,.0,d);
  float halo=exp(-d*26.)*.8;
  float g=fract(f*uSeg);
  float notch=smoothstep(0.,.014,g)*smoothstep(0.,.014,1.-g);
  float done=smoothstep(uProg+.003,uProg-.003,f);
  vec3 slate=vec3(.357,.392,.443),paper=vec3(.957,.965,.973);
  vec3 gold=vec3(.969,.788,.282);
  float gl=pow(max(0.,cos((f-uT*uSpin)*TAU)),26.);
  float ge=pow(max(0.,cos((f-uT*uSpin-.012)*TAU)),70.);
  vec3 col=mix(slate*1.05,gold,done);
  col=mix(col,paper,gl*.7)+gold*ge*.5;
  float a=(line*notch*(.65+.35*done)+halo*notch*(.2+.6*done))*uOn;
  float t2=abs(r-.7);
  float tick=step(.5,fract((f+uT*uSpin*.5)*90.))*smoothstep(.006,.0,t2)*.5;
  a+=tick*(.5+gl)*uOn*.3;
  vec2 np=vec2(sin(uProg*TAU),cos(uProg*TAU))*.82;
  float nd=length(p-np);
  float node=(exp(-nd*nd*2400.)+exp(-nd*16.)*.32)*step(.002,uProg)*uOn;
  col+=gold*node;a+=node;
  a+=(h(gl_FragCoord.xy)-.5)/255.;
  gl_FragColor=vec4(col*a,a);
}`;
const BACK = HASH + `
varying vec2 vUv;uniform vec2 uC;uniform float uGlow,uRim,uA;
uniform vec4 uP;
float sdb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;
  return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
  vec2 u=vUv;vec3 c=vec3(.031,.031,.039);
  c+=vec3(.97,.79,.28)*exp(-length((u-vec2(uC.x,.04))*vec2(1.,2.1))*2.6)
    *.17*uGlow;
  c+=vec3(.0627,.0824,.1098)*exp(-length((u-vec2(.5,1.1))*vec2(.8,1.))*1.7)*1.6;
  c+=vec3(.0627,.0824,.1098)*exp(-length((u-uC)*vec2(1.,1.4))*3.)*1.1;
  // warm rim light behind and below the panel, and a pool on the plinth
  vec2 q=(u-uP.xy)*vec2(uA,1.);
  float d=sdb(q,uP.zw*vec2(uA,1.),.05);
  float below=smoothstep(.35,-.55,u.y-(uP.y-uP.w));
  vec3 amb=vec3(.97,.66,.22);
  c+=amb*exp(-max(d,0.)*16.)*(.12+.5*below)*uRim*step(0.,d);
  vec2 pc=vec2(uP.x,uP.y-uP.w-.03);
  c+=amb*exp(-length((u-pc)*vec2(uA*.55,3.2))*3.4)*.34*uRim;
  c+=amb*exp(-abs(u.y-(uP.y-uP.w-.05))*60.)*.05*uRim*exp(-abs(u.x-uP.x)*uA*2.2);
  c*=1.-.45*smoothstep(.55,1.15,length((u-.5)*vec2(1.,1.1)));
  c+=(h(gl_FragCoord.xy)-.5)/70.;
  gl_FragColor=vec4(c,1.);
}`;

let R, S, cam, rings = [], back, dust, W = 4, H = 2.5, aspect = 1.6;
let camZ = 7, shown = false, focus = [.5, .5], pointer = [0, 0];
const state = { prog: [0, 0, 0, 0], on: [1, 1, 1, 1], focus: [.5, .5] };
const sp = {};

function mkRing(seg, spin) {
  const m = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    vertexShader: VERT, fragmentShader: RING, transparent: true,
    blending: AdditiveBlending, depthWrite: false,
    uniforms: { uT: { value: 0 }, uProg: { value: 0 }, uSeg: { value: seg },
      uOn: { value: 1 }, uSpin: { value: spin } } }));
  return m;
}

function layout() {
  const w = innerWidth, h = innerHeight;
  aspect = w / h;
  if (back) back.material.uniforms.uA.value = aspect;
  cam.aspect = aspect; cam.updateProjectionMatrix();
  H = Math.tan(cam.fov * Math.PI / 360) * camZ; W = H * aspect;
  R.setSize(w, h, false);
  place();
}

function place() {
  dirty = true;
  const half = Math.tan(cam.fov * Math.PI / 360) * 7;
  const hw = half * aspect;
  const base = aspect < 1 ? hw * 1.15
    : Math.max(Math.min(hw * .7, half * 1.5), hw * .85);
  const fx = (state.focus[0] - .5) * 2 * hw;
  const fy = -(state.focus[1] - .5) * 2 * half;
  rings.forEach((r, i) => {
    const k = [1, .78, .58, .4][i] * (sp.scale ? sp.scale[i].x : 1);
    const sx = document.documentElement.dir === 'rtl' ? -1 : 1;
    r.scale.set(base * k * sx, base * k, base * k);
    r.position.set(fx, fy, i * -.05);
    r.rotation.x = -1.02 + (i % 2 ? .05 : 0);
  });
  back.material.uniforms.uC.value.set(state.focus[0], 1 - state.focus[1]);
}

let ema = 16, cut = 0;
const FIXED = new URLSearchParams(location.search).get('quality') === 'fixed';
function adapt(dt) {
  if (FIXED || MF.manual || !dt) return;
  ema += (dt * 1000 - ema) * .05;
  cut += dt;
  if (cut > 1.5 && ema > 22 && R.getPixelRatio() > 1) {
    R.setPixelRatio(Math.max(1, R.getPixelRatio() - .25)); cut = 0;
    R.setSize(innerWidth, innerHeight, false);
  }
}
// Budget: still when the page is hidden or off screen; a still frame only
// on change under prefers-reduced-motion.
const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
let hidden = false, dirty = true;
document.addEventListener('visibilitychange', () => {
  hidden = document.visibilityState === 'hidden'; dirty = true;
});
function render(dt, t) {
  if (hidden || (STILL && !dirty)) return;
  dirty = false;
  adapt(dt);
  rings.forEach((r) => { r.material.uniforms.uT.value = MF.reduced ? 0 : t; });
  const px = pointer[0] * .25, py = pointer[1] * .15;
  cam.position.set(px, py, camZ);
  cam.lookAt(0, 0, 0);
  if (!MF.reduced) dust.rotation.y += dt * .004;
  R.render(S, cam);
}

function init(canvas) {
  R = new WebGLRenderer({ canvas, antialias: true });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  R.setPixelRatio(innerWidth < 600 ? Math.min(dpr, 1.5) : dpr);
  R.setClearColor(new Color('#08080A'));
  S = new Scene();
  cam = new PerspectiveCamera(40, 1.6, .1, 60);
  const bg = new Scene();
  back = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;'
      + 'gl_Position=vec4(position.xy,.999,1.);}',
    fragmentShader: BACK, depthWrite: false, depthTest: false,
    uniforms: { uC: { value: new Vector2(.5, .5) }, uGlow: { value: 1 },
      uRim: { value: 0 }, uA: { value: 1.6 },
      uP: { value: new Vector4(.5, .5, .4, .3) } } }));
  back.renderOrder = -10; back.frustumCulled = false;
  S.add(back);
  const g = new Group(); S.add(g);
  [[5, .05], [5, -.035], [3, .08], [60, -.02]].forEach(([s, v]) => {
    const r = mkRing(s, v); rings.push(r); g.add(r);
  });
  const n = 520, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - .5) * 26;
    pos[i * 3 + 1] = (Math.random() - .5) * 16;
    pos[i * 3 + 2] = -Math.random() * 14;
  }
  const dg = new BufferGeometry();
  dg.setAttribute('position', new BufferAttribute(pos, 3));
  dust = new Points(dg, new PointsMaterial({ color: '#AEB7C4', size: .022,
    transparent: true, opacity: .45, depthWrite: false }));
  S.add(dust);
  sp.scale = rings.map((_, i) => MF.spring(1, () => place()));
  sp.cam = MF.spring(camZ, (v) => { camZ = v; });
  sp.fx = MF.spring(.5, (v) => { state.focus[0] = v; place(); });
  sp.fy = MF.spring(.5, (v) => { state.focus[1] = v; place(); });
  sp.prog = state.prog.map((_, i) => MF.spring(0, (v) => {
    rings[i].material.uniforms.uProg.value = Math.max(0, v);
  }));
  sp.on = state.on.map((_, i) => MF.spring(1, (v) => {
    onVal[i] = v; applyOn(i);
  }));
  addEventListener('resize', () => { dirty = true; layout(); });
  new IntersectionObserver((e) => { hidden = !e[0].isIntersecting; },
    {}).observe(canvas);
  addEventListener('pointermove', (e) => {
    if (innerWidth < 700) return;
    pointer = [(e.clientX / innerWidth - .5) * 2, -(e.clientY / innerHeight
      - .5) * 2];
  });
  layout();
  MF.onTick(render);
  render(0, 0);
}

// Set what the rings show. Values 0..1 except rounds (0..3).
let calmK = 1;
const onVal = [];
function applyOn(i) {
  const v = onVal[i] == null ? 1 : onVal[i];
  rings[i].material.uniforms.uOn.value =
    Math.max(0, Math.min(1, v)) * calmK;
}
function set(s) {
  dirty = true;
  if (s.calm != null) { calmK = s.calm; rings.forEach((_, i) => applyOn(i)); }
  const p = [s.stage / 5, s.concept / 5, s.rounds / 3, s.clock];
  p.forEach((v, i) => {
    if (v == null || isNaN(v)) return;
    if (Math.abs(sp.prog[i].to - v) > 1e-4) {
      sp.prog[i].go(v);
      sp.scale[i].set(1); sp.scale[i].go(1, 3.2);
    }
  });
  if (s.show) s.show.forEach((v, i) => sp.on[i].go(v ? 1 : 0));
  if (s.focus) { sp.fx.go(s.focus[0]); sp.fy.go(s.focus[1]); }
  if (s.glow != null) back.material.uniforms.uGlow.value = s.glow;
  const bu = back.material.uniforms;
  bu.uRim.value = s.panel ? 1 : 0;
  if (s.panel) bu.uP.value.set(...s.panel);
}
// Camera push-in: start a little back, settle to the working distance.
function push() { sp.cam.set(7.9); sp.cam.go(7); }

window.MFScene = { init, set, push, resize: layout };
