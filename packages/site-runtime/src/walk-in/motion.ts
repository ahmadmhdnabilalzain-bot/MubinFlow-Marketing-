// How the leaves answer: the chosen one comes forward and brightens,
// the others step back.
import { Vector3, type Object3D } from "three";
import type { Leaf } from "./model";

export interface Attention {
  facing: number;
  hovered: number | null;
  /** The leaf the camera is travelling to or from. */
  travelling: number | null;
  inside: boolean;
}

function goals(i: number, a: Attention): { lift: number; light: number } {
  const moving = a.travelling !== null || a.inside;
  const on = a.hovered === null ? a.facing === i : a.hovered === i;
  const lift = moving || !on ? 0 : a.hovered === i ? 1 : 0.35;
  if (a.travelling === i || a.hovered === i) return { lift, light: 1 };
  if (a.hovered !== null) return { lift, light: 0.38 };
  const waiting = a.travelling === null && a.facing !== i;
  return { lift, light: waiting ? 0.82 : 1 };
}

function pose(l: Leaf, up: number): void {
  l.group.position.copy(l.home)
    .addScaledVector(new Vector3(...l.surface.normal), up * 0.16);
  l.group.rotation.y = l.yaw * (1 - 0.3 * up);
}

export function leafMotion(leaves: Leaf[], mirrored: Object3D[],
  calm: boolean) {
  const lift = leaves.map(() => 0), dim = leaves.map(() => 1);
  return (dt: number, a: Attention): void => {
    const k = calm ? 1 : 1 - Math.exp(-dt / 140);
    leaves.forEach((l, i) => {
      const goal = goals(i, a);
      lift[i]! += (goal.lift - lift[i]!) * k;
      dim[i]! += (goal.light - dim[i]!) * k;
      pose(l, calm ? 0 : lift[i]!);
      mirrored[i]!.position.copy(l.group.position);
      mirrored[i]!.quaternion.copy(l.group.quaternion);
      l.screen.material.color.setScalar(dim[i]!);
    });
  };
}
