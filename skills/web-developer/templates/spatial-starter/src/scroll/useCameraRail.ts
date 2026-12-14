// Module 2b: scroll progress -> camera path along Z. Stops are
// CatmullRom keyframes; the camera eases to the sampled point with
// frame-rate independent damping, so wheel jumps never snap the view.
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { CatmullRomCurve3, MathUtils, Vector3 } from 'three';
import { STOPS, type DepthStop } from '../config';
import { isReducedMotion } from '../motion/reduced';
import { scrollStore } from './scrollStore';

const v = (p: number[]) => new Vector3(p[0], p[1], p[2]);

/** Curves are built once from the stops; sample with t in 0..1. */
export function buildRail(stops: DepthStop[]) {
  const pos = new CatmullRomCurve3(stops.map((s) => v(s.camera)));
  const aim = new CatmullRomCurve3(stops.map((s) => v(s.aim)));
  return { pos, aim };
}

/** Distance multiplier that keeps the subject framed on tall screens. */
export function portraitPullback(aspect: number): number {
  return Math.max(1, Math.pow(1.6 / aspect, 0.55));
}

/** Index of the stop nearest to progress p. */
export function nearestStop(p: number, stops: DepthStop[] = STOPS): number {
  let best = 0;
  stops.forEach((s, i) => {
    if (Math.abs(s.at - p) < Math.abs(stops[best].at - p)) best = i;
  });
  return best;
}

export function useCameraRail(damping = 4.5): void {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const rail = useMemo(() => buildRail(STOPS), []);
  const pos = useRef(new Vector3());
  const look = useRef(new Vector3());
  const target = useRef(new Vector3());
  const aim = useRef(new Vector3());
  const smooth = useRef(0);

  useFrame((_, dt) => {
    const reduced = isReducedMotion();
    const p = reduced ? 0 : scrollStore.get().progress;
    smooth.current = MathUtils.damp(smooth.current, p, damping, dt);
    rail.pos.getPoint(smooth.current, target.current);
    rail.aim.getPoint(smooth.current, aim.current);
    look.current.copy(aim.current);
    pos.current.copy(target.current);
    // Portrait screens see less sideways: pull back to keep the subject.
    const back = portraitPullback(aspect);
    pos.current.sub(look.current).multiplyScalar(back).add(look.current);
    camera.position.copy(pos.current);
    camera.lookAt(look.current);
  });
}
