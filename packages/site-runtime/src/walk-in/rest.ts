// The camera at rest: the whole folio on a wide window, one leaf on a
// phone, gliding to whichever leaf is faced.
import { arrivalPose, type Pose, type Rect, type Viewport } from "./pose";

export function restCamera(calm: boolean, fov: number) {
  let pan: number | null = null;
  return (slot: Rect, view: Viewport, leafX: number): Pose => {
    const one = view.width / view.height < 0.9;
    const goal = one ? leafX : 0;
    pan = pan === null || calm ? goal : pan + (goal - pan) * 0.09;
    // a phone sees one leaf and the edges of its neighbours
    const w = one ? 2.55 : 6.3, h = 2.0;
    const k = Math.min(slot.w / w, slot.h / h);
    const rect = { x: slot.x + (slot.w - w * k) / 2,
      y: slot.y + (slot.h - h * k) / 2, w: w * k, h: h * k };
    return arrivalPose({ centre: [pan, 0.97, 0], right: [1, 0, 0],
      up: [0, 1, 0], normal: [0, 0, 1], width: w, height: h },
    rect, view, fov);
  };
}
