// A camera that flies a path through a scene as the section scrolls.
// The path is a Catmull-Rom curve through a few points; the camera
// looks a little ahead along it. Scenery is one instanced mesh of
// rings, so the whole scene is two draw calls. Reduced motion shows
// the first view. Right-to-left mirrors the sideways axis.
import { damp, mirrorX, pathPoint, sectionProgress, type Vec3 }
  from "./math";
import { mountBlock, type Block, type Builder } from "./mount";
import type { Env } from "../capabilities";

export interface PathOptions {
  points?: Vec3[];
  section?: HTMLElement;   // tall element driving progress
  colour?: string;
}
export const DEFAULT_PATH: Vec3[] = [[0, 0, 8], [1.5, 0.5, 2],
  [-1.5, 1, -4], [0, 0, -10], [2, -1, -16]];

export const build: Builder<PathOptions> = async (ctx, o) => {
  const { THREE, renderer } = ctx;
  const pts = o.points ?? DEFAULT_PATH;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x000000, 6, 24);
  const count = ctx.form === "phone" ? 40 : 90;
  const ring = new THREE.InstancedMesh(
    new THREE.TorusGeometry(1.6, 0.03, 8, ctx.quality.segments / 2),
    new THREE.MeshBasicMaterial({ color: o.colour ?? "#7aa2ff" }), count);
  const m = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    const c = pathPoint(pts, i / (count - 1));
    m.makeTranslation(mirrorX(c, ctx.rtl)[0], c[1], c[2]);
    ring.setMatrixAt(i, m);
  }
  scene.add(ring);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 60);
  const sec = o.section ?? ctx.el;
  let p = 0;
  const place = () => {
    const a = mirrorX(pathPoint(pts, p), ctx.rtl);
    const b = mirrorX(pathPoint(pts, Math.min(1, p + 0.04)), ctx.rtl);
    camera.position.set(...a);
    camera.lookAt(b[0], b[1], b[2] - 0.5);
  };
  return {
    draw: (f) => {
      if (ctx.form !== "still") {
        const r = sec.getBoundingClientRect();
        p = damp(p, sectionProgress(r.top, r.height, innerHeight), 5,
          f.dt);
      }
      place();
      renderer.render(scene, camera);
    },
    resize: (w, h) => { camera.aspect = w / h;
      camera.updateProjectionMatrix(); },
    dispose: () => {
      ring.geometry.dispose();
      (ring.material as import("three").Material).dispose();
      ring.dispose();
    },
  };
};

export const mountCameraPath = (el: HTMLElement, env: Env,
  o: PathOptions = {}): Block =>
  mountBlock(el, env, o, build, "camera-path");
