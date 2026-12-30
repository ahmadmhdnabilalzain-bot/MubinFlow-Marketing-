// A lamp over a finished render, shaded by a matching normal map
// (camera space, rgb = n * 0.5 + 0.5, rendered from the same camera).
import {
  Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial,
  SRGBColorSpace, TextureLoader, Vector2, WebGLRenderer, MathUtils,
} from 'three';
import { ART_RATIO } from './config.js';
import { progress } from './tier.js';

const vert = `varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const frag = `precision highp float;
uniform sampler2D uColor, uNormal;
uniform vec2 uLamp; uniform float uAspect, uArt, uHeight, uDim;
varying vec2 vUv;
vec2 cover(vec2 uv) {            // fill the frame, anchored at the bottom
  float k = uAspect / uArt;
  vec2 s = k > 1.0 ? vec2(1.0, 1.0 / k) : vec2(k, 1.0);
  return vec2(0.5 + (uv.x - 0.5) * s.x, uv.y * s.y);
}
void main() {
  vec2 uv = cover(vUv);
  vec3 base = texture2D(uColor, uv).rgb;
  vec3 n = normalize(texture2D(uNormal, uv).rgb * 2.0 - 1.0);
  vec2 d = (uLamp - vUv) * vec2(uAspect, 1.0);
  vec3 l = normalize(vec3(d, uHeight));
  float fall = 1.0 / (1.0 + dot(d, d) * 5.0);
  float diff = max(dot(n, l), 0.0);
  vec3 h = normalize(l + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(n, h), 0.0), 48.0);
  vec3 col = base * (uDim + 1.35 * diff * fall)
    + vec3(1.0, 0.78, 0.5) * spec * fall * 0.9;
  gl_FragColor = vec4(col, 1.0);
}`;

export async function startLight(canvas, section, t) {
  const renderer = new WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(t.dpr);
  const load = new TextureLoader();
  const [color, normal] = await Promise.all(
    [`${import.meta.env.BASE_URL}art/full.webp`, `${import.meta.env.BASE_URL}art/normal.webp`].map((u) => load.loadAsync(u)));
  color.colorSpace = SRGBColorSpace; // the normal map stays linear
  const lamp = new Vector2(0.3, 0.45);
  const mat = new ShaderMaterial({
    vertexShader: vert, fragmentShader: frag,
    uniforms: {
      uColor: { value: color }, uNormal: { value: normal },
      uLamp: { value: lamp.clone() }, uAspect: { value: 1 },
      uArt: { value: ART_RATIO }, uHeight: { value: 0.35 },
      uDim: { value: 0.42 },
    },
  });
  const scene = new Scene();
  scene.add(new Mesh(new PlaneGeometry(2, 2), mat));
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const target = new Vector2(0.3, 0.45);
  if (!t.touch) addEventListener('pointermove', (e) => {
    target.set(e.clientX / innerWidth, 1 - e.clientY / innerHeight);
  }, { passive: true });
  let last = performance.now();
  renderer.setAnimationLoop((now) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (t.touch) { // phone: scroll carries the lamp
      const p = progress(section);
      target.set(0.1 + 0.8 * p, 0.42 + 0.1 * Math.sin(p * 6.28));
    }
    lamp.x = MathUtils.damp(lamp.x, target.x, 6, dt);
    lamp.y = MathUtils.damp(lamp.y, target.y, 6, dt);
    mat.uniforms.uLamp.value.copy(lamp);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    mat.uniforms.uAspect.value = w / h;
    renderer.render(scene, cam);
  });
}
