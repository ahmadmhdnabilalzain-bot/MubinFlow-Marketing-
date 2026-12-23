// The depth field: instanced polished slabs scattered along the camera
// rail, vertex-displaced by noise, pointer and time. Count follows the
// quality switch. Each frame every slab is checked against the text
// safe zone and the on-screen size cap (see safeZone.ts).
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  Color, MathUtils, Matrix4, Object3D, Quaternion, Vector3,
  type InstancedMesh, type MeshPhysicalMaterial,
} from 'three';
import { FRAGMENT_COUNT, PALETTE } from '../config';
import { pointerStore } from '../interaction/pointer';
import { applyDisplacement, makeDisplaceUniforms } from '../materials/displace';
import { qualityStore } from '../shell/quality';
import { useStore } from '../store';
import { rng } from './random';
import { safeFactor } from './safeZone';
import { makeSlab } from './shardGeometry';

const Z_NEAR = 3;
const Z_FAR = -44;
const SLAB_RADIUS = 1.7;

interface Base { pos: Vector3; quat: Quaternion; scale: number; f: number }

function scatter(count: number): Base[] {
  const rand = rng(42);
  const euler = new Object3D();
  return Array.from({ length: count }, (_, i) => {
    const z = Z_NEAR + (Z_FAR - Z_NEAR) * (i / count);
    const ang = rand() * Math.PI * 2;
    const r = 3.2 + Math.pow(rand(), 0.7) * 8;
    // Mostly face-on to the lane: thin slabs vanish when seen edge-on.
    euler.rotation.set((rand() - 0.5) * 1.3, (rand() - 0.5) * 1.3,
      rand() * 6);
    return {
      pos: new Vector3(Math.cos(ang) * r, Math.sin(ang) * r * 0.7, z),
      quat: euler.quaternion.clone(),
      scale: 0.55 + Math.pow(rand(), 1.6) * 1.5,
      f: 1,
    };
  });
}

export function FragmentField() {
  const level = useStore(qualityStore, (s) => s.level);
  const count = FRAGMENT_COUNT[level];
  const mesh = useRef<InstancedMesh>(null);
  const geometry = useMemo(() => makeSlab(11, 3), []);
  const uniforms = useMemo(() => makeDisplaceUniforms(0.05, 1.3), []);
  const material = useRef<MeshPhysicalMaterial>(null);
  const bases = useMemo(() => scatter(count), [count]);
  const { camera, size } = useThree();
  const m4 = useMemo(() => new Matrix4(), []);
  const one = useMemo(() => new Vector3(), []);

  // the count remounts the mesh, and with it the material
  useEffect(() => {
    if (material.current) applyDisplacement(material.current, uniforms);
  }, [uniforms, count]);

  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const rand = rng(5);
    const warm = new Color(PALETTE.warm);
    const cool = new Color('#d8dee8');
    for (let i = 0; i < count; i++) {
      m.setColorAt(i, rand() > 0.85 ? warm : cool);
    }
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [count]);

  useFrame(({ clock }, dt) => {
    const m = mesh.current;
    if (!m) return;
    uniforms.uTime.value = clock.elapsedTime;
    const { x, y } = pointerStore.get();
    uniforms.uPointer.value = [x, y];
    const k = 1 - Math.exp(-7 * dt);
    bases.forEach((b, i) => {
      const target = safeFactor(b.pos, SLAB_RADIUS * b.scale, camera, size);
      b.f = MathUtils.lerp(b.f, target, k);
      one.setScalar(b.scale * Math.max(b.f, 0.0001));
      m.setMatrixAt(i, m4.compose(b.pos, b.quat, one));
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh key={count} ref={mesh} args={[geometry, undefined, count]}
      frustumCulled={false}>
      <meshPhysicalMaterial ref={material} metalness={0.92} roughness={0.2}
        color="#ffffff" envMapIntensity={4} clearcoat={1}
        clearcoatRoughness={0.04} iridescence={0.35} />
    </instancedMesh>
  );
}
