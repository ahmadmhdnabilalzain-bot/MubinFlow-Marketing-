// The stage around the objects: floor grid, the shared core, record
// lines from the core to every sector, drifting dust, sparks.
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, Color,
  Group, IcosahedronGeometry, LineBasicMaterial, LineSegments, Mesh,
  MeshBasicMaterial, PlaneGeometry, Points, QuadraticBezierCurve3,
  ShaderMaterial, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
  WireframeGeometry,
} from 'three';
import { C } from './materials.js';
import { RING_RADIUS } from '../layout.js';

const mark = new Color(C.mark);
const paper = new Color(C.paper);

export function makeFloor(time) {
  const m = new ShaderMaterial({
    uniforms: { uTime: time, uR: { value: RING_RADIUS } },
    transparent: true, depthWrite: false,
    vertexShader: `varying vec2 vP;
      void main() { vP = (modelMatrix * vec4(position, 1.0)).xz;
        gl_Position = projectionMatrix * modelViewMatrix
          * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vP; uniform float uTime; uniform float uR;
      void main() {
        vec2 g = abs(fract(vP - 0.5) - 0.5) / fwidth(vP);
        float grid = 1.0 - min(min(g.x, g.y), 1.0);
        grid *= 1.0 - smoothstep(0.25, 0.9, max(fwidth(vP.x), fwidth(vP.y)));
        float r = length(vP);
        float ring = 1.0 - smoothstep(0.0, 0.05, abs(r - uR));
        float ring2 = 1.0 - smoothstep(0.0, 0.04, abs(r - uR * 1.55));
        float sweep = smoothstep(0.96, 1.0, sin(r * 0.9 - uTime * 0.8));
        float fade = 1.0 - smoothstep(5.0, 26.0, r);
        float a = (grid * 0.11 + ring * 0.55 + ring2 * 0.18
          + sweep * 0.06) * fade;
        gl_FragColor = vec4(0.905, 0.922, 0.939, pow(a, 2.0));
      }`,
  });
  m.extensions = { derivatives: true };
  const mesh = new Mesh(new PlaneGeometry(90, 90), m);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export function makeCore() {
  const g = new Group();
  const rings = [0.9, 1.35, 1.9].map((r, i) => {
    const t = new Mesh(new TorusGeometry(r, 0.02 + i * 0.006, 6, 96),
      new MeshBasicMaterial({ color: i ? C.dim : C.mark,
        transparent: true, opacity: i ? 0.55 : 0.9 }));
    t.rotation.x = Math.PI / 2;
    t.position.y = 0.05 + i * 0.02;
    g.add(t);
    return t;
  });
  const cage = new LineSegments(new WireframeGeometry(
    new IcosahedronGeometry(0.62, 1)), new LineBasicMaterial({
    color: C.mark, transparent: true, opacity: 0.8 }));
  cage.position.y = 1.15;
  const heart = new Mesh(new SphereGeometry(0.2, 16, 12),
    new MeshBasicMaterial({ color: C.mark }));
  heart.position.y = 1.15;
  g.add(cage, heart);
  g.userData.tick = (t) => {
    cage.rotation.set(t * 0.3, t * 0.45, 0);
    cage.position.y = heart.position.y = 1.15 + Math.sin(t * 0.9) * 0.1;
    rings.forEach((r, i) => {
      r.rotation.z = t * (0.2 + i * 0.1) * (i % 2 ? -1 : 1);
    });
  };
  return g;
}

export function makeLink(from, live, time) {
  const a = new Vector3(0, 0.06, 0);
  const b = new Vector3(from.x * 0.78, 0.06, from.z * 0.78);
  const mid = new Vector3(from.x * 0.4 - from.z * 0.12, 0.06,
    from.z * 0.4 + from.x * 0.12);
  const geo = new TubeGeometry(new QuadraticBezierCurve3(a, mid, b),
    48, live ? 0.03 : 0.018, 4, false);
  const mat = new ShaderMaterial({
    uniforms: { uTime: time, uLive: { value: live ? 1 : 0 },
      uFocus: { value: 0 }, uColor: { value: live ? mark : paper } },
    transparent: true, depthWrite: false,
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix
        * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vUv; uniform float uTime;
      uniform float uLive; uniform float uFocus; uniform vec3 uColor;
      void main() {
        float p = fract(vUv.x * 1.2 - uTime * 0.35);
        float pulse = smoothstep(0.7, 1.0, p) * (1.0 - step(0.999, p));
        float dash = step(0.5, fract(vUv.x * 46.0));
        float a = mix(0.16 * dash, 0.35 + pulse * 0.9, uLive);
        a *= 0.8 + uFocus * 0.8;
        gl_FragColor = vec4(uColor, pow(min(a, 1.0), 1.6));
      }`,
  });
  return new Mesh(geo, mat);
}

export function makePool(x, z) {
  const m = new Mesh(new CircleGeometry(3.2, 48), new ShaderMaterial({
    uniforms: { uI: { value: 0 } }, transparent: true, depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix
        * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vUv; uniform float uI;
      void main() { float d = length(vUv - 0.5) * 2.0;
        float a = pow(max(1.0 - d, 0.0), 2.2) * uI;
        gl_FragColor = vec4(0.93, 0.58, 0.065, a); }`,
  }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.02, z);
  return m;
}

const POINT_VERT = `attribute vec4 aSeed; uniform float uTime;
  uniform float uSize; uniform float uH; uniform float uSpeed;
  varying float vA;
  void main() {
    vec3 p = position;
    float k = fract(aSeed.x + uTime * uSpeed * (0.4 + aSeed.y));
    p.y = k * uH;
    p.x += sin(uTime * 0.4 + aSeed.z * 6.28) * 0.35 * aSeed.w;
    p.z += cos(uTime * 0.33 + aSeed.z * 6.28) * 0.35 * aSeed.w;
    vA = sin(k * 3.14159);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * (0.5 + aSeed.y) * (14.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }`;
const POINT_FRAG = `uniform vec3 uColor; uniform float uAlpha;
  varying float vA;
  void main() { float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = pow(max(1.0 - d, 0.0), 1.6) * vA * uAlpha;
    gl_FragColor = vec4(uColor, a); }`;

function cloud(n, spread, time, opt) {
  const pos = new Float32Array(n * 3);
  const seed = new Float32Array(n * 4);
  for (let i = 0; i < n; i += 1) {
    const r = Math.sqrt(Math.random()) * spread;
    const a = Math.random() * Math.PI * 2;
    pos.set([opt.cx + Math.cos(a) * r, 0, opt.cz + Math.sin(a) * r], i * 3);
    seed.set([Math.random(), Math.random(), Math.random(),
      Math.random()], i * 4);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new BufferAttribute(seed, 4));
  const mat = new ShaderMaterial({
    uniforms: { uTime: time, uSize: { value: opt.size },
      uH: { value: opt.h }, uSpeed: { value: opt.speed },
      uColor: { value: opt.color }, uAlpha: { value: opt.alpha } },
    vertexShader: POINT_VERT, fragmentShader: POINT_FRAG,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  });
  const pts = new Points(geo, mat);
  pts.frustumCulled = false;
  return pts;
}

export const makeDust = (n, time) => cloud(n, 17, time,
  { cx: 0, cz: 0, size: 4, h: 9, speed: 0.012, color: paper, alpha: 0.5 });

export const makeSparks = (n, x, z, time) => cloud(n, 1.3, time,
  { cx: x, cz: z, size: 6, h: 5.2, speed: 0.1, color: mark, alpha: 0.9 });
