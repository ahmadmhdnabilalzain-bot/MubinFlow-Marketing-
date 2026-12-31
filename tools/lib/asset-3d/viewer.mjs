// Browser side of the renderer. Node drives it through window.mf*.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
document.body.append(renderer.domElement);
const pmrem = new THREE.PMREMGenerator(renderer);
const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 200);
let scene = null;
let frame = null;

function stage(root, isEnv) {
  const s = new THREE.Scene();
  s.environment = envMap;
  s.environmentIntensity = isEnv ? 0.35 : 0.5;
  if (!isEnv) {
    s.background = new THREE.Color(window.mfLook === 'light' ? '#e8e8ea'
      : '#3b4452');
    const key = new THREE.DirectionalLight('#ffffff', 1.1);
    key.position.set(2, 4, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, {
      left: -2,
      right: 2,
      top: 2,
      bottom: -2,
    });
    const rim = new THREE.DirectionalLight('#aeb7c4', 1.2);
    rim.position.set(-3, 2, -3);
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(30, 48),
      new THREE.ShadowMaterial({
        opacity: window.mfLook === 'light' ? 0.22 : 0.35,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    s.add(key, rim, ground);
    root.traverse((o) => (o.castShadow = o.isMesh));
  }
  s.add(root);
  return s;
}

window.mfLook = 'dark';
window.mfLoad = async (url, isEnv, view) => {
  const gltf = await new GLTFLoader().loadAsync(url);
  scene = stage(gltf.scene, isEnv);
  const b = new THREE.Box3().setFromObject(gltf.scene);
  const size = b.getSize(new THREE.Vector3());
  const c = b.getCenter(new THREE.Vector3());
  const mx = Math.max(size.x, size.y, size.z);
  frame = isEnv
    ? { ...view, target: new THREE.Vector3(...(view.target ?? [0, 1.7, 0])) }
    : {
        target: c,
        dist: mx * (window.mfLook === 'light' ? 2.15 : 2.5) + 0.1,
        h: c.y * 0.9 + mx * 0.3,
        fov: 32,
      };
  return { size: size.toArray(), centre: c.toArray() };
};

window.mfShot = (az, size) => {
  renderer.setSize(size, size);
  camera.aspect = 1;
  camera.fov = frame.fov;
  camera.updateProjectionMatrix();
  const a = (az * Math.PI) / 180;
  const { target, dist, h } = frame;
  if (frame.mode === 'pan') {
    camera.position.set(0, h, 0);
    camera.lookAt(-Math.sin(a), h - 0.15, -Math.cos(a));
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/jpeg', 0.92);
  }
  camera.position.set(
    target.x + Math.sin(a) * dist,
    h,
    target.z + Math.cos(a) * dist,
  );
  camera.lookAt(target);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/jpeg', 0.92);
};
window.mfReady = true;
