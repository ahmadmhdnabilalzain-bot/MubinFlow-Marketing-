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
  // on the way in the others fall away
  if (a.travelling !== null || a.inside) {
    return a.travelling === i || (a.inside && a.facing === i) ?
      { lift: 0, light: 1 } : { lift: -1.6, light: 0.22 };
  }
  // at rest every screen is as bright as a real one
  if (a.hovered === null) return { lift: 0, light: 1 };
  return a.hovered === i ? { lift: 1, light: 1 } : { lift: 0, light: 0.72 };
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
