// The same shader as a Three.js material. This builds the plain
// object for `new THREE.RawShaderMaterial(...)`, so the library needs
// no Three import here and tests can check it without a GPU.
import { hexToRgb } from "../../../brand-kit/src/colour";
import { VERTEX_MATERIAL, buildFragment } from "./glsl";
import { uniformName, type ShaderSpec, type ShaderTier,
  type UniformValue } from "./types";

export interface MaterialSource {
  vertexShader: string;
  fragmentShader: string;
  uniforms: Record<string, { value: unknown }>;
}

export function toVec(v: UniformValue): number | number[] {
  if (typeof v === "string") {
    return hexToRgb(v).map((c) => c / 255);
  }
  return typeof v === "number" ? v : [...v];
}

export function materialSource<K extends string>(spec: ShaderSpec<K>,
  tier: ShaderTier = "full",
  values: Partial<Record<K, UniformValue>> = {}): MaterialSource {
  const uniforms: MaterialSource["uniforms"] = {
    uRes: { value: [1, 1] }, uTime: { value: 0 },
    uPointer: { value: [0.5, 0.5] }, uMotion: { value: 1 },
    uRtl: { value: 0 }, uPulse: { value: [0.5, 0.5, -1] },
    uTex: { value: null }, uHasTex: { value: 0 },
  };
  for (const key of Object.keys(spec.uniforms) as K[]) {
    const def = spec.uniforms[key];
    const v = values[key] ?? (def.type === "float" ? def.value[0]! :
      def.value);
    uniforms[uniformName(key)] = { value: toVec(v as UniformValue) };
  }
  return {
    vertexShader: VERTEX_MATERIAL,
    fragmentShader: buildFragment(spec as ShaderSpec, tier),
    uniforms,
  };
}
