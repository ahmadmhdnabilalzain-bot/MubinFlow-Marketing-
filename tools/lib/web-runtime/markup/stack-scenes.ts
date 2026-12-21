// The scene layers of a stack (env-scene, sdf-solid): kept apart so a
// page whose layers name no scene does not carry three.js shapes it
// never draws. The build adds this file only when a layer asks for one.
import {
  ACESFilmicToneMapping, BackSide, BoxGeometry, BufferAttribute,
  CircleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight,
  DoubleSide, Euler, ExtrudeGeometry, Fog, Group, HemisphereLight,
  IcosahedronGeometry, InstancedMesh, LatheGeometry, Matrix4, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  OctahedronGeometry, PMREMGenerator, Path, PerspectiveCamera, PlaneGeometry,
  PointLight, Quaternion, Scene, ShaderMaterial, Shape, ShapeGeometry,
  SphereGeometry, Vector2, Vector3, WebGLRenderer,
} from "three";

// The names env-scenes reads, and no more: the whole of three is not
// carried (a namespace import keeps every shape it has, 4sz).
const T = {
  ACESFilmicToneMapping, BackSide, BoxGeometry, BufferAttribute,
  CircleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight,
  DoubleSide, Euler, ExtrudeGeometry, Fog, Group, HemisphereLight,
  IcosahedronGeometry, InstancedMesh, LatheGeometry, Matrix4, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  OctahedronGeometry, PMREMGenerator, Path, PerspectiveCamera, PlaneGeometry,
  PointLight, Quaternion, Scene, ShaderMaterial, Shape, ShapeGeometry,
  SphereGeometry, Vector2, Vector3, WebGLRenderer,
};

import type { Scene } from "./stack-parts";

/** The scene a layer names, drawn on its own canvas that the stack
 * reads each frame. env-scene is three.js; sdf-solid is one shader. */
async function sceneOf(l: any, width: number, height: number,
  still: boolean): Promise<Scene> {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  if (l.scene === "env-scene") {
    const { envRenderer } = await import("@src/env-scenes/src/render");
    const r = envRenderer(T as any, canvas, l.family ?? "sky", {
      time: "noon", form: still ? "still" : "desktop" });
    r.resize(width, height, 1);
    return { dispose: () => r.dispose(), source: { kind: "canvas", canvas,
      paint: (t) => r.frame(t, 0) } };
  }
  const { solidRenderer } = await import("@src/sdf-solids/src/render");
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: false,
    preserveDrawingBuffer: true });
  if (!gl) throw new Error("WebGL2 is not available for the scene layer");
  const r = solidRenderer(gl);
  const set = { shape: l.shape ?? "gem", material: l.material ?? "glass" };
  r.draw(0, set);
  return { dispose: () => r.dispose(), source: { kind: "canvas", canvas,
    paint: (t) => r.draw(t, set) } };
}

(globalThis as any).__mfScenes = sceneOf;
