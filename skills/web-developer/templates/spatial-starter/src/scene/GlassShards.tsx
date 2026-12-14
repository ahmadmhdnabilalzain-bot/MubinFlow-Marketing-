// Two glass slabs beside the camera lane at the middle stop: one frosted,
// one tinted. With the crystal glyph they show every glass preset. Both
// obey the text safe zone and the screen-size cap.
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { MathUtils, type Mesh } from 'three';
import { GlassMaterial, type GlassPreset } from '../materials/glass';
import { safeFactor } from './safeZone';
import { makeSlab } from './shardGeometry';

function Slab({ preset, seed, position, scale, rotation }: {
  preset: GlassPreset;
  seed: number;
  position: [number, number, number];
  scale: number;
  rotation: [number, number, number];
}) {
  const geometry = useMemo(() => makeSlab(seed, 3), [seed]);
  const ref = useRef<Mesh>(null);
  const f = useRef(1);
  const { camera, size } = useThree();
  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    const target = safeFactor(m.position, 1.7 * scale, camera, size);
    f.current = MathUtils.lerp(f.current, target, 1 - Math.exp(-7 * dt));
    m.scale.setScalar(scale * Math.max(f.current, 0.0001));
  });
  return (
    <mesh ref={ref} geometry={geometry} position={position} scale={scale}
      rotation={rotation}>
      <GlassMaterial preset={preset} />
    </mesh>
  );
}

export function GlassShards() {
  return (
    <>
      <Slab preset="frosted" seed={3} position={[-2.6, 0.6, -20]}
        scale={1.1} rotation={[0.3, 0.7, 0.35]} />
      <Slab preset="tinted" seed={9} position={[2.9, -0.7, -19]}
        scale={1} rotation={[-0.3, 0.2, -0.5]} />
    </>
  );
}
