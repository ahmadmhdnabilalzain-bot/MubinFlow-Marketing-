// The renderer, the lit room and the folio in it: built once, freed once.
import {
  ACESFilmicToneMapping, Color, PerspectiveCamera, Scene, WebGLRenderer,
} from "three";
import { freeAll, loadFolio } from "./model";
import { floor, keyLight, studioLight } from "./studio";

export interface SceneFiles {
  canvas: HTMLCanvasElement;
  glb: ArrayBuffer;
  screens: string[];
  colours: { ink: string; accent: string };
  pixelRatio: number;
}

export async function buildScene(o: SceneFiles, fov: number) {
  const renderer = new WebGLRenderer({ canvas: o.canvas, antialias: true,
    powerPreference: "high-performance" });
  renderer.setPixelRatio(o.pixelRatio);
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  scene.background = new Color(o.colours.ink);
  scene.environment = studioLight(renderer);
  const { root, leaves } = await loadFolio(o.glb, o.screens,
    o.colours.accent, renderer.capabilities.getMaxAnisotropy());
  const ground = floor(root, o.colours.ink);
  scene.add(root, keyLight(), ground);
  const mirrored = leaves.map((_, i) =>
    ground.getObjectByName(`leaf${i}`)!);
  const camera = new PerspectiveCamera(fov, 1, 0.05, 80);
  /** Frees it all and says what the renderer still holds. */
  const destroy = (): typeof renderer.info.memory => {
    freeAll(scene);
    scene.environment?.dispose();
    renderer.dispose();
    const left = { ...renderer.info.memory };
    renderer.forceContextLoss();
    return left;
  };
  return { renderer, scene, camera, leaves, mirrored, destroy };
}
export type Built = Awaited<ReturnType<typeof buildScene>>;
