// The order's own model on a light rig, for the blocks that show a
// product hero (the KTX2 model, post-grade, atmos-hero). The file loads
// with the plain glTF loader: Meshopt and Basis need WebAssembly, which
// only a page that places the ktx2-model block may run ('wasm-unsafe-eval'
// in its script-src), so every other block's model must be plain. That
// block passes its own loader (KTX2 and Meshopt).
import { fitDistance, withinBudget } from "@rt/scenes/math";
import { BUDGET, disposeTree, sizeOf } from "@rt/scenes/turntable";
import type { Ctx } from "@rt/scenes/mount";

export interface Stage {
  scene: any; camera: any; rig: any; radius: number;
  fit: (w: number, h: number) => void; dispose: () => void;
}

async function plain() {
  const { GLTFLoader } = await import(
    "three/examples/jsm/loaders/GLTFLoader.js");
  return new GLTFLoader();
}

export async function stage(ctx: Ctx, url: string,
  own?: { loadAsync: (u: string) => Promise<any> }): Promise<Stage> {
  const { THREE } = ctx;
  const max = ctx.form === "phone" ? BUDGET.phone : BUDGET.full;
  if (!withinBudget(await sizeOf(url), max)) {
    throw new Error(`model over ${max} bytes`);
  }
  const gltf = await (own ?? await plain()).loadAsync(url);
  const scene = new THREE.Scene(), rig = new THREE.Group();
  rig.add(gltf.scene);
  scene.add(rig);
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 4, 5);
  const fill = new THREE.DirectionalLight(0xffffff, 0.8);
  fill.position.set(-4, 1, 3);
  scene.add(key, fill, new THREE.AmbientLight(0xffffff, 0.5));
  const sphere = new THREE.Box3().setFromObject(gltf.scene)
    .getBoundingSphere(new THREE.Sphere());
  gltf.scene.position.sub(sphere.center);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  const fit = (w: number, h: number) => {
    camera.aspect = w / h;
    camera.position.set(0, sphere.radius * 0.2,
      fitDistance(sphere.radius, 35, camera.aspect) * 1.1);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  return { scene, camera, rig, radius: sphere.radius, fit,
    dispose: () => disposeTree(scene) };
}
