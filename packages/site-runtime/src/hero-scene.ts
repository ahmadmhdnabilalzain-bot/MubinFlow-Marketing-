// The three.js part of the hero. It is imported only when the scene
// tier is chosen and the hero is near the viewport.
import type { Env } from "./capabilities";
import { pixelRatioCap } from "./capabilities";

export interface SceneHandle {
  start: () => void;
  pause: () => void;
  frames: () => number;
  dpr: () => number;
  dispose: () => void;
}

export async function buildScene(
  canvas: HTMLCanvasElement, glbUrl: string, env: Env,
  onLost: () => void,
): Promise<SceneHandle> {
  const THREE = await import("three");
  const { GLTFLoader } = await import(
    "three/examples/jsm/loaders/GLTFLoader.js");
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: false, alpha: true, powerPreference: "low-power",
  });
  const dpr = pixelRatioCap(env);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 4);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(2, 3, 4);
  scene.add(sun);
  const gltf = await new GLTFLoader().loadAsync(glbUrl);
  scene.add(gltf.scene);
  const ro = fit(canvas, renderer, camera);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    onLost();
  });
  return loop(renderer, scene, camera, gltf.scene, ro, dpr);
}

function fit(canvas: HTMLCanvasElement,
  renderer: import("three").WebGLRenderer,
  camera: import("three").PerspectiveCamera): ResizeObserver {
  const size = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  return ro;
}

function loop(renderer: import("three").WebGLRenderer,
  scene: import("three").Scene, camera: import("three").Camera,
  model: import("three").Object3D, ro: ResizeObserver,
  dpr: number): SceneHandle {
  let raf = 0, frames = 0;
  const tick = () => {
    model.rotation.y += 0.005;
    renderer.render(scene, camera);
    frames++;
    raf = requestAnimationFrame(tick);
  };
  const pause = () => { cancelAnimationFrame(raf); raf = 0; };
  return {
    start: () => { if (!raf) raf = requestAnimationFrame(tick); },
    pause, frames: () => frames, dpr: () => dpr,
    dispose: () => {
      pause();
      ro.disconnect();
      scene.traverse((o) => {
        const m = o as import("three").Mesh;
        m.geometry?.dispose();
        const mat = m.material as import("three").Material | undefined;
        mat?.dispose();
      });
      renderer.dispose();
    },
  };
}
