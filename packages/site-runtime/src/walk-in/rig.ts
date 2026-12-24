// The camera between two poses. The distance closes by ratio, so the
// walk-in feels even all the way and does not rush at the end.
import { Vector3, type PerspectiveCamera } from "three";
import type { Pose } from "./pose";

export const ease = (t: number): number =>
  t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

export function mixPose(a: Pose, b: Pose, t: number,
  aim = t): Pose {
  const v = (p: readonly [number, number, number]) => new Vector3(...p);
  const target = v(a.target).lerp(v(b.target), aim);
  const from = v(a.position).sub(v(a.target)),
    to = v(b.position).sub(v(b.target));
  const d = from.length() * (to.length() / from.length()) ** t;
  const dir = from.normalize().lerp(to.normalize(), t).normalize();
  const position = target.clone().addScaledVector(dir, d);
  const up = v(a.up).lerp(v(b.up), t).normalize();
  return { position: position.toArray(), target: target.toArray(),
    up: up.toArray() };
}

export function place(camera: PerspectiveCamera, p: Pose): void {
  camera.position.set(...p.position);
  camera.up.set(...p.up);
  camera.lookAt(...p.target);
  camera.updateMatrixWorld();
}

/** The same pose seen a little from one side and above. */
export function orbit(p: Pose, yaw: number, pitch: number): Pose {
  const target = new Vector3(...p.target);
  const arm = new Vector3(...p.position).sub(target);
  const side = new Vector3(0, 1, 0).cross(arm).normalize();
  arm.applyAxisAngle(side, -pitch).applyAxisAngle(new Vector3(0, 1, 0), yaw);
  return { position: arm.add(target).toArray(), target: p.target, up: p.up };
}
