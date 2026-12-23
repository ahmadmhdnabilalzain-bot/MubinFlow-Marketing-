// The renderer: one canvas, the pixel budget, a frame call and a still.
// A still draws progress 0 at time 0 once; it never loops.
import type { WebGLRenderer } from "three";
import { buildEnvironment } from "./scene";
import { budgetSize } from "./budget";
import { reflective } from "./finishes";
import { environmentMap } from "./reflect";
import type { EnvOptions, EnvScene, FamilyId, Three } from "./types";

export interface EnvRenderer {
  readonly scene: EnvScene;
  /** Draws seconds of motion at progress 0..1 along the path. */
  frame(seconds: number, progress: number): void;
  /** The first view as an image; no motion, safe for reduced motion. */
  still(type?: string): string;
  resize(cssWidth: number, cssHeight: number, dpr: number): void;
  size(): { width: number; height: number };
  dispose(): void;
}

export function envRenderer(T: Three, canvas: HTMLCanvasElement,
  family: FamilyId, options: EnvOptions = {}): EnvRenderer {
  const scene = buildEnvironment(T, family, options);
  const phone = options.form === "phone";
  const gl: WebGLRenderer = new T.WebGLRenderer({ canvas,
    antialias: !phone, preserveDrawingBuffer: true });
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1;
  // chrome, lacquer and brushed metal need a world to reflect
  if (options.finish && reflective(options.finish))
    scene.scene.environment = environmentMap(T, gl, scene.lighting);
  const frame = (seconds: number, progress: number) => {
    scene.update(seconds);
    scene.place(progress);
    gl.render(scene.scene, scene.camera);
  };
  return { scene, frame,
    still: (type = "image/png") => {
      frame(0, 0);
      return canvas.toDataURL(type);
    },
    resize: (w, h, dpr) => {
      const s = budgetSize(w, h, dpr);
      gl.setPixelRatio(1);
      gl.setSize(s.width, s.height, false);
      scene.camera.aspect = w / h;
      scene.camera.updateProjectionMatrix();
    },
    size: () => ({ width: canvas.width, height: canvas.height }),
    dispose: () => { scene.dispose(); gl.dispose();
      gl.forceContextLoss(); } };
}
