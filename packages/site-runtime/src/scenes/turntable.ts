// A product turntable: a loaded glTF under a studio light rig that
// turns slowly. Draco and Meshopt compressed files both load. A file
// over the byte budget is refused before it is parsed, and the
// poster stays. Speed: the model loads only near view, one render
// pass, no shadows, pixel ratio capped.
import { fitDistance, withinBudget } from "./math";
import { mountBlock, type Block, type Builder } from "./mount";
import type { Env } from "../capabilities";

export interface TurntableOptions {
  glbUrl: string;
  maxBytes?: number;       // default 1.5 MB, see budgetFor()
  dracoPath?: string;      // folder holding the Draco decoder files
  spinSeconds?: number;    // one full turn, default 24
}
export const BUDGET = { full: 1_500_000, phone: 800_000 };

export async function sizeOf(url: string): Promise<number | null> {
  try {
    const r = await fetch(url, { method: "HEAD" });
    const n = Number(r.headers.get("content-length"));
    return r.ok && n > 0 ? n : null;
  } catch { return null; }
}

export const build: Builder<TurntableOptions> = async (ctx, o) => {
  const { THREE, renderer } = ctx;
  const max = o.maxBytes ??
    (ctx.form === "phone" ? BUDGET.phone : BUDGET.full);
  if (!withinBudget(await sizeOf(o.glbUrl), max)) {
    throw new Error(`model over ${max} bytes`);
  }
  const { GLTFLoader } = await import(
    "three/examples/jsm/loaders/GLTFLoader.js");
  const loader = new GLTFLoader();
  if (o.dracoPath) {
    const { DRACOLoader } = await import(
      "three/examples/jsm/loaders/DRACOLoader.js");
    loader.setDRACOLoader(new DRACOLoader().setDecoderPath(o.dracoPath));
  }
  const { MeshoptDecoder } = await import(
    "three/examples/jsm/libs/meshopt_decoder.module.js");
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(o.glbUrl);
  const scene = new THREE.Scene();
  const rig = new THREE.Group();
  rig.add(gltf.scene);
  scene.add(rig);
  studioLight(THREE, scene, renderer);
  const box = new THREE.Box3().setFromObject(gltf.scene);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  gltf.scene.position.sub(sphere.center);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  const dir = ctx.rtl ? -1 : 1;
  const spin = (Math.PI * 2) / (o.spinSeconds ?? 24);
  const fit = (w: number, h: number) => {
    camera.aspect = w / h;
    camera.position.set(0, sphere.radius * 0.2,
      fitDistance(sphere.radius, 35, camera.aspect) * 1.1);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  return {
    draw: (f) => {
      rig.rotation.y += dir * spin * f.dt;
      renderer.render(scene, camera);
    },
    resize: fit,
    dispose: () => disposeTree(scene),
  };
};

// Key, fill and rim lights plus a soft room reflection.
function studioLight(THREE: typeof import("three"),
  scene: import("three").Scene,
  renderer: import("three").WebGLRenderer): void {
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 4, 5);
  const fill = new THREE.DirectionalLight(0xbfd4ff, 0.8);
  fill.position.set(-4, 1, 3);
  const rim = new THREE.DirectionalLight(0xffffff, 1.6);
  rim.position.set(0, 3, -5);
  scene.add(key, fill, rim, new THREE.AmbientLight(0xffffff, 0.3));
  void import("three/examples/jsm/environments/RoomEnvironment.js")
    .then(({ RoomEnvironment }) => {
      const pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      pm.dispose();
    });
}

export function disposeTree(root: import("three").Object3D): void {
  root.traverse((o) => {
    const m = o as import("three").Mesh;
    m.geometry?.dispose();
    const mat = m.material as import("three").Material | undefined;
    mat?.dispose();
  });
}

export const mountTurntable = (el: HTMLElement, env: Env,
  o: TurntableOptions): Block => mountBlock(el, env, o, build, "turntable");
