// The renderer and the folio in it: built once, freed once. The page
// paints the room behind, so the canvas is clear.
import { PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { freeAll, loadFolio, type Screen } from "./model";

export interface SceneFiles {
  canvas: HTMLCanvasElement;
  glb: ArrayBuffer;
  screens: Screen[];
  pixelRatio: number;
  paper: string;
}

export async function buildScene(o: SceneFiles) {
  const renderer = new WebGLRenderer({ canvas: o.canvas, antialias: true,
    alpha: true, powerPreference: "high-performance" });
  // supersampled a little: the frames' edges against the dark stay clean
  renderer.setPixelRatio(Math.min(2, o.pixelRatio * 1.5));
  const scene = new Scene();
  const { root, leaves, view } = await loadFolio(o.glb, o.screens,
    { paper: o.paper,
      aniso: renderer.capabilities.getMaxAnisotropy() });
  scene.add(root);
  const camera = new PerspectiveCamera(view.fov, 1, 0.5, 600);
  /** Frees it all and says what the renderer still holds. */
  const destroy = (): typeof renderer.info.memory => {
    freeAll(scene);
    renderer.dispose();
    const left = { ...renderer.info.memory };
    renderer.forceContextLoss();
    return left;
  };
  return { renderer, scene, camera, leaves, view, destroy };
}
export type Built = Awaited<ReturnType<typeof buildScene>>;
