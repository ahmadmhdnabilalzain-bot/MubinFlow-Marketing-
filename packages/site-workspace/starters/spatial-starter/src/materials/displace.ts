// Module 3c: onBeforeCompile vertex displacement. Noise driven by time
// and the pointer, injected into any standard material. Works with
// instancing (each instance gets its own phase). Update the uniforms
// each frame; the shader program is compiled once.
import type { IUniform, Material, WebGLProgramParametersWithUniforms }
  from 'three';
import { SNOISE } from './noise.glsl';

export interface DisplaceUniforms {
  uTime: IUniform<number>;
  uAmp: IUniform<number>;
  uFreq: IUniform<number>;
  uPointer: IUniform<[number, number]>;
}

export function makeDisplaceUniforms(amp = 0.12, freq = 1.4) {
  return {
    uTime: { value: 0 },
    uAmp: { value: amp },
    uFreq: { value: freq },
    uPointer: { value: [0, 0] as [number, number] },
  } satisfies DisplaceUniforms;
}

const HEAD = /* glsl */ `
uniform float uTime; uniform float uAmp; uniform float uFreq;
uniform vec2 uPointer;
${SNOISE}`;

const BODY = /* glsl */ `
vec3 seed = position * uFreq;
#ifdef USE_INSTANCING
  seed += instanceMatrix[3].xyz * 0.37;
#endif
float n = snoise(seed + vec3(0.0, 0.0, uTime * 0.35));
float reach = 1.0 - smoothstep(0.0, 2.2, distance(position.xy, uPointer));
transformed += normal * n * uAmp * (0.6 + reach * 1.4);`;

export function applyDisplacement(
  material: Material,
  uniforms: DisplaceUniforms,
): void {
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${HEAD}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${BODY}`);
  };
  material.customProgramCacheKey = () => 'displace-v1';
  material.needsUpdate = true;
}
