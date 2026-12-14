// Two looks. LIVE: lit ink body, glowing yellow edges. SOON: a ghost,
// a fresnel outline with a scan band, no light, no promise.
import {
  AdditiveBlending, Color, LineBasicMaterial, MeshBasicMaterial,
  MeshStandardMaterial, ShaderMaterial,
} from 'three';

export const C = {
  ink: 0x10151c, lift: 0x232b36, paper: 0xf4f6f8, mark: 0xf7c948,
  dim: 0xaeb7c4,
};

const GHOST_VERT = `
varying vec3 vN; varying vec3 vV; varying float vY;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  vY = (modelMatrix * vec4(position, 1.0)).y;
  gl_Position = projectionMatrix * mv;
}`;

const GHOST_FRAG = `
uniform float uTime; uniform float uFocus; uniform vec3 uColor;
varying vec3 vN; varying vec3 vV; varying float vY;
void main() {
  float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
  float s = fract(vY * 0.3 - uTime * 0.1);
  float band = smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(0.05, 0.16, s));
  float a = 0.05 + f * 0.6 + band * 0.3;
  a *= 0.7 + uFocus * 1.0;
  gl_FragColor = vec4(uColor, pow(min(a, 0.9), 1.5));
}`;

export function liveSet() {
  return {
    live: true,
    // polished dark-ink metal for structure, real PBR gold for the mark
    body: new MeshStandardMaterial({
      color: 0x1d2530, roughness: 0.5, metalness: 0.7,
    }),
    accent: new MeshStandardMaterial({
      color: C.mark, roughness: 0.24, metalness: 1,
      emissive: C.mark, emissiveIntensity: 0.1,
    }),
    edge: new LineBasicMaterial({
      color: C.mark, transparent: true, opacity: 0.55,
    }),
    glass: new MeshBasicMaterial({
      color: C.mark, transparent: true, opacity: 0.1,
      blending: AdditiveBlending, depthWrite: false,
    }),
  };
}

// A faint upside-down copy under the floor reads as a polished floor.
export function mirrorSet() {
  const m = (color) => new MeshStandardMaterial({
    color, roughness: 0.3, metalness: 1, transparent: true,
    opacity: 0.14, depthWrite: false,
  });
  return { live: true, body: m(0x39465a), accent: m(C.mark),
    edge: null, glass: new MeshBasicMaterial({ visible: false }) };
}

export function ghostSet(time) {
  const ghost = new ShaderMaterial({
    uniforms: { uTime: time, uFocus: { value: 0 },
      uColor: { value: new Color(C.dim) } },
    vertexShader: GHOST_VERT, fragmentShader: GHOST_FRAG,
    transparent: true, depthWrite: false,
  });
  return {
    live: false, body: ghost, accent: ghost, glass: ghost,
    edge: new LineBasicMaterial({
      color: C.dim, transparent: true, opacity: 0.38,
    }),
  };
}

export function setFocus(set, focus) {
  if (set.live) set.body.emissiveIntensity = 0.0 + focus * 0.1;
  else set.body.uniforms.uFocus.value = focus;
}
