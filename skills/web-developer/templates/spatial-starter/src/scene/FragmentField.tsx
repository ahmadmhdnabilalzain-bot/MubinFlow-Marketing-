// The depth field: instanced metal shards scattered along the camera
// rail, vertex-displaced by noise, pointer and time. Count follows the
// quality switch. Camera lane (radius < 2.6 around the rail) stays clear.
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, Object3D, type InstancedMesh } from 'three';
import { FRAGMENT_COUNT, PALETTE } from '../config';
import { pointerStore } from '../interaction/pointer';
import { applyDisplacement, makeDisplaceUniforms } from '../materials/displace';
import { qualityStore } from '../shell/quality';
import { useStore } from '../store';
import { rng } from './random';
import { makeShard } from './shardGeometry';

const Z_NEAR = 3;
const Z_FAR = -44;

export function FragmentField() {
  const level = useStore(qualityStore, (s) => s.level);
  const count = FRAGMENT_COUNT[level];
  const mesh = useRef<InstancedMesh>(null);
  const geometry = useMemo(() => makeShard(11, 2), []);
  const uniforms = useMemo(() => makeDisplaceUniforms(0.16, 1.1), []);
  const material = useRef<import('three').MeshPhysicalMaterial>(null);

  useEffect(() => {
    if (material.current) applyDisplacement(material.current, uniforms);
  }, [uniforms]);

  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const rand = rng(42);
    const dummy = new Object3D();
    const warm = new Color(PALETTE.warm);
    const cool = new Color('#aab6c8');
    for (let i = 0; i < count; i++) {
      const z = Z_NEAR + (Z_FAR - Z_NEAR) * (i / count);
      const ang = rand() * Math.PI * 2;
      const r = 2.8 + Math.pow(rand(), 0.7) * 9;
      dummy.position.set(Math.cos(ang) * r, Math.sin(ang) * r * 0.7, z);
      dummy.rotation.set(rand() * 6, rand() * 6, rand() * 6);
      dummy.scale.setScalar(0.18 + Math.pow(rand(), 2.2) * 0.95);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, rand() > 0.88 ? warm : cool);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [count]);

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
    const { x, y } = pointerStore.get();
    uniforms.uPointer.value = [x, y];
  });

  return (
    <instancedMesh key={count} ref={mesh} args={[geometry, undefined, count]}
      frustumCulled={false}>
      <meshPhysicalMaterial ref={material} metalness={1} roughness={0.18}
        color="#ffffff" envMapIntensity={1.1} clearcoat={0.4}
        flatShading />
    </instancedMesh>
  );
}
