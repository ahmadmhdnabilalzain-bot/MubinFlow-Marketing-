// A mirror floor: one flat plane that shows the scene upside down
// beneath it. It is not screen-space reflection (no ray march, no
// reflecting curved or tilted surfaces): the scene is drawn once more
// from a camera mirrored through the floor, into a small render target
// that the floor then samples. Cheap, exact on a plane, and the floor
// itself is hidden during that draw.
import {
  Color, Matrix4, Mesh, PerspectiveCamera, Plane, PlaneGeometry, Scene,
  ShaderMaterial, Vector3, Vector4, WebGLRenderTarget, HalfFloatType,
  LinearFilter, type Camera, type WebGLRenderer,
} from "three";

export const reflectPoint = (p: Vector3, plane: Plane): Vector3 =>
  p.clone().addScaledVector(plane.normal, -2 * plane.distanceToPoint(p));

const reflectDir = (d: Vector3, n: Vector3): Vector3 =>
  d.clone().addScaledVector(n, -2 * d.dot(n));

// The camera as seen in the mirror. Its position and direction are
// reflected; it stays a normal right-handed camera, so the picture it
// makes is the real one flipped left to right, which is what the floor
// shader's projective lookup expects.
export function mirrorCamera(cam: Camera, plane: Plane): PerspectiveCamera {
  const src = cam as PerspectiveCamera, n = plane.normal;
  cam.updateMatrixWorld();
  const pos = new Vector3().setFromMatrixPosition(cam.matrixWorld);
  const fwd = new Vector3(0, 0, -1).transformDirection(cam.matrixWorld);
  const up = new Vector3(0, 1, 0).transformDirection(cam.matrixWorld);
  const out = new PerspectiveCamera(src.fov, src.aspect, src.near, src.far);
  out.position.copy(reflectPoint(pos, plane));
  out.up.copy(reflectDir(up, n));
  out.lookAt(out.position.clone().add(reflectDir(fwd, n)));
  out.updateMatrixWorld();
  out.projectionMatrix.copy(cam.projectionMatrix);
  out.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  return out;
}

// Lengyel's oblique near plane: swaps the camera's near plane for the
// floor, so nothing below the floor (the underside of the room, a
// pedestal's base) is drawn into the reflection.
export function obliqueProjection(cam: PerspectiveCamera, plane: Plane,
  bias = 0): Matrix4 {
  const proj = cam.projectionMatrix.clone(), e = proj.elements;
  const c = plane.clone().applyMatrix4(cam.matrixWorldInverse);
  const clip = new Vector4(c.normal.x, c.normal.y, c.normal.z, c.constant);
  const q = new Vector4(
    (Math.sign(clip.x) + e[8]!) / e[0]!, (Math.sign(clip.y) + e[9]!) / e[5]!,
    -1, (1 + e[10]!) / e[14]!);
  clip.multiplyScalar(2 / clip.dot(q));
  e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1 - bias; e[14] = clip.w;
  return proj;
}

export interface MirrorOptions {
  size?: number;       // floor width and depth in world units
  y?: number;          // floor height
  scale: number;       // render-target size as a share of the canvas
  blur: number;        // 0 one tap, 1 five taps
  strength?: number;   // 0 to 1, how much the floor shows the scene
  base?: string;       // floor colour under the reflection
}

export interface Mirror {
  mesh: Mesh;
  renders: () => number;
  update: (renderer: WebGLRenderer, scene: Scene, cam: Camera) => void;
  setSize: (w: number, h: number) => void;
  setStrength: (v: number) => void;
  dispose: () => void;
}

const VERT = `uniform mat4 uTex;varying vec4 vP;varying vec2 vUv;
void main(){vUv=uv;vP=uTex*vec4(position,1.);
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

const FRAG = `uniform sampler2D tMirror;uniform vec3 uBase;
uniform float uStrength,uBlur,uPx;varying vec4 vP;varying vec2 vUv;
vec3 tap(vec2 o){return texture2D(tMirror,vP.xy/vP.w+o).rgb;}
void main(){vec3 r=tap(vec2(0));
if(uBlur>.5){vec2 d=vec2(uPx,0.),e=vec2(0.,uPx);
r=(r*2.+tap(d)+tap(-d)+tap(e)+tap(-e))/6.;}
float edge=1.-smoothstep(.35,.5,length(vUv-.5));
gl_FragColor=vec4(mix(uBase,r,uStrength*edge),1.);}`;

export function createMirror(o: MirrorOptions): Mirror {
  const rt = new WebGLRenderTarget(64, 64, { type: HalfFloatType,
    minFilter: LinearFilter, magFilter: LinearFilter });
  const uniforms = {
    tMirror: { value: rt.texture }, uTex: { value: new Matrix4() },
    uBase: { value: new Color(o.base ?? "#101018") },
    uStrength: { value: o.strength ?? 0.7 }, uBlur: { value: o.blur },
    uPx: { value: 1 / 64 },
  };
  const mesh = new Mesh(new PlaneGeometry(o.size ?? 20, o.size ?? 20),
    new ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = o.y ?? 0;
  let count = 0;
  const bias = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5,
    0.5, 0, 0, 0, 1);
  return { mesh, renders: () => count,
    update(renderer, scene, cam) {
      mesh.updateMatrixWorld();
      const normal = new Vector3(0, 0, 1).transformDirection(mesh.matrixWorld);
      const plane = new Plane().setFromNormalAndCoplanarPoint(normal,
        new Vector3().setFromMatrixPosition(mesh.matrixWorld));
      const m = mirrorCamera(cam, plane);
      m.projectionMatrix.copy(obliqueProjection(m, plane, 0.003));
      uniforms.uTex.value.copy(bias).multiply(m.projectionMatrix)
        .multiply(m.matrixWorldInverse).multiply(mesh.matrixWorld);
      const was = renderer.getRenderTarget(), vis = mesh.visible;
      mesh.visible = false;
      renderer.setRenderTarget(rt); renderer.clear();
      renderer.render(scene, m);
      renderer.setRenderTarget(was); mesh.visible = vis; count++;
    },
    setSize(w, h) {
      rt.setSize(Math.max(8, Math.round(w * o.scale)),
        Math.max(8, Math.round(h * o.scale)));
      uniforms.uPx.value = 1 / rt.width;
    },
    setStrength: (v) => { uniforms.uStrength.value = v; },
    dispose() { rt.dispose(); mesh.geometry.dispose();
      (mesh.material as ShaderMaterial).dispose(); },
  };
}
