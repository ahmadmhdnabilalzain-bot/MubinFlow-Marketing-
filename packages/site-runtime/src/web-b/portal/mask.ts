// The mask. One screen-space frame mesh that does two jobs:
//  - on a stencil buffer (the full form) it writes 1 where the frame
//    is, fills the frame with the inner scene's base colour, and the
//    inner scene is then drawn only where the stencil is 1;
//  - on a phone (the card form) it shows a render target's picture in
//    the same rounded frame, with no stencil buffer at all.
// The frame is cut by `discard` in the shader, so the stencil follows
// the rounded corners. The vertex shader ignores the camera.
import type {
  Camera, Color, Material, Mesh, Object3D, ShaderMaterial, Texture,
  WebGLRenderer, WebGLRenderTarget,
} from "three";
import type * as T from "three";
import type { FrameSpec } from "./transition";

export const VERT = /* glsl */ `
uniform vec2 uCentre;
uniform vec2 uHalf;
varying vec2 vNdc;
void main() {
  vec2 ndc = position.xy * uHalf + uCentre;
  vNdc = ndc;
  gl_Position = vec4(ndc, 0.0, 1.0);
}`;

// Signed distance to a rounded box, in pixels. Short side of the view
// sets the corner radius so a corner stays round on any aspect.
export const FRAG = /* glsl */ `
uniform vec2 uCentre;
uniform vec2 uHalf;
uniform vec2 uRes;
uniform float uRadius;
uniform vec3 uColour;
uniform sampler2D uMap;
uniform float uCard;
varying vec2 vNdc;
void main() {
  vec2 hs = uHalf * uRes * 0.5;
  vec2 p = (vNdc - uCentre) * uRes * 0.5;
  float r = min(uRadius * min(uRes.x, uRes.y), min(hs.x, hs.y));
  vec2 q = abs(p) - (hs - r);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  if (d > 0.0) discard;
  vec3 c = uColour;
  if (uCard > 0.5) c = texture2D(uMap, vNdc * 0.5 + 0.5).rgb;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

export interface MaskParts {
  mesh: Mesh; material: ShaderMaterial; camera: Camera;
  scene: T.Scene; set: (f: FrameSpec, w: number, h: number) => void;
  setMap: (t: Texture | null) => void; dispose: () => void;
}

// card: false writes stencil 1 where the frame is; card: true shows a
// texture and touches no stencil.
export function createMask(THREE: typeof T, colour: Color | string | number,
  card: boolean): MaskParts {
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG,
    uniforms: {
      uCentre: { value: new THREE.Vector2() },
      uHalf: { value: new THREE.Vector2(1, 1) },
      uRes: { value: new THREE.Vector2(1, 1) },
      uRadius: { value: 0 }, uColour: { value: new THREE.Color(colour) },
      uMap: { value: null }, uCard: { value: card ? 1 : 0 },
    },
    depthTest: false, depthWrite: false, transparent: false,
    stencilWrite: !card, stencilRef: 1,
    stencilFunc: THREE.AlwaysStencilFunc,
    stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp,
    stencilZPass: THREE.ReplaceStencilOp,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  const u = material.uniforms as Record<string, { value: never }>;
  return {
    mesh, material, scene, camera: new THREE.Camera(),
    set(f, w, h) {
      (u["uCentre"]!.value as T.Vector2).set(f.cx, f.cy);
      (u["uHalf"]!.value as T.Vector2).set(f.hw, f.hh);
      (u["uRes"]!.value as T.Vector2).set(w, h);
      u["uRadius"]!.value = f.radius as never;
    },
    setMap(t) { u["uMap"]!.value = t as never; },
    dispose() { mesh.geometry.dispose(); material.dispose(); },
  };
}

type Staged = { mat: Material; write: boolean; func: number; ref: number;
  fail: number; zfail: number; zpass: number };

// Make every material under a scene draw only where the stencil is
// `ref`, and change nothing in the stencil. Returns an undo.
export function applyStencilTest(THREE: typeof T, root: Object3D,
  ref = 1): () => void {
  const saved: Staged[] = [];
  const seen = new Set<Material>();
  root.traverse((o) => {
    const m = (o as Mesh).material as Material | Material[] | undefined;
    if (!m) return;
    for (const mat of Array.isArray(m) ? m : [m]) {
      if (seen.has(mat)) continue;
      seen.add(mat);
      saved.push({ mat, write: mat.stencilWrite, func: mat.stencilFunc,
        ref: mat.stencilRef, fail: mat.stencilFail, zfail: mat.stencilZFail,
        zpass: mat.stencilZPass });
      mat.stencilWrite = true;
      mat.stencilFunc = THREE.EqualStencilFunc;
      mat.stencilRef = ref;
      mat.stencilFail = THREE.KeepStencilOp;
      mat.stencilZFail = THREE.KeepStencilOp;
      mat.stencilZPass = THREE.KeepStencilOp;
    }
  });
  return () => saved.forEach((s) => {
    s.mat.stencilWrite = s.write; s.mat.stencilFunc = s.func as never;
    s.mat.stencilRef = s.ref; s.mat.stencilFail = s.fail as never;
    s.mat.stencilZFail = s.zfail as never;
    s.mat.stencilZPass = s.zpass as never;
  });
}

// Does this renderer have a stencil buffer to write to?
export function hasStencil(r: WebGLRenderer): boolean {
  const a = r.getContext().getContextAttributes();
  return !!a && a.stencil === true;
}

// A layer is one scene and its camera; the page makes two of them.
export interface PortalLayer {
  scene: T.Scene; camera: Camera;
  update?: (t: number, progress: number) => void;
  resize?: (w: number, h: number) => void;
  dispose?: () => void;
}
// The few renderer calls a draw makes, so a test can record them.
export interface Drawer {
  clear: (colour?: boolean, depth?: boolean, stencil?: boolean) => void;
  clearDepth: () => void;
  render: (scene: T.Scene, camera: Camera) => void;
  setRenderTarget: (t: WebGLRenderTarget | null) => void;
  setClearColor: (colour: number, alpha: number) => void;
}
export interface Layers {
  outer: PortalLayer; inner: PortalLayer; mask: MaskParts;
  card?: WebGLRenderTarget | null;
}
export interface DrawCounts { outer: number; inner: number; mask: number }

// Stencil form: outer scene, then the frame (writes stencil 1 and the
// base colour), then depth cleared and the inner scene, drawn only
// inside the frame. Once the frame covers the view the outer scene
// is not drawn at all. Both scenes use the one renderer.
export function drawStencil(r: Drawer, l: Layers, filled: boolean,
  n: DrawCounts): void {
  r.setRenderTarget(null);
  r.setClearColor(0, 0);
  r.clear(true, true, true);
  if (!filled) { r.render(l.outer.scene, l.outer.camera); n.outer++; }
  r.render(l.mask.scene, l.mask.camera); n.mask++;
  r.clearDepth();
  r.render(l.inner.scene, l.inner.camera); n.inner++;
}

// Card form: the inner scene goes to a small render target, then the
// outer scene and a frame that shows that picture. Once the frame
// covers the view the inner scene is drawn straight to the screen.
export function drawCard(r: Drawer, l: Layers, filled: boolean,
  n: DrawCounts): void {
  if (filled || !l.card) {
    r.setRenderTarget(null);
    r.setClearColor(0, 0);
    r.clear(true, true, true);
    r.render(l.inner.scene, l.inner.camera); n.inner++;
    return;
  }
  r.setRenderTarget(l.card);
  r.clear(true, true, true);
  r.render(l.inner.scene, l.inner.camera); n.inner++;
  r.setRenderTarget(null);
  r.setClearColor(0, 0);   // the inner scene's background left its own
  r.clear(true, true, true);
  r.render(l.outer.scene, l.outer.camera); n.outer++;
  r.render(l.mask.scene, l.mask.camera); n.mask++;
}
