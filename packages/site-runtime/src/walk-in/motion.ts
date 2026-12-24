// How the leaves move: the outer two open on arrival, the chosen one
// turns to face and brightens, the others step back.
import { Vector3 } from "three";
import type { Leaf } from "./model";
import { spring } from "./spring";

export interface Attention {
  facing: number;
  hovered: number | null;
  /** The leaf the camera is travelling to or from. */
  travelling: number | null;
  inside: boolean;
  /** A narrow window: the facing leaf is the one in the middle. */
  middle: boolean;
}

const FOLD = (35 * Math.PI) / 180;
const UP = new Vector3(0, 1, 0);
/** The folded pose is held this long, so that the opening is seen. */
const HOLD_MS = 220;
/** How far below a shut leaf starts, as a part of its width. */
const RISE = 0.11;

function goals(i: number, a: Attention): { lift: number; light: number } {
  // on the way in the others fall away
  if (a.travelling !== null || a.inside) {
    return a.travelling === i || (a.inside && a.facing === i) ?
      { lift: 0, light: 1 } : { lift: -1, light: 0.22 };
  }
  // at rest every screen is as bright as a real one
  if (a.hovered === null) return { lift: 0, light: 1 };
  return a.hovered === i ? { lift: 1, light: 1 } : { lift: 0, light: 0.72 };
}

/** Whether an engraved leaf should give way to its real screen. */
const wanted = (i: number, a: Attention): boolean =>
  a.hovered === i || a.travelling === i ||
  ((a.inside || a.middle) && a.facing === i);

/** Which side of the folio a leaf hangs on: -1, 0 or 1. */
const sideOf = (l: Leaf): number =>
  Math.abs(l.surface.normal[0]) < 0.05 ? 0 : Math.sign(l.home.x);

/** `up` brings the leaf forward and to face; `fold` shuts an outer leaf
 * back on its hinge, the middle edge staying put. */
function pose(l: Leaf, up: number, fold: number): void {
  const side = sideOf(l), turn = -side * fold * FOLD;
  const yaw = Math.atan2(l.surface.normal[0], l.surface.normal[2]);
  const spin = -yaw * 0.45 * Math.max(0, up) - turn;
  const hinge = new Vector3(...l.surface.right)
    .multiplyScalar(-side * l.surface.width / 2);
  const swung = hinge.clone().applyAxisAngle(UP, -turn);
  // and steps outward, so its inner edge never slides behind the middle
  l.group.position.copy(l.home).add(hinge).sub(swung)
    .add(new Vector3(side * Math.max(0, up) * l.surface.width * 0.09, 0, 0))
    .addScaledVector(new Vector3(...l.surface.normal),
      up * l.surface.width * 0.08);
  if (side) l.group.position.y -= Math.max(0, fold) * l.surface.width * RISE;
  l.group.quaternion.setFromAxisAngle(UP, spin).multiply(l.turned);
  l.group.scale.setScalar(1 + 0.04 * Math.max(0, up));
}

export function leafMotion(leaves: Leaf[], calm: boolean, folded: boolean) {
  const lift = leaves.map(() => 0), dim = leaves.map(() => 1);
  const through = leaves.map((l) => l.engraved ? 0 : 1);
  const fold = { x: folded && !calm ? 1 : 0, v: 0 };
  let held = 0;
  const move = (dt: number, a: Attention): void => {
    const k = calm ? 1 : 1 - Math.exp(-dt / 140);
    if ((held += dt) > HOLD_MS) spring(fold, 0, dt);
    leaves.forEach((l, i) => {
      const goal = goals(i, a);
      lift[i]! += (goal.lift - lift[i]!) * k;
      dim[i]! += (goal.light - dim[i]!) * k;
      pose(l, calm ? 0 : lift[i]!, fold.x);
      if (l.engraved) {
        through[i]! += ((wanted(i, a) ? 1 : 0) - through[i]!) * k;
        l.reveal(through[i]!);
      }
      l.light(dim[i]! * (1 - 0.6 * Math.max(0, fold.x)),
        1 + 0.4 * Math.max(0, lift[i]!));
    });
  };
  return Object.assign(move, { through: (i: number) => through[i]! });
}
