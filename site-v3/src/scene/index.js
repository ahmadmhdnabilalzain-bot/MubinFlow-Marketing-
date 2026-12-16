// The live scene: a thread of light through eight rings.
import * as THREE from "three";
import { RoomEnvironment } from
  "three/examples/jsm/environments/RoomEnvironment.js";
import { COUNT, makeCurve, makeThread, nearestU, stationPoint }
  from "./thread.js";
import { loadStationSource, materials, dress } from "./station.js";
import { loadMark, markMesh } from "./mark.js";
import { sectionKeys, poseAt } from "./rig.js";
import { glowSprite, dust } from "./air.js";
import { EffectComposer } from
  "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from
  "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { wirePicking } from "./pick.js";

const LIVE = new Set([0, 1]);

export async function startScene(canvas, opts) {
  const { phone, quiet } = opts;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !phone,
    powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x0b0f14, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b0f14, phone ? 0.014 : 0.011);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  const camera = new THREE.PerspectiveCamera(phone ? 48 : 36, 1, 0.1, 400);

  const curve = makeCurve();
  const uLive = nearestU(curve, stationPoint(1)) + 0.03;
  const thread = makeThread(curve, uLive);
  scene.add(thread.mesh);
  const us = Array.from({ length: COUNT }, (_, i) =>
    nearestU(curve, stationPoint(i)));

  const [src, markGeo] = await Promise.all([loadStationSource(),
    loadMark()]);
  const M = materials();
  const stations = [];
  for (let i = 0; i < COUNT; i++) {
    stations.push(placeStation(scene, src, M, markGeo, curve, us[i], i));
  }
  scene.add(new THREE.AmbientLight(0x8fa2c0, 0.25));
  for (const i of LIVE) {
    const l = new THREE.PointLight(0xf5d442, 900, 22, 1.6);
    l.position.copy(stationPoint(i)).add(new THREE.Vector3(0, 4, 3));
    scene.add(l);
  }
  const key = new THREE.DirectionalLight(0xfff1dc, 1.4);
  key.position.set(-20, 30, 24);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -30, right: 150, top: 30,
    bottom: -30, near: 1, far: 140 });
  key.target.position.set(60, 0, 0);
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0x8fb4ff, 0.9);
  rim.position.set(40, 10, -30);
  scene.add(rim);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  if (!phone && !location.search.includes("nobloom")) composer.addPass(new UnrealBloomPass(
    new THREE.Vector2(innerWidth, innerHeight), 0.1, 0.25, 1.2));
  composer.addPass(new OutputPass());
  const air = dust(phone ? 250 : 700, curve);
  scene.add(air.points);

  const pose = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
  const eye = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
  let keys = [], pointer = { x: 0, y: 0 }, first = true;
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    const side = document.documentElement.dir === "rtl" ? 1 : -1;
    camera.setViewOffset(w, h, phone ? 0 : side * 0.34 * w,
      phone ? 0.2 * h : 0, w, h);
    keys = sectionKeys(document.body, phone);
  };
  resize();
  addEventListener("resize", resize);
  addEventListener("pointermove", (e) => {
    pointer = { x: e.clientX / innerWidth - 0.5,
      y: e.clientY / innerHeight - 0.5 };
  });
  const picking = wirePicking(canvas, camera, stations, thread.mat);
  const clock = new THREE.Clock();
  let last = 0;
  const frame = () => {
    const t = clock.getElapsedTime(), y = scrollY + innerHeight * 0.5;
    poseAt(keys, y, pose);
    const k = first ? 1 : 1 - Math.exp(-(t - last) * 3.2);
    first = false; last = t;
    eye.pos.lerp(pose.pos, k); eye.look.lerp(pose.look, k);
    camera.position.copy(eye.pos).add(
      new THREE.Vector3(pointer.x * 1.2, -pointer.y * 0.8, 0));
    camera.lookAt(eye.look);
    const reveal = revealAt(keys, y, us);
    thread.mat.uniforms.uReveal.value = reveal;
    thread.mat.uniforms.uTime.value = quiet ? 0 : t;
    air.update(quiet ? 0 : t);
    picking.update(t);
    composer.render();
    if (!quiet) requestAnimationFrame(frame);
  };
  frame();
  return { renderer, stations, camera, us,
    stop: () => renderer.setAnimationLoop(null) };
}

function revealAt(keys, y, us) {
  const f = Math.min(1, Math.max(0, (y - keys[0].y) /
    (keys[keys.length - 1].y - keys[0].y)));
  return Math.min(1, Math.max(us[1] + 0.06, us[0] + f * 1.05));
}

function placeStation(scene, src, M, markGeo, curve, u, i) {
  const g = new THREE.Group();
  const body = src.group.clone(true);
  body.scale.setScalar(38); // metres to world: 1 cm is 0.38
  dress(body, LIVE.has(i), M);
  g.add(body);
  const mark = markMesh(markGeo, LIVE.has(i));
  mark.position.set(0, 2.75, 0);
  if (document.documentElement.dir === "rtl") mark.rotation.y = Math.PI;
  g.add(mark);
  const p = curve.getPointAt(u), tan = curve.getTangentAt(u);
  body.scale.y *= 0.8 + 0.12 * ((i * 5) % 4);
  g.userData.id = i;
  g.position.copy(p).add(new THREE.Vector3(0, -3.4 * 0.38, 0));
  g.rotation.y = -Math.atan2(tan.z, tan.x);
  if (LIVE.has(i)) g.add(glowSprite(new THREE.Vector3(0, 3.4 * 0.38, 0)));
  scene.add(g);
  return g;
}
