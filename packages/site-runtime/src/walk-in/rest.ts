// The camera at rest: square on, as the folio was pictured. A wide
// window sees it whole; a phone sees one leaf and glides to the faced one.
import { arrivalPose, type Pose, type Rect, type Surface, type Viewport }
  from "./pose";
import type { View } from "./model";

/** A window so narrow that one leaf stands in it at a time. */
export const oneLeaf = (w: Viewport): boolean => w.width / w.height < 0.9;

export function restCamera(calm: boolean, view: View) {
  let pan: number | null = null;
  return (slot: Rect, window: Viewport, leaf: Surface): Pose => {
    const one = oneLeaf(window);
    const [x, y, wide, high] = view.box;
    const goal = one ? leaf.centre[0] : x;
    pan = pan === null || calm ? goal : pan + (goal - pan) * 0.09;
    // a phone sees one leaf and the edges of its neighbours
    const w = one ? leaf.width * 1.16 : wide, h = high;
    const k = Math.min(slot.w / w, slot.h / h);
    const rect = { x: slot.x + (slot.w - w * k) / 2,
      y: slot.y + (slot.h - h * k) / 2, w: w * k, h: h * k };
    return arrivalPose({ centre: [pan, y, 0], right: [1, 0, 0],
      up: [0, 1, 0], normal: [0, 0, 1], width: w, height: h },
    rect, window, view.fov);
  };
}
