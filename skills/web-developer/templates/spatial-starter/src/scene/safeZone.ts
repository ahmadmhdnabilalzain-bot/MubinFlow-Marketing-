// Text safe zone. The copy block's screen rectangle is published by the
// overlay; every scene object calls safeFactor() each frame and shrinks
// to 0 (smoothly) before it can cross the copy. The same call caps how
// large an object may look on screen, tighter on narrow screens.
import { Vector3, type Camera } from 'three';
import { createStore } from '../store';

export const textBox = createStore({
  x0: 0, y0: 0, x1: 0, y1: 0, valid: false,
});

const FADE_PX = 140;
const tmp = new Vector3();

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Screen-space cap on an object's diameter, as a share of min(w, h). */
export const sizeCap = (width: number) => (width < 700 ? 0.2 : 0.36);

export function safeFactor(
  pos: Vector3,
  worldRadius: number,
  camera: Camera & { fov?: number },
  size: { width: number; height: number },
): number {
  tmp.copy(pos).applyMatrix4(camera.matrixWorldInverse);
  const depth = -tmp.z;
  if (depth < 0.5) return 1;
  const tan = Math.tan(((camera.fov ?? 32) * Math.PI) / 360);
  const px = size.height / 2 / (tan * depth);
  const sx = size.width / 2 + (tmp.x * px);
  const sy = size.height / 2 - (tmp.y * px);
  const r = worldRadius * px;
  let f = Math.min(1, (sizeCap(size.width) * Math.min(size.width,
    size.height)) / (2 * r || 1));
  const b = textBox.get();
  if (b.valid) {
    const dx = Math.max(b.x0 - sx, 0, sx - b.x1);
    const dy = Math.max(b.y0 - sy, 0, sy - b.y1);
    f *= smooth((Math.hypot(dx, dy) - r * f * 0.9) / FADE_PX);
  }
  return f;
}
