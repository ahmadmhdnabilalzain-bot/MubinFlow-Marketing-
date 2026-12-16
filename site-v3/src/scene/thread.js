// The thread: one tube along the path. Lit yellow up to the live
// stations, a faint cool line beyond them. It draws as you scroll.
import * as THREE from "three";

export const COUNT = 8;
export const SPACING = 17;

export function stationPoint(i) {
  return new THREE.Vector3(i * SPACING, 2.6 * Math.sin(i * 0.9),
    10 * Math.sin(i * 1.05));
}

export function makeCurve() {
  const pts = [];
  for (let i = -1; i <= COUNT; i++) {
    const p = stationPoint(i);
    pts.push(p);
  }
  return new THREE.CatmullRomCurve3(pts, false, "centripetal");
}

const vert = `varying float vU; varying vec3 vN;
void main(){ vU = uv.x; vN = normalMatrix * normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const frag = `uniform float uTime, uReveal, uLive;
varying float vU; varying vec3 vN;
void main(){
  if (vU > uReveal) discard;
  float lit = 1.0 - smoothstep(uLive - 0.02, uLive + 0.02, vU);
  vec3 warm = vec3(0.96, 0.83, 0.26);
  vec3 cool = vec3(0.16, 0.2, 0.26);
  gl_FragColor = vec4(mix(cool, warm, lit), 1.0);
}`;

export function makeThread(curve, uLive) {
  const geo = new THREE.TubeGeometry(curve, 900, 0.035, 8, false);
  const mat = new THREE.ShaderMaterial({ vertexShader: vert,
    fragmentShader: frag, uniforms: { uTime: { value: 0 },
      uReveal: { value: 0.2 }, uLive: { value: uLive } } });
  return { mesh: new THREE.Mesh(geo, mat), mat };
}

/** Where along the curve (0..1) the point nearest to `p` sits. */
export function nearestU(curve, p) {
  let best = 0, d = Infinity;
  for (let k = 0; k <= 2000; k++) {
    const e = curve.getPointAt(k / 2000).distanceToSquared(p);
    if (e < d) { d = e; best = k / 2000; }
  }
  return best;
}
