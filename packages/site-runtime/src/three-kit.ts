// The three.js the page's scene blocks are handed: the classes they
// draw with, named one by one, never the whole library. A whole-library
// import cannot be shaken, so every shape class of three.js (capsules,
// knots, rings, solids) would ship in every page's script (4sz). A
// block that needs another class adds it here; a test reads the
// sources and fails when one names a class this kit lacks.
import {
  AlwaysStencilFunc, AmbientLight, Box3, BoxGeometry, BufferAttribute,
  BufferGeometry, CanvasTexture, Camera, Color, DirectionalLight,
  EqualStencilFunc, Euler, Fog, Group, HemisphereLight, InstancedMesh,
  KeepStencilOp, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, OrthographicCamera, PMREMGenerator,
  PerspectiveCamera, PlaneGeometry, Points, Quaternion, RawShaderMaterial,
  ReplaceStencilOp, Scene, ShaderMaterial, Sphere, TextureLoader, Vector2,
  Vector3, VideoTexture, WebGLRenderTarget, WebGLRenderer,
} from "three";

export const THREE_KIT = {
  AlwaysStencilFunc, AmbientLight, Box3, BoxGeometry, BufferAttribute,
  BufferGeometry, CanvasTexture, Camera, Color, DirectionalLight,
  EqualStencilFunc, Euler, Fog, Group, HemisphereLight, InstancedMesh,
  KeepStencilOp, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, OrthographicCamera, PMREMGenerator,
  PerspectiveCamera, PlaneGeometry, Points, Quaternion, RawShaderMaterial,
  ReplaceStencilOp, Scene, ShaderMaterial, Sphere, TextureLoader, Vector2,
  Vector3, VideoTexture, WebGLRenderTarget, WebGLRenderer,
};

// A demo or a test whose own scene draws a class the kit lacks hands
// in the whole library here. No adapter does, so no page script holds
// more than the kit.
let given: unknown = null;
export const setThree = (ns: unknown): void => { given = ns; };
export const threeOf = <T>(): T => (given ?? THREE_KIT) as T;
