// Depth of field with a rack focus: the focal plane slides from the
// skyline to the middle dunes as the camera dollies in.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DepthOfField, EffectComposer } from '@react-three/postprocessing';
import { MathUtils } from 'three';
import { FOCUS_Z, REST_Z, END_Z } from './layers';

// Minimal shape of the effect we poke every frame.
interface Dof { circleOfConfusionMaterial: {
  worldFocusDistance: number; worldFocusRange: number } }

export function Focus() {
  const dof = useRef<Dof>(null);
  useFrame(({ camera }) => {
    const mat = dof.current?.circleOfConfusionMaterial;
    if (!mat) return;
    const k = MathUtils.clamp(
      (REST_Z - camera.position.z) / (REST_Z - END_Z), 0, 1);
    const focusZ = MathUtils.lerp(FOCUS_Z.from, FOCUS_Z.to, k);
    mat.worldFocusDistance = camera.position.z - focusZ;
    mat.worldFocusRange = 9;
  });
  return (
    <EffectComposer multisampling={4}>
      <DepthOfField
        ref={dof as never}
        worldFocusDistance={29}
        worldFocusRange={7}
        bokehScale={3.2}
        resolutionScale={0.5}
      />
    </EffectComposer>
  );
}
