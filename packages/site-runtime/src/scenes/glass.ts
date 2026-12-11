// A glass object that refracts what is behind it. Full form uses a
// physical material with transmission (one extra render pass, so it
// is kept to a single object). Phone form swaps it for a cheap
// reflective glass with no extra pass. The backdrop is generated
// stripes, so there is no image to download.
import { easeInOut } from "./math";
import { mountBlock, type Block, type Builder } from "./mount";
import type { Form } from "./form";
import type { Env } from "../capabilities";

export interface GlassOptions { tint?: string; stripes?: string[] }
export interface GlassSettings {
  transmission: number; thickness: number; ior: number;
  roughness: number; opacity: number;
}

export function glassSettings(form: Form): GlassSettings {
  return form === "full" ?
    { transmission: 1, thickness: 1.2, ior: 1.45, roughness: 0.05,
      opacity: 1 } :
    { transmission: 0, thickness: 0, ior: 1.45, roughness: 0.08,
      opacity: 0.45 };
}

export const build: Builder<GlassOptions> = async (ctx, o) => {
  const { THREE, renderer } = ctx;
  const scene = new THREE.Scene();
  const cols = o.stripes ?? ["#ff5d73", "#ffd166", "#06d6a0", "#118ab2"];
  const back = new THREE.Group();
  cols.forEach((c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 6),
      new THREE.MeshBasicMaterial({ color: c }));
    m.position.set((i - (cols.length - 1) / 2) * 1.2, 0, -2);
    back.add(m);
  });
  scene.add(back);
  const s = glassSettings(ctx.form);
  const mat = new THREE.MeshPhysicalMaterial({
    color: o.tint ?? "#ffffff", metalness: 0, roughness: s.roughness,
    transmission: s.transmission, thickness: s.thickness, ior: s.ior,
    transparent: s.opacity < 1, opacity: s.opacity,
  });
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.8, 0.3,
    ctx.quality.segments, 16), mat);
  scene.add(knot);
  scene.add(new THREE.DirectionalLight(0xffffff, 2).translateX(3)
    .translateY(3).translateZ(4));
  const { RoomEnvironment } = await import(
    "three/examples/jsm/environments/RoomEnvironment.js");
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  pm.dispose();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.z = 5;
  const aim = { x: 0, y: 0 };
  const move = (e: PointerEvent) => {
    const r = ctx.el.getBoundingClientRect();
    aim.x = ((e.clientX - r.left) / r.width - 0.5) * (ctx.rtl ? -1 : 1);
    aim.y = (e.clientY - r.top) / r.height - 0.5;
  };
  if (ctx.form !== "still") ctx.el.addEventListener("pointermove", move);
  return {
    draw: (f) => {
      knot.rotation.x = easeInOut(0.5) * 0.6 + aim.y * 1.2 + f.t * 0.15;
      knot.rotation.y = aim.x * 1.2 + f.t * 0.2;
      renderer.render(scene, camera);
    },
    resize: (w, h) => { camera.aspect = w / h;
      camera.updateProjectionMatrix(); },
    dispose: () => {
      ctx.el.removeEventListener("pointermove", move);
      env.dispose();
      knot.geometry.dispose();
      mat.dispose();
      back.children.forEach((c) => {
        const m = c as import("three").Mesh;
        m.geometry.dispose();
        (m.material as import("three").Material).dispose();
      });
    },
  };
};

export const mountGlass = (el: HTMLElement, env: Env,
  o: GlassOptions = {}): Block => mountBlock(el, env, o, build, "glass");
