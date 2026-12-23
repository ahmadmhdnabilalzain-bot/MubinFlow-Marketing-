// What every family shares: the scene and camera, the lights set from
// the hour, the fog, and the sky dome (a gradient, a sun and stars).
import type * as ThreeNs from "three";
import { lightingFor } from "./rigs";
import { cameraAt, type PathSpec } from "./path";
import type { EnvOptions, EnvScene, FamilyId, Lighting, Three }
  from "./types";

export interface Base {
  scene: ThreeNs.Scene;
  camera: ThreeNs.PerspectiveCamera;
  lighting: Lighting;
  sun: ThreeNs.DirectionalLight;
  sunDir: ThreeNs.Vector3;
  opts: EnvOptions;
}

export function makeBase(T: Three, opts: EnvOptions, fogNear: number,
  fogFar: number): Base {
  const lighting = lightingFor(opts);
  const scene = new T.Scene();
  scene.background = new T.Color(lighting.horizon);
  scene.fog = new T.Fog(lighting.fog, fogNear, fogFar);
  const phone = opts.form === "phone";
  const camera = new T.PerspectiveCamera(phone ? 62 : 50,
    phone ? 9 / 16 : 16 / 9, 0.1, 400);
  const sunDir = new T.Vector3(lighting.sunAzimuth, lighting.sunElevation,
    -0.6).normalize();
  const sun = new T.DirectionalLight(lighting.sunColour,
    lighting.sunIntensity);
  sun.position.copy(sunDir).multiplyScalar(50);
  scene.add(sun, new T.HemisphereLight(lighting.zenith, lighting.fog,
    lighting.ambient * 3));
  if (lighting.rim > 0) scene.add(rimLight(T, lighting, sunDir));
  return { scene, camera, lighting, sun, sunDir, opts };
}

/** A back light on the side opposite the sun: it edges the pieces. */
function rimLight(T: Three, l: Lighting, sunDir: ThreeNs.Vector3) {
  const rim = new T.DirectionalLight(l.rimColour, l.rim * 1.2);
  rim.position.set(-sunDir.x * 40, 14, 30);
  return rim;
}

const DOME_VERT = `varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const DOME_FRAG = `varying vec3 vDir;
uniform vec3 zenith; uniform vec3 horizon; uniform vec3 sunDir;
uniform vec3 sunColour; uniform float stars; uniform float time;
float h(vec3 p) { return fract(sin(dot(p, vec3(12.9, 78.2, 37.7)))
  * 43758.5); }
float n(vec2 p) { vec2 i = floor(p); vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(vec3(i, 1.)), h(vec3(i + vec2(1, 0), 1.)), f.x),
    mix(h(vec3(i + vec2(0, 1), 1.)), h(vec3(i + 1., 1.)), f.x), f.y); }
void main() {
  vec3 d = normalize(vDir);
  float up = clamp(d.y, 0.0, 1.0);
  vec3 col = mix(horizon, zenith, pow(up, 0.55));
  float s = max(dot(d, normalize(sunDir)), 0.0);
  col += sunColour * (pow(s, 600.0) * 3.0 + pow(s, 12.0) * 0.35);
  vec2 q = d.xz / (d.y + 0.35) * 2.2 + vec2(time * 0.02, 0.0);
  float c = smoothstep(0.52, 0.85, n(q) * 0.6 + n(q * 2.1) * 0.4);
  col = mix(col, mix(horizon, vec3(1.0), 0.55 - stars * 0.4),
    c * 0.6 * smoothstep(0.0, 0.3, up));
  vec3 g = floor(d * 160.0);
  float star = step(0.9965, h(g)) * stars * smoothstep(0.05, 0.3, up);
  gl_FragColor = vec4(col + star, 1.0);
}`;

export function skyDome(T: Three, b: Base): ThreeNs.ShaderMaterial {
  const l = b.lighting;
  const mat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false,
    fog: false, vertexShader: DOME_VERT, fragmentShader: DOME_FRAG,
    uniforms: { zenith: { value: new T.Color(l.zenith) },
      horizon: { value: new T.Color(l.horizon) },
      sunDir: { value: b.sunDir.clone() },
      sunColour: { value: new T.Color(l.sunColour) },
      stars: { value: l.stars }, time: { value: 0 } } });
  const dome = new T.Mesh(new T.SphereGeometry(300, 32, 16), mat);
  dome.renderOrder = -1;
  b.scene.add(dome);
  return mat;
}

export interface Parts {
  family: FamilyId;
  path: PathSpec;
  update: (seconds: number) => void;
}

/** Wraps a built base and its parts as the EnvScene callers use. */
export function finish(b: Base, p: Parts): EnvScene {
  const place = (progress: number) => {
    const c = cameraAt(p.path, progress, b.opts.rtl);
    b.camera.position.set(...c.position);
    b.camera.lookAt(...c.target);
  };
  place(0);
  return { family: p.family, scene: b.scene, camera: b.camera,
    lighting: b.lighting, update: p.update, place,
    triangles: () => countTriangles(b.scene),
    dispose: () => dispose(b.scene) };
}

export function countTriangles(scene: ThreeNs.Scene): number {
  let n = 0;
  scene.traverse((o) => {
    const m = o as ThreeNs.InstancedMesh;
    if (!m.isMesh) return;
    const g = m.geometry;
    const tris = (g.index ? g.index.count : g.attributes["position"]!
      .count) / 3;
    n += tris * (m.isInstancedMesh ? m.count : 1);
  });
  return n;
}

function dispose(scene: ThreeNs.Scene): void {
  scene.traverse((o) => {
    const m = o as ThreeNs.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    mats.forEach((x: ThreeNs.Material) => x.dispose());
  });
}
