// Page script for the web-b KTX2 browser test. It loads a model with
// the real `loadModel` and reads back what the renderer holds.
import {
  AmbientLight, DirectionalLight, PerspectiveCamera, Scene, WebGLRenderer,
} from "three";
import {
  gpuFormats, loadModel, textureFacts, type GpuFormats, type TextureFact,
} from "../src/web-b/ktx2";

interface Run {
  via: string; url: string; reason: string;
  formats: GpuFormats; facts: TextureFact[]; textures: number;
  centre: number[];
}

async function load(url: string, fallbackUrl: string | null,
  noFormats: boolean): Promise<Run> {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  document.body.append(canvas);
  const renderer = new WebGLRenderer({ canvas, preserveDrawingBuffer: true });
  if (noFormats) renderer.extensions.has = () => false;
  const opts = { basisPath: "/basis/",
    ...(fallbackUrl ? { fallbackUrl } : {}) };
  const m = await loadModel(renderer, url, opts);
  const scene = new Scene();
  scene.add(new AmbientLight(0xffffff, 1.5), new DirectionalLight(0xffffff, 2));
  scene.add(m.gltf.scene);
  const cam = new PerspectiveCamera(35, 1, 0.1, 100);
  cam.position.set(2.2, 1.6, 3.2);
  cam.lookAt(0, 0.4, 0);
  renderer.render(scene, cam);
  const gl = renderer.getContext();
  const px = new Uint8Array(4);
  gl.readPixels(128, 128, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const run: Run = {
    via: m.via, url: m.url, reason: m.reason, formats: m.formats,
    facts: textureFacts(m.gltf.scene),
    textures: renderer.info.memory.textures, centre: [...px],
  };
  m.dispose();
  return run;
}

function formats(): GpuFormats {
  const gl = document.createElement("canvas").getContext("webgl2")!;
  return gpuFormats((n) => gl.getExtension(n) !== null);
}

Object.assign(window, { __wb: { load, formats } });
