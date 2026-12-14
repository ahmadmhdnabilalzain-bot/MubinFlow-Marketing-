// Module 3a: glass presets on drei MeshTransmissionMaterial. Pick a
// preset by name; sample counts follow the quality switch because glass
// is the most expensive thing on screen.
import { MeshTransmissionMaterial } from '@react-three/drei';
import type { ComponentProps } from 'react';
import { GLASS_SAMPLES, qualityStore } from '../shell/quality';
import { useStore } from '../store';
import { PALETTE } from '../config';

type Props = ComponentProps<typeof MeshTransmissionMaterial>;
export type GlassPreset = 'crystal' | 'frosted' | 'tinted';

export const glassPresets: Record<GlassPreset, Partial<Props>> = {
  crystal: {
    transmission: 1, thickness: 1.1, roughness: 0.02, ior: 1.52,
    chromaticAberration: 0.07, anisotropicBlur: 0.08, distortion: 0.12,
    distortionScale: 0.4, temporalDistortion: 0.04, backside: true,
    backsideThickness: 0.6, color: '#f4fbff',
  },
  frosted: {
    transmission: 1, thickness: 1.6, roughness: 0.46, ior: 1.4,
    chromaticAberration: 0.03, anisotropicBlur: 0.7, distortion: 0.05,
    distortionScale: 0.3, temporalDistortion: 0, backside: false,
    color: '#eef3f6',
  },
  tinted: {
    transmission: 1, thickness: 1.4, roughness: 0.12, ior: 1.45,
    chromaticAberration: 0.05, anisotropicBlur: 0.2, distortion: 0.08,
    distortionScale: 0.3, temporalDistortion: 0.02, backside: true,
    color: PALETTE.tint, attenuationColor: PALETTE.warm,
    attenuationDistance: 3.2,
  },
};

export function GlassMaterial({ preset = 'crystal', ...rest }: {
  preset?: GlassPreset;
} & Partial<Props>) {
  const level = useStore(qualityStore, (s) => s.level);
  const samples = GLASS_SAMPLES[level];
  return (
    <MeshTransmissionMaterial {...glassPresets[preset]}
      samples={samples} resolution={level === 'low' ? 256 : 512}
      backside={level === 'low' ? false : glassPresets[preset].backside}
      {...rest} />
  );
}
