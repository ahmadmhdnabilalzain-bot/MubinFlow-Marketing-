// An instanced grid of tiles that rise and tilt toward the pointer.
// One instanced mesh, one draw call. The per-frame cost is one
// matrix per cell, so the cell count is set by the form (36x36 on
// desktop, 18x18 on a phone) and measured against the frame budget.
// Touch uses the same pointer events; with no pointer the grid rests.
// Right-to-left flips the tilt direction; the pointer stays physical.
import { clamp, damp, influence } from "./math";
import { mountBlock, type Block, type Builder } from "./mount";
import type { Env } from "../capabilities";

export interface GridOptions { colour?: string; radius?: number }

export const build: Builder<GridOptions> = async (ctx, o) => {
  const { THREE, renderer } = ctx;
  const n = ctx.quality.cells, gap = 0.12, step = 1 / n, total = n * n;
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(step * (1 - gap), step * (1 - gap), 0.1),
    new THREE.MeshStandardMaterial({ color: o.colour ?? "#5b8cff",
      roughness: 0.4 }), total);
  const scene = new THREE.Scene();
  scene.add(mesh, new THREE.HemisphereLight(0xffffff, 0x223344, 2.5));
  const cam = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, -2, 2);
  const lift = new Float32Array(total);
  const ptr = { x: 9, y: 9 };
  const radius = o.radius ?? 0.18;
  const move = (e: PointerEvent) => {
    const r = ctx.el.getBoundingClientRect();
    const a = r.width / r.height;
    ptr.x = ((e.clientX - r.left) / r.width - 0.5) * Math.max(1, a);
    ptr.y = (0.5 - (e.clientY - r.top) / r.height) / Math.min(1, a);
  };
  const leave = () => { ptr.x = 9; ptr.y = 9; };
  if (ctx.form !== "still") {
    ctx.el.addEventListener("pointermove", move);
    ctx.el.addEventListener("pointerleave", leave);
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(),
    e = new THREE.Euler(), s = new THREE.Vector3(), pos = new THREE.Vector3();
  const mirror = ctx.rtl ? -1 : 1;
  const write = (dt: number) => {
    for (let i = 0; i < total; i++) {
      const cx = ((i % n) + 0.5) * step - 0.5, cy = 0.5 -
        (Math.floor(i / n) + 0.5) * step;
      const w = influence(cx - ptr.x, cy - ptr.y, radius);
      lift[i] = damp(lift[i]!, w, 9, dt);
      const L = lift[i]!;
      e.set(L * 0.9 * (cy - ptr.y > 0 ? -1 : 1), L * 0.9 * mirror, 0);
      q.setFromEuler(e);
      s.setScalar(1 + L * 0.5);
      pos.set(cx, cy, clamp(L, 0, 1) * 0.15);
      m.compose(pos, q, s);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return {
    draw: (f) => { write(f.dt); renderer.render(scene, cam); },
    resize: (w, h) => { const a = w / h;
      cam.right = 0.5 * Math.max(1, a); cam.left = -cam.right;
      cam.top = 0.5 / Math.min(1, a); cam.bottom = -cam.top;
      cam.updateProjectionMatrix(); },
    dispose: () => {
      ctx.el.removeEventListener("pointermove", move);
      ctx.el.removeEventListener("pointerleave", leave);
      mesh.geometry.dispose();
      (mesh.material as import("three").Material).dispose();
      mesh.dispose();
    },
  };
};

export const mountGrid = (el: HTMLElement, env: Env,
  o: GridOptions = {}): Block => mountBlock(el, env, o, build, "grid");
