// Six dark waiting panels, matte and unlit: exactly six, in one row
// (wide) or a grid of three columns (phone), each a floating window.
import { windowAt, INK2 } from "./kit.mjs";

export function waiting(c0, step, yaw, out, grid = 0) {
  for (let i = 0; i < 6; i++) {
    const col = grid ? i % grid : i, row = grid ? Math.floor(i / grid) : 0;
    const lift = grid ? 0 : 0.05 * Math.sin(i * 1.1);
    const w = windowAt(`wt${i}`, [c0[0] + col * step, c0[1],
      c0[2] - row * 0.36 + lift], yaw, 0.34, 0.22, out);
    w.box("bar", 0, 0.07, 0.02, 0.27, 0.03, INK2, { d: 0.006 });
  }
}
