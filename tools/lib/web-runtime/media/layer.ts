// One layer of a portal: the order's model on its own scene. The inner
// layer draws the same model in one flat colour (the portal's own
// colour), so the frame shows the product from inside its own world.
import type { LayerBuilder } from "@rt/web-b/portal";
import { fitDistance, withinBudget } from "@rt/scenes/math";
import { BUDGET, disposeTree, sizeOf } from "@rt/scenes/turntable";

export const modelLayer = (url: string, flat: string | null): LayerBuilder =>
  async (THREE, ctx) => {
    const max = ctx.form === "phone" ? BUDGET.phone : BUDGET.full;
    if (!withinBudget(await sizeOf(url), max)) {
      throw new Error(`model over ${max} bytes`);
    }
    const { GLTFLoader } = await import(
      "three/examples/jsm/loaders/GLTFLoader.js");
    const gltf = await new GLTFLoader().loadAsync(url);
    const scene = new THREE.Scene(), rig = new THREE.Group();
    rig.add(gltf.scene);
    scene.add(rig);
    if (flat) {
      const m = new THREE.MeshBasicMaterial({ color: flat });
      gltf.scene.traverse((o: any) => { if (o.isMesh) o.material = m; });
    } else {
      const key = new THREE.DirectionalLight(0xffffff, 2.4);
      key.position.set(3, 4, 5);
      scene.add(key, new THREE.AmbientLight(0xffffff, 0.6));
    }
    const sphere = new THREE.Box3().setFromObject(gltf.scene)
      .getBoundingSphere(new THREE.Sphere());
    gltf.scene.position.sub(sphere.center);
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
    return { scene, camera,
      update: (t: number) => { rig.rotation.y = (ctx.rtl ? -1 : 1) * t * 0.3; },
      resize: (w: number, h: number) => {
        camera.aspect = w / h;
        camera.position.set(0, sphere.radius * 0.2,
          fitDistance(sphere.radius, 35, camera.aspect) * 1.1);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
      },
      dispose: () => disposeTree(scene) };
  };
