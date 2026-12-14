// Two large glass fragments beside the camera lane at the middle stop:
// one frosted, one tinted. Together with the crystal glyph they show
// every glass preset.
import { useMemo } from 'react';
import { GlassMaterial } from '../materials/glass';
import { makeShard } from './shardGeometry';

export function GlassShards() {
  const a = useMemo(() => makeShard(3, 1), []);
  const b = useMemo(() => makeShard(9, 1), []);
  return (
    <>
      <mesh geometry={a} position={[-2.6, 0.6, -20]} scale={0.95}
        rotation={[0.4, 0.7, 0.35]}>
        <GlassMaterial preset="frosted" />
      </mesh>
      <mesh geometry={b} position={[2.9, -0.7, -19]} scale={0.85}
        rotation={[-0.3, 0.2, -0.5]}>
        <GlassMaterial preset="tinted" />
      </mesh>
    </>
  );
}
