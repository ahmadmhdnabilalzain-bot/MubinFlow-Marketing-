// Drawing strands: one indexed ribbon mesh for the whole field, rebuilt
// from the chains each frame. A ribbon is two vertices a point; the
// vertex shader turns them across the strand as seen from the camera
// and narrows them toward the tip, so one draw call paints every
// strand. A plain surface under the roots hides the gaps between them.
import {
  BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh,
  MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, ShaderMaterial,
  SphereGeometry, Vector3,
} from "three";
import type { Strands, Surface } from "./verlet";

export interface Look { root: string; tip: string; width: number }

const VERT = /* glsl */ `
attribute vec3 tangent;
attribute float side, along, shade;
uniform float uWidth;
varying float vAlong, vShade, vSpec;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 t = normalize(mat3(modelViewMatrix) * tangent);
  vec2 q = vec2(-t.y, t.x);
  float l = length(q);
  vec2 across = l > 1e-4 ? q / l : vec2(1.0, 0.0);
  mv.xy += across * side * uWidth * (1.0 - 0.8 * along);
  vec3 light = normalize(vec3(0.4, 0.8, 0.5));
  float d = dot(t, light);
  vSpec = pow(sqrt(max(0.0, 1.0 - d * d)), 18.0);
  vAlong = along; vShade = shade;
  gl_Position = projectionMatrix * mv;
}
`;
const FRAG = /* glsl */ `
uniform vec3 uRoot, uTip;
varying float vAlong, vShade, vSpec;
void main() {
  vec3 c = mix(uRoot, uTip, smoothstep(0.0, 1.0, vAlong));
  c *= (0.7 + 0.5 * vShade) * (0.55 + 0.45 * smoothstep(0.0, 0.4, vAlong));
  c += vSpec * (0.15 + 0.35 * vAlong) * vec3(1.0, 0.94, 0.86);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}
`;

export interface Ribbon {
  mesh: Mesh;
  update: (s: Strands) => void;
  dispose: () => void;
}

function indices(count: number, points: number): Uint32Array {
  const out = new Uint32Array(count * (points - 1) * 6);
  let n = 0;
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < points - 1; j++) {
      const a = (i * points + j) * 2;
      out.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], n); n += 6;
    }
  }
  return out;
}

function fixedAttributes(g: BufferGeometry, s: Strands): void {
  const verts = s.count * s.points * 2;
  const side = new Float32Array(verts), along = new Float32Array(verts);
  const shade = new Float32Array(verts);
  for (let i = 0; i < s.count; i++) {
    for (let j = 0; j < s.points; j++) {
      for (let e = 0; e < 2; e++) {
        const v = (i * s.points + j) * 2 + e;
        side[v] = e ? 1 : -1; along[v] = j / (s.points - 1);
        shade[v] = s.shade[i]!;
      }
    }
  }
  g.setAttribute("side", new BufferAttribute(side, 1));
  g.setAttribute("along", new BufferAttribute(along, 1));
  g.setAttribute("shade", new BufferAttribute(shade, 1));
}

export function createRibbon(s: Strands, look: Look): Ribbon {
  const g = new BufferGeometry(), verts = s.count * s.points * 2;
  const position = new BufferAttribute(new Float32Array(verts * 3), 3);
  const tangent = new BufferAttribute(new Float32Array(verts * 3), 3);
  position.setUsage(35048); tangent.setUsage(35048);   // DynamicDrawUsage
  g.setAttribute("position", position); g.setAttribute("tangent", tangent);
  fixedAttributes(g, s);
  g.setIndex(new BufferAttribute(indices(s.count, s.points), 1));
  const mat = new ShaderMaterial({
    uniforms: { uWidth: { value: look.width },
      uRoot: { value: new Color(look.root).toArray() },
      uTip: { value: new Color(look.tip).toArray() } },
    vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide,
  });
  const mesh = new Mesh(g, mat);
  mesh.frustumCulled = false;
  const update = (st: Strands) => fill(st, position, tangent);
  update(s);
  return { mesh, update, dispose() { g.dispose(); mat.dispose(); } };
}

function fill(s: Strands, position: BufferAttribute,
  tangent: BufferAttribute): void {
  const p = position.array as Float32Array, t = tangent.array as Float32Array;
  const last = s.points - 1;
  for (let i = 0; i < s.count; i++) {
    for (let j = 0; j <= last; j++) {
      const at = (i * s.points + j) * 3, v = (i * s.points + j) * 6;
      const lo = at - (j > 0 ? 3 : 0), hi = at + (j < last ? 3 : 0);
      for (let k = 0; k < 3; k++) {
        const x = s.pos[at + k]!, d = s.pos[hi + k]! - s.pos[lo + k]!;
        p[v + k] = x; p[v + 3 + k] = x; t[v + k] = d; t[v + 3 + k] = d;
      }
    }
  }
  position.needsUpdate = true; tangent.needsUpdate = true;
}

// A plain skin under the roots: a half sphere or a flat patch.
export function surfaceMesh(s: Surface, colour: string): Mesh {
  const mat = new MeshBasicMaterial({
    color: new Color(colour).multiplyScalar(0.5) });
  if (s.kind === "dome") {
    return new Mesh(new SphereGeometry(s.radius * 0.985, 48, 24, 0,
      Math.PI * 2, 0, Math.PI / 2), mat);
  }
  const m = new Mesh(new PlaneGeometry(s.width, s.depth), mat);
  m.rotation.x = -Math.PI / 2; m.position.y = -0.002;
  return m;
}

// Where the camera stands to see the surface.
export function placeCamera(c: PerspectiveCamera, s: Surface): void {
  const r = s.kind === "dome" ? s.radius : Math.max(s.width, s.depth) / 2;
  if (s.kind === "dome") c.position.set(0, r * 1.15, r * 3.1);
  else c.position.set(0, r * 0.75, r * 1.5);
  c.lookAt(0, s.kind === "dome" ? r * 0.35 : 0, 0);
  c.updateMatrixWorld();
}

// The point in the world under a pointer: the strands' reach above the
// surface, found by a ray from the camera. Null when the ray misses.
export function pointerWorld(s: Surface, c: PerspectiveCamera, nx: number,
  ny: number, reach: number): Vector3 | null {
  c.updateMatrixWorld();
  const from = c.position.clone();
  const dir = new Vector3(nx, ny, 0.5).unproject(c).sub(from).normalize();
  if (s.kind === "plane") {
    if (dir.y >= -1e-6) return null;
    return from.addScaledVector(dir, (reach - from.y) / dir.y);
  }
  const rr = s.radius + reach, b = from.dot(dir);
  const disc = b * b - (from.lengthSq() - rr * rr);
  if (disc < 0) return null;
  return from.addScaledVector(dir, -b - Math.sqrt(disc));
}
