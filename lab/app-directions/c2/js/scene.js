/* The orbit scene: space, the brand core, five service rings. Rings
   show live state (stage, five-concept progress, rounds, countdown),
   rotate slowly and expand when state changes. Camera pushes in on
   every screen change. */
import * as THREE from "../vendor/three.module.min.js";
import { Spring, onTick, easeOut, REDUCED, clock } from "./anim.js";
import * as S from "./shaders.js";

const RADII = [1.3, 1.8, 2.3, 2.8, 3.3];
const TILT = -1.12;
const state = { dir: 1, phone: false, focus: -1, push: 1 };
let renderer,
  scene,
  camera,
  sys,
  bgMat,
  rings = [],
  core,
  canvas;
const dist = new Spring(12.8),
  elev = new Spring(0.34),
  azim = new Spring(0);
const fade = [0, 1, 2, 3, 4].map(() => new Spring(1));
const grow = [0, 1, 2, 3, 4].map(() => new Spring(1));
const lookY = new Spring(0);
const pointer = { x: 0, y: 0 };
let push0 = 0,
  pushT = 1;

function ringMats(R, i) {
  const u = {
    uTime: { value: 0 },
    uSeg: { value: 1 },
    uInv: { value: 0 },
    uLit: { value: new Float32Array(8) },
    uDim: { value: 1 },
    uGlow: { value: 0.5 },
  };
  const line = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: S.RING_VERT,
    fragmentShader: S.RING_FRAG,
    transparent: true,
    depthWrite: false,
  });
  const glow = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: S.RING_VERT,
    fragmentShader: S.GLOW_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const g1 = new THREE.TorusGeometry(R, 0.0085, 6, 240);
  const g2 = new THREE.TorusGeometry(R, 0.05, 6, 240);
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(g1, line), new THREE.Mesh(g2, glow));
  grp.userData = { u, speed: (i % 2 ? -1 : 1) * (0.05 - i * 0.006) };
  return grp;
}

export function init(cv) {
  canvas = cv;
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    (bgMat = new THREE.ShaderMaterial({
      vertexShader: S.BG_VERT,
      fragmentShader: S.BG_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uRes: { value: new THREE.Vector2(1, 1) },
        uShift: { value: 0 },
        uTime: { value: 0 },
      },
    })),
  );
  bg.frustumCulled = false;
  bg.renderOrder = -10;
  scene.add(bg);
  sys = new THREE.Group();
  sys.rotation.x = TILT + Math.PI / 2;
  scene.add(sys);
  RADII.forEach((R, i) => {
    const r = ringMats(R, i);
    rings.push(r);
    sys.add(r);
  });
  core = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 48, 32),
    new THREE.ShaderMaterial({
      vertexShader: S.CORE_VERT,
      fragmentShader: S.CORE_FRAG,
      uniforms: { uTime: { value: 0 } },
    }),
  );
  scene.add(core);
  addEventListener("pointermove", (e) => {
    pointer.x = e.clientX / innerWidth - 0.5;
    pointer.y = e.clientY / innerHeight - 0.5;
  });
  addEventListener("resize", resize);
  resize();
  onTick((dt) => update(dt));
}

export function resize() {
  const w = innerWidth,
    h = innerHeight;
  state.phone = w <= 720;
  const dpr = Math.min(devicePixelRatio || 1, state.phone ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const dx = state.phone ? 0 : (480 + 48) / 2;
  const dy = state.phone ? h * 0.2 : 0;
  camera.setViewOffset(w, h, -state.dir * dx, dy, w, h);
  bgMat.uniforms.uRes.value.set(w, h);
  bgMat.uniforms.uShift.value = (state.dir * dx) / w;
  camera.fov = state.phone ? 40 : 30;
  camera.updateProjectionMatrix();
}

/** dir: 1 for LTR (panel on the left), -1 for RTL (panel on the right). */
export function setDir(d) {
  state.dir = d;
  if (renderer) resize();
}

/** Camera for a view: focus = -1 system view, 0..4 inside that orbit. */
export function setView(focus, o = {}) {
  state.focus = focus;
  const phone = state.phone;
  if (focus < 0) {
    dist.set(phone ? 19 : 12.8);
    elev.set(0.34);
    lookY.set(0);
  } else {
    dist.set((phone ? 13 : 5.4) + RADII[focus] * (phone ? 1.5 : 0.9));
    elev.set(0.2);
    lookY.set(0);
  }
  azim.set(o.azim || 0);
  fade.forEach((f, i) => f.set(focus < 0 || i === focus ? 1 : 0.18));
  push0 = REDUCED ? 1 : 0;
  pushT = push0;
}

/** Live state for one ring: segments (1..8) and fill 0..1 for each. */
export function setRing(i, o) {
  const u = rings[i].userData.u;
  u.uSeg.value = o.seg || 1;
  u.uInv.value = o.inv ? 1 : 0;
  const lit = o.lit || [0];
  for (let k = 0; k < 8; k++) u.uLit.value[k] = lit[k] || 0;
  if (o.expand) {
    grow[i].x = 1.045;
    grow[i].v = 0.7;
  }
}

export function project(i, ang = 0.5) {
  const R = RADII[i] * grow[i].x;
  const v = new THREE.Vector3(
    Math.cos(ang * Math.PI * 2) * R,
    Math.sin(ang * Math.PI * 2) * R,
    0,
  );
  rings[i].localToWorld(v);
  v.project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * innerWidth,
    y: (-v.y * 0.5 + 0.5) * innerHeight,
  };
}

function update(dt) {
  const t = clock.t;
  if (pushT < 1) pushT = Math.min(1, pushT + dt / 0.42);
  const k = 1 + (1 - easeOut(pushT)) * 0.16;
  const az = azim.x + (REDUCED ? 0 : pointer.x * 0.1);
  const el = elev.x + (REDUCED ? 0 : pointer.y * 0.04);
  const d = dist.x * k;
  camera.position.set(
    Math.sin(az) * Math.cos(el) * d,
    Math.sin(el) * d,
    Math.cos(az) * Math.cos(el) * d,
  );
  camera.lookAt(0, lookY.x, 0);
  rings.forEach((r, i) => {
    r.rotation.z += REDUCED ? 0 : r.userData.speed * dt;
    const u = r.userData.u;
    u.uTime.value = t;
    u.uDim.value = fade[i].x;
    u.uGlow.value = 0.5 + 0.5 * (state.focus === i);
    r.scale.setScalar(grow[i].x);
    grow[i].to = 1;
  });
  core.material.uniforms.uTime.value = t;
  bgMat.uniforms.uTime.value = t;
}

export function render() {
  renderer.render(scene, camera);
}
export function stats() {
  return renderer.info.render;
}
