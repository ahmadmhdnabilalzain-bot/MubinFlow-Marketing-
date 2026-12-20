// Stand-in studio stills: a lit glass flacon on stone, rendered live in
// WebGL. Replaced by Nano Banana stills once make-art.mjs can run.
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

const LOOKS = [
  { floor: 0xb99568, back: 0x2a1a0e, liquid: 0xc27a2e, cap: 0xd9b25a,
    key: 0xffd9a8, rim: 0xff9a3a, exp: 1.15, ang: .5 },
  { floor: 0x1b1612, back: 0x070504, liquid: 0x6b2a0e, cap: 0xc99a3a,
    key: 0xffc27a, rim: 0xf7a52e, exp: 1.0, ang: .35 },
  { floor: 0x103a3a, back: 0x041414, liquid: 0x0e5f4d, cap: 0xe6b84a,
    key: 0xcfeee4, rim: 0xf7c948, exp: 1.1, ang: .6 },
  { floor: 0xcfcbd8, back: 0x3a3a48, liquid: 0xd98a9a, cap: 0xaeb7c4,
    key: 0xeef2ff, rim: 0xffd2dc, exp: 1.25, ang: .45 },
  { floor: 0x24262a, back: 0x0b0c0e, liquid: 0xc8452d, cap: 0x14161a,
    key: 0xfff0e0, rim: 0xff7a3a, exp: 1.05, ang: .55 },
];
const look = LOOKS[(Number(new URLSearchParams(location.search)
  .get('look')) || 1) - 1];
const W = 1200, H = 750;
const r = new THREE.WebGLRenderer({ antialias: true,
preserveDrawingBuffer: true });
r.setSize(W, H); r.setPixelRatio(1);
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = look.exp;
document.body.appendChild(r.domElement);
const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(r);
scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .35;
const cam = new THREE.PerspectiveCamera(26, W / H, .1, 100);
cam.position.set(Math.sin(look.ang) * 6.4, 2.35, Math.cos(look.ang) * 6.4);
cam.lookAt(0, 1.95, 0);

function noiseTex(base, amt) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60000; i++) {
    const v = Math.random() * amt;
    x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${v})`;
    x.fillRect(Math.random() * 512, Math.random() * 512,
      1 + Math.random() * 3, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  t.colorSpace = THREE.SRGBColorSpace; return t;
}
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40),
  new THREE.MeshStandardMaterial({ map: noiseTex('#' + look.floor
    .toString(16).padStart(6, '0'), .12), roughness: .38, metalness: .08,
  bumpMap: noiseTex('#808080', .5), bumpScale: 1.5 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(256, 300, 5, 256, 300, 300);
  const hex = (n) => '#' + n.toString(16).padStart(6, '0');
  g.addColorStop(0, hex(look.rim)); g.addColorStop(.18, hex(look.back));
  g.addColorStop(1, '#050506');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 40),
  new THREE.MeshBasicMaterial({ map: glowTex(), toneMapped: false,
  fog: false }));
const dirv = new THREE.Vector3(-Math.sin(look.ang), 0, -Math.cos(look.ang));
wall.position.copy(dirv.multiplyScalar(11)).setY(4.5);
wall.lookAt(cam.position.x, 4.5, cam.position.z); scene.add(wall);
scene.fog = new THREE.Fog(look.back, 12, 26);

const prof = [[0, 0], [.95, 0], [1.02, .08], [1.05, .3], [1.05, 1.5],
  [1.0, 1.72], [.55, 1.9], [.4, 1.98], [.38, 2.3], [.0, 2.3]]
  .map((p) => new THREE.Vector2(p[0], p[1]));
const glass = new THREE.Mesh(new THREE.LatheGeometry(prof, 96),
  new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1,
    thickness: 1.6, ior: 1.5, roughness: .03, clearcoat: 1,
    attenuationColor: new THREE.Color(look.liquid), attenuationDistance: 3,
    envMapIntensity: 2.2 }));
glass.castShadow = true;
const liq = new THREE.Mesh(new THREE.LatheGeometry(prof.slice(0, 7)
  .map((p) => new THREE.Vector2(p.x * .88, p.y * .86 + .14)), 96),
new THREE.MeshPhysicalMaterial({ color: look.liquid, roughness: .1,
  transmission: .6, thickness: 1, ior: 1.36, emissive: look.liquid,
  emissiveIntensity: .1 }));
const cap = new THREE.Mesh(new THREE.CylinderGeometry(.42, .46, .7, 64),
  new THREE.MeshStandardMaterial({ color: look.cap, metalness: 1,
    roughness: .22 }));
cap.position.y = 2.62; cap.castShadow = true;
const collar = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .08, 64),
  new THREE.MeshStandardMaterial({ color: look.cap, metalness: 1,
    roughness: .16 }));
collar.position.y = 2.3;
const flacon = new THREE.Group();
flacon.add(glass, liq, cap, collar); scene.add(flacon);

const key = new THREE.DirectionalLight(look.key, 2.6);
key.position.set(-4, 7, 5); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 9;
key.shadow.camera.left = -4; key.shadow.camera.right = 4;
key.shadow.camera.top = 4; key.shadow.camera.bottom = -4; scene.add(key);
const rim = new THREE.SpotLight(look.rim, 220, 30, .5, .8);
rim.position.set(3.5, 3.2, -5); rim.target.position.set(0, 1.2, 0);
scene.add(rim, rim.target);
const fill = new THREE.PointLight(look.key, 12, 20);
fill.position.set(5, 1.5, 4); scene.add(fill);
r.render(scene, cam); r.render(scene, cam);
document.title = 'done';
