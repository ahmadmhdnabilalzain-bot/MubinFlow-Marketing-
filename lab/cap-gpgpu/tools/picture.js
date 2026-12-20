// Renders the still that demo 3 assembles from points: the glTF camera,
// lit from the left on a dark teal ground. Driven by tools/picture.mjs:
// window.render(width, height) draws once and returns a JPEG data URL.
import { AmbientLight, Box3, Color, DirectionalLight, Group, Mesh,
  MeshStandardMaterial, NeutralToneMapping, PCFSoftShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial,
  Vector3, WebGLRenderer } from 'three';
import { GLTFLoader } from '@add/loaders/GLTFLoader.js';
import { RoomEnvironment } from '@add/environments/RoomEnvironment.js';

const GROUND = '#0d171b';
const LOOK = {
  Camera_01_body: { color: '#30373a', metalness: 0.55, roughness: 0.38 },
  Camera_01_lens_body: { color: '#8f9893', metalness: 0.9, roughness: 0.3 },
  Camera_01_lens: { color: '#10171a', metalness: 0.2, roughness: 0.08 },
  Camera_01_strap: { color: '#6a4330', metalness: 0, roughness: 0.75 },
};

function dress(scene) {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const name = o.material.name;
    o.material = new MeshStandardMaterial(LOOK[name]);
    o.material.name = name;
    o.castShadow = true;
  });
}

function lights(scene) {
  const key = new DirectionalLight('#f1e6d8', 4.2);
  key.position.set(-4, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = key.shadow.camera.bottom = -4;
  key.shadow.camera.right = key.shadow.camera.top = 4;
  const rim = new DirectionalLight('#6fc4ba', 3.4);
  rim.position.set(5, 2, -4);
  const fill = new DirectionalLight('#c9d9d4', 0.7);
  fill.position.set(3, 1, 5);
  scene.add(new AmbientLight('#8fa9a6', 1.1), key, rim, fill);
}

async function build() {
  const gltf = await new GLTFLoader().loadAsync('/models/camera.gltf');
  dress(gltf.scene);
  const group = new Group();
  group.add(gltf.scene);
  group.rotation.set(0.12, -0.55, 0);
  group.updateMatrixWorld(true);
  const box = new Box3();
  gltf.scene.traverse((o) => {            // the body, not the strap loop
    if (o.isMesh && !/strap/i.test(o.material.name)) box.expandByObject(o);
  });
  group.position.copy(box.getCenter(new Vector3())).negate();
  return { group, size: box.getSize(new Vector3()) };
}

window.render = async (w, h) => {
  const canvas = document.getElementById('c');
  // One still, never a loop: wait for a visible tab so the browser does
  // not throttle the draw, and keep the ratio at 1 so size means pixels.
  if (document.hidden) {
    await new Promise((go) => addEventListener('visibilitychange', go,
      { once: true }));
  }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    .matches;
  canvas.dataset.reducedMotion = String(reducedMotion);
  const r = new WebGLRenderer({ canvas, preserveDrawingBuffer: true,
    antialias: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 1));
  r.setSize(w, h, false);
  r.toneMapping = NeutralToneMapping;
  r.shadowMap.enabled = true;
  r.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene();
  scene.background = new Color(GROUND);
  const { group, size } = await build();
  scene.add(group);
  lights(scene);
  const floor = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial(
    { opacity: 0.5 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -size.y / 2 - 0.02;
  floor.receiveShadow = true;
  scene.add(floor);
  const pm = new PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const cam = new PerspectiveCamera(30, w / h, 0.1, 100);
  const share = w > h ? 0.4 : 0.74;       // body width over picture width
  const dist = size.x / (share * (w / h) * 2 * Math.tan(0.2618));
  cam.position.set(size.x * 0.06, size.y * 0.12, dist);
  cam.lookAt(0, 0, 0);
  r.render(scene, cam);
  return canvas.toDataURL('image/jpeg', 0.86);
};
