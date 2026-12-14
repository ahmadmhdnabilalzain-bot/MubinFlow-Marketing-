// The dark desk, its lights, a few props and drifting dust.
import * as THREE from 'three';
import { RoomEnvironment } from
  'three/examples/jsm/environments/RoomEnvironment.js';
import { makeCtx, C } from './draw.js';

export const SP = 6; // distance between pieces along the desk

function deskTexture() {
  const c = makeCtx(1024, 1024);
  const { g } = c;
  g.fillStyle = '#141b24'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.035})`;
    g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2);
  }
  g.strokeStyle = 'rgba(244,246,248,.07)'; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const p = (i / 8) * 1024;
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 1024); g.stroke();
    g.beginPath(); g.moveTo(0, p); g.lineTo(1024, p); g.stroke();
  }
  g.strokeStyle = 'rgba(79,191,163,.16)';
  for (let i = 0; i < 8; i++) {
    g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 22); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c.cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function addDesk(scene, dir) {
  const tex = deskTexture();
  tex.repeat.set(26, 6);
  const mat = new THREE.MeshStandardMaterial({
    map: tex, roughness: 0.6, metalness: 0.1, color: 0xb8c0c8,
  });
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(78, 18), mat);
  desk.rotation.x = -Math.PI / 2;
  desk.position.set(dir * SP * 2.5, 0, 0);
  desk.receiveShadow = true;
  scene.add(desk);
  return desk;
}

function addLights(scene, tier, dir) {
  scene.add(new THREE.HemisphereLight(0xdfe8f0, 0x0a0d12, 0.12));
  const key = new THREE.SpotLight(0xfff6ea, 700, 40, 0.34, 0.85, 1.7);
  key.position.set(dir * -3, 11, 6);
  key.castShadow = true;
  const sm = tier === 'high' ? 2048 : tier === 'mid' ? 1024 : 768;
  key.shadow.mapSize.set(sm, sm);
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  scene.add(key, key.target);
  const rim = new THREE.PointLight(0x4fbfa3, 34, 22, 1.8);
  rim.position.set(dir * 3, 1.2, -4);
  scene.add(rim);
  const flash = new THREE.PointLight(0x4fbfa3, 0, 14, 1.6);
  scene.add(flash);
  return { key, rim, flash };
}

function addProps(scene, dir) {
  const mat = (c, r = 0.5, m = 0.2) =>
    new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const g = new THREE.Group();
  const pen = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 1.1, 6, 12),
    mat(0x0b6b57, 0.3, 0.4));
  pen.rotation.set(0, 0.5, Math.PI / 2); pen.position.set(3.4, 0.08, 2.2);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.55, 28),
    mat(0x2b343f, 0.3, 0.1));
  mug.position.set(3.9, 0.28, -2.6);
  const book = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.22, 2.1),
    mat(0x1e2733, 0.7, 0.05));
  book.position.set(-0.8, 0.11, -3.6); book.rotation.y = 0.2;
  const pad = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 1.3),
    mat(0x0a0e13, 0.9, 0));
  pad.position.set(-3.4, 0.05, -2.6);
  const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.04, 28),
    mat(0x0b6b57, 0.8, 0));
  ink.position.set(-3.4, 0.12, -2.6);
  [mug, book, pad, ink].forEach((m) => {
    m.castShadow = true; m.receiveShadow = true; g.add(m);
  });
  for (let i = 0; i < 5; i++) {
    const c = g.clone();
    c.position.x = dir * SP * i + (i % 2 ? 0.6 : -0.4);
    c.rotation.y = 0;
    c.position.z = i % 2 ? -0.6 : 0.5;
    scene.add(c);
  }
}

function addDust(scene, dir, count) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = dir * (Math.random() * SP * 5.5 - 3);
    pos[i * 3 + 1] = Math.random() * 8 + 0.2;
    pos[i * 3 + 2] = Math.random() * 14 - 7;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xf4f6f8, size: 0.035, transparent: true, opacity: 0.45,
    depthWrite: false, sizeAttenuation: true,
  }));
  scene.add(pts);
  return pts;
}

export function buildWorld(renderer, tier, dir) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.ink);
  scene.fog = new THREE.FogExp2(0x10151c, 0.02);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.14;
  pm.dispose();
  const desk = addDesk(scene, dir);
  const lights = addLights(scene, tier, dir);
  addProps(scene, dir);
  const dust = addDust(scene, dir, tier === 'low' ? 160 : 380);
  return { scene, desk, lights, dust };
}
