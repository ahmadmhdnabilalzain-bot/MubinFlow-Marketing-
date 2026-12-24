// The camera at rest: square on, as the folio was pictured. A wide
// window sees it whole; a phone sees one leaf and glides to the faced one.
import { arrivalPose, FORWARD,
  type Pose, type Rect, type Surface, type Viewport }
  from "./pose";
import type { View } from "./model";

/** A window so narrow that one leaf stands in it at a time. */
export const oneLeaf = (w: Viewport): boolean => w.width / w.height < 0.9;

export function restCamera(calm: boolean, view: View) {
  let pan: number | null = null;
  return (slot: Rect, window: Viewport, leaf: Surface): Pose => {
    const one = oneLeaf(window);
    const [x, y, wide, high] = view.box;
    // where the faced screen rests, behind where the walk meets it
    const home = leaf.centre.map((c, k) => c - leaf.normal[k]! * FORWARD);
    // off the middle a little, so that the next panel shows itself
    const aside = (home[0]! > 0 ? -1 : 1) * leaf.height * 0.165;
    const goal = one ? home[0]! + aside : x;
    pan = pan === null || calm ? goal : pan + (goal - pan) * 0.09;
    // a phone sees one leaf and the edges of its neighbours
    // the panel is nearer square than leaf.width, which is the page shape
    const w = one ? leaf.height * 1.65 : wide;
    const h = one ? leaf.height * 1.35 : high;
    // a side panel stands nearer than the middle one: aim at its depth
    const deep = one ? home[2]! : 0;
    const k = Math.min(slot.w / w, slot.h / h);
    const rect = { x: slot.x + (slot.w - w * k) / 2,
      y: slot.y + (slot.h - h * k) / 2, w: w * k, h: h * k };
    return arrivalPose({ centre: [pan, y, deep], right: [1, 0, 0],
      up: [0, 1, 0], normal: [0, 0, 1], width: w, height: h },
    rect, window, view.fov);
  };
}
