// Reflective studio floor: planar mirror, blurred by a disc kernel and
// faded to the backdrop colour so it reads as polished, not as a mirror.
import { CircleGeometry, Color } from 'three';
import { Reflector } from '@add/objects/Reflector.js';

const SoftMirror = {
  name: 'SoftMirror',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null },
    textureMatrix: { value: null }, blur: { value: 0.012 },
    strength: { value: 0.32 }, radius: { value: 7 },
    bg: { value: new Color('#e9edf4') },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vP;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0); vP = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform vec3 bg;
    uniform float blur, strength, radius; varying vec4 vUv; varying vec2 vP;
    void main() {
      vec2 uv = vUv.xy / vUv.w; vec3 acc = vec3(0.0);
      for (int i = 0; i < 24; i++) {
        float a = float(i) * 2.399963; float r = sqrt(float(i) + 0.5) / 4.9;
        acc += min(vec3(1.4), texture2D(tDiffuse,
          uv + vec2(cos(a), sin(a)) * r * blur).rgb); // clamp fireflies
      }
      acc /= 24.0;
      float fade = smoothstep(1.0, 0.15, length(vP) / radius);
      gl_FragColor = vec4(mix(bg, acc, strength * fade), 1.0);
      #include <colorspace_fragment>
    }`,
};

export function makeFloor({ size = 16, res = 512, bg = '#e9edf4',
  strength = 0.32, blur = 0.012 } = {}) {
  const floor = new Reflector(new CircleGeometry(size / 2, 64), {
    textureWidth: res, textureHeight: res, shader: SoftMirror,
    clipBias: 0.003,
  });
  const u = floor.material.uniforms;
  u.bg.value.set(bg); u.strength.value = strength; u.blur.value = blur;
  u.radius.value = size / 2;
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.001;
  return floor;
}
