// Module 4: lighting. HDRI image-based light from a Poly Haven CC0 file
// (see public/LICENCE.txt) plus a spotlight rig that follows the pointer
// so highlights slide across the glass as the visitor moves.
import { Environment } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { MathUtils, Object3D, Vector3, type SpotLight } from 'three';
import { PALETTE } from '../config';
import { pointerStore } from '../interaction/pointer';
import { isReducedMotion } from '../motion/reduced';

const fwd = new Vector3();
const aim = new Vector3();
export const HDRI =
  `${import.meta.env.BASE_URL}hdr/studio_small_09_1k.hdr`;

/** Spotlight that trails the pointer across a plane ahead of the camera. */
export function PointerSpot({ distance = 7 }: { distance?: number }) {
  const light = useRef<SpotLight>(null);
  const target = useMemo(() => new Object3D(), []);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    scene.add(target);
    return () => { scene.remove(target); };
  }, [scene, target]);
  useFrame(({ camera }, dt) => {
    const l = light.current;
    if (!l) return;
    const { x, y } = isReducedMotion() ? { x: 0.3, y: 0.2 } :
      pointerStore.get();
    const k = 1 - Math.exp(-6 * dt);
    camera.getWorldDirection(fwd);
    aim.copy(camera.position).addScaledVector(fwd, distance);
    target.position.set(
      MathUtils.lerp(target.position.x, aim.x + x * 3.2, k),
      MathUtils.lerp(target.position.y, aim.y + y * 2.2, k), aim.z);
    l.position.set(camera.position.x + x * 2.4, camera.position.y + 2.6 +
      y, camera.position.z + 2);
    l.target = target;
  });
  return (
    <spotLight ref={light} angle={0.5} penumbra={0.95} intensity={90}
      distance={26} decay={2} color={PALETTE.glow} />
  );
}

export function Lights() {
  return (
    <>
      <Environment files={HDRI} environmentIntensity={0.9} />
      <PointerSpot />
      <pointLight position={[-4, -2, 4]} intensity={14}
        color={PALETTE.warm} />
    </>
  );
}
