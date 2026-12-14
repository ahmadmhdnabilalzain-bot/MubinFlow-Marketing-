import {
  BufferGeometry, BufferAttribute, Points, ShaderMaterial,
  AdditiveBlending,
} from 'three';

const vert = /* glsl */ `
uniform float uTime, uPx;
attribute float aS;
varying float vA;
void main() {
  vec3 p = position;
  p.x += sin(uTime * .05 * aS + p.y * 2.) * .08;
  p.y += mod(uTime * .012 * aS + 1.5, 3.) - 1.5 + 0.;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aS * uPx / -mv.z;
  vA = smoothstep(-1.4, .6, p.z) * (.25 + .5 * aS);
}`;
const frag = /* glsl */ `
precision highp float;
varying float vA;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  float a = smoothstep(1., 0., d) * vA;
  gl_FragColor = vec4(vec3(.5, .85, .75) * a, 1.);
}`;

export function makeDust(n, aspect) {
  const pos = new Float32Array(n * 3);
  const s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() * 2 - 1) * Math.max(aspect, 1) * 1.5;
    pos[i * 3 + 1] = (Math.random() * 2 - 1) * 1.5;
    pos[i * 3 + 2] = -1.6 + Math.random() * 2.6;
    s[i] = 0.4 + Math.random() * 1.6;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('aS', new BufferAttribute(s, 1));
  const m = new ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPx: { value: 6 } },
    vertexShader: vert, fragmentShader: frag, transparent: true,
    depthTest: false, depthWrite: false, blending: AdditiveBlending,
  });
  const pts = new Points(g, m);
  pts.frustumCulled = false;
  return pts;
}
