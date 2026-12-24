// The subject: one supplied 3D model, scaled to size, floating and
// leaning toward the pointer. The stand-in must be replaced: the build
// refuses it. Nothing here is built from shapes.
import { useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Box3, Vector3, type Group } from 'three';
import { useTilt } from '../interaction/useTilt';
import { isReducedMotion } from '../motion/reduced';

export const MODEL = `${import.meta.env.BASE_URL}models/stand-in.glb`;

export function ModelSubject({ position, size = 5 }: {
  position: [number, number, number];
  size?: number;
}) {
  const { scene } = useGLTF(MODEL);
  // Never wider than most of a phone screen.
  const width = useThree((s) => s.viewport.width);
  const fit = Math.min(size, width * 0.7);
  const { model, scale, offset } = useMemo(() => {
    const copy = scene.clone(true);
    const box = new Box3().setFromObject(copy);
    const dims = box.getSize(new Vector3());
    const k = fit / Math.max(dims.x, dims.y, dims.z);
    const mid = box.getCenter(new Vector3()).multiplyScalar(-k);
    return { model: copy, scale: k, offset: mid };
  }, [scene, fit]);
  const tilt = useTilt<Group>(0.38);
  const bob = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (bob.current && !isReducedMotion()) {
      bob.current.position.y = Math.sin(clock.elapsedTime * 0.6) * 0.12;
    }
  });
  return (
    <group position={[position[0], position[1] + 0.55, position[2]]}>
      <group ref={bob}>
        <group ref={tilt}>
          <primitive object={model} scale={scale} position={offset} />
        </group>
      </group>
    </group>
  );
}
