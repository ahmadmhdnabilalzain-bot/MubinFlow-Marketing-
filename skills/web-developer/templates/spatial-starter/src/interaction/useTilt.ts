// Module 5a: pointer-tilt physics. A damped spring with inertia: the
// object leans toward the pointer, overshoots a little and settles.
// Attach the returned ref to any group or mesh.
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Object3D } from 'three';
import { isReducedMotion } from '../motion/reduced';
import { pointerStore } from './pointer';

interface Spring { x: number; v: number }

/** Semi-implicit Euler step; stiffness k, damping c, inertia via v. */
export function stepSpring(s: Spring, to: number, dt: number, k = 70, c = 9) {
  s.v += (k * (to - s.x) - c * s.v) * dt;
  s.x += s.v * dt;
}

export function useTilt<T extends Object3D>(max = 0.35, k = 70, c = 9) {
  const ref = useRef<T>(null);
  const sx = useRef<Spring>({ x: 0, v: 0 });
  const sy = useRef<Spring>({ x: 0, v: 0 });
  useFrame((_, delta) => {
    const o = ref.current;
    if (!o || isReducedMotion()) return;
    const dt = Math.min(delta, 1 / 30);
    const { x, y } = pointerStore.get();
    stepSpring(sx.current, -y * max, dt, k, c);
    stepSpring(sy.current, x * max, dt, k, c);
    o.rotation.x = sx.current.x;
    o.rotation.y = sy.current.x;
  });
  return ref;
}
