/* The orbit scene: space and five data rings, drawn by one shader on a
   full-screen plane. No 3D objects: each ring is a flat arc that shows a
   live state and is named in words by a label. The camera push-in is a
   300 ms zoom. Paused when the tab is hidden; pixel ratio capped at 2;
   a still frame under prefers-reduced-motion or on a low-power device. */
import * as THREE from "../vendor/three.module.min.js";
import { Spring, onTick, easeOut, REDUCED, clock } from "./anim.js";
import * as S from "./shaders.js";

const N = 5;
const FACTOR = [0.34, 0.52, 0.7, 0.86, 1];
const state = { dir: 1, phone: false, focus: -1 };
let renderer, scene, camera, mat, canvas, labels;
const zoom = new Spring(1);
const grow = FACTOR.map(() => new Spring(1));
const dim = FACTOR.map(() => new Spring(1));
const cx = new Spring(0);
const cy = new Spring(0);
const outer = new Spring(300);
const info = FACTOR.map(() => ({ seg: 1, inv: 0, lit: [0], text: "" }));
let pushT = 1;
let needs = true;

export function init(cv) {
  canvas = cv;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false,
    powerPreference: "high-performance" });
  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const lit = new Float32Array(8 * N);
  mat = new THREE.ShaderMaterial({
    vertexShader: S.BG_VERT, fragmentShader: S.BG_FRAG, depthTest: false,
    uniforms: { uRes: { value: new THREE.Vector2(1, 1) },
      uC: { value: new THREE.Vector2(0, 0) }, uTime: { value: 0 },
      uZoom: { value: 1 }, uOuter: { value: 300 }, uShift: { value: 0 },
      uF: { value: new Float32Array(FACTOR) },
      uGrow: { value: new Float32Array(N).fill(1) },
      uDim: { value: new Float32Array(N).fill(1) },
      uSeg: { value: new Float32Array(N).fill(1) },
      uInv: { value: new Float32Array(N) }, uLit: { value: lit },
      uDpr: { value: 1 } } });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  scene.add(quad);
  labels = document.getElementById("labels");
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => { needs = true; });
  resize();
  onTick((dt) => update(dt));
}

export function resize() {
  const w = innerWidth, h = innerHeight;
  state.phone = w <= 720;
  const cap = state.phone ? 1.5 : 2;
  const dpr = Math.min(Math.min(devicePixelRatio || 1, 2), cap);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  mat.uniforms.uRes.value.set(w * dpr, h * dpr);
  mat.uniforms.uDpr.value = dpr;
  const col = document.getElementById("col");
  const pw = state.phone ? 0 : (col ? col.offsetWidth : 480) + 96;
  const free = Math.max(w - pw, 240);
  const x = state.phone ? w / 2 : state.dir > 0 ? pw + free / 2 : free / 2;
  const y = state.phone ? h * 0.24 : h / 2;
  cx.set(x, true);
  cy.set(y, true);
  outer.set(state.phone ? w * 0.62 : Math.min(free * 0.5, h * 0.8), true);
  needs = true;
}

/** dir: 1 for LTR (panel on the left), -1 for RTL (panel on the right). */
export function setDir(d) {
  state.dir = d;
  if (renderer) resize();
}

/** Camera for a view: -1 is the system view, 0..4 pushes into an orbit. */
export function setView(focus) {
  state.focus = focus;
  info.forEach((r) => {
    r.text = "";
    r.lit = [0];
    r.seg = 1;
    r.inv = 0;
  });
  zoom.set(focus < 0 ? 1 : 1.55);
  dim.forEach((s, i) => s.set(focus < 0 || i === focus ? 1 : 0.22));
  pushT = REDUCED ? 1 : 0;
  needs = true;
}

/** Live state of one ring: segments, fill 0..1 each, and its label. */
export function setRing(i, o) {
  const r = info[i];
  if (o.seg) r.seg = o.seg;
  if (o.lit) r.lit = o.lit;
  r.inv = o.inv ? 1 : 0;
  if (o.label !== undefined) r.text = o.label;
  if (o.expand) { grow[i].x = 1.04; grow[i].v = 0.6; }
  needs = true;
  paintLabels();
}

function paintLabels() {
  if (!labels) return;
  FACTOR.forEach((_, i) => {
    let el = labels.children[i];
    if (!el) {
      el = document.createElement("span");
      el.className = "rlab fs1";
      labels.append(el);
    }
    el.textContent = info[i].text;
    el.hidden = !info[i].text;
  });
}

function place() {
  FACTOR.forEach((f, i) => {
    const el = labels && labels.children[i];
    if (!el || el.hidden) return;
    el.style.display = state.phone && state.focus < 0 ? "none" : "";
    const rx = outer.x * f * grow[i].x * zoom.x;
    const x = cx.x;
    const y = cy.x - rx * 0.5 - 10;
    el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    el.style.opacity = dim[i].x < 0.5 ? 0.35 : 1;
  });
}

function update(dt) {
  const u = mat.uniforms;
  if (pushT < 1) pushT = Math.min(1, pushT + dt / 0.3);
  const k = 1 + (1 - easeOut(pushT)) * 0.12;
  u.uZoom.value = zoom.x * k;
  u.uC.value.set(cx.x, cy.x);
  u.uOuter.value = outer.x;
  u.uTime.value = clock.t;
  FACTOR.forEach((_, i) => {
    u.uGrow.value[i] = grow[i].x;
    u.uDim.value[i] = dim[i].x;
    u.uSeg.value[i] = info[i].seg;
    u.uInv.value[i] = info[i].inv;
    for (let j = 0; j < 8; j++) u.uLit.value[i * 8 + j] = info[i].lit[j] || 0;
    grow[i].to = 1;
  });
  place();
  needs = true;
}

export function render() {
  if (document.hidden) return;
  if (REDUCED && !needs) return;
  renderer.render(scene, camera);
  needs = false;
}
export function stats() { return renderer.info.render; }
