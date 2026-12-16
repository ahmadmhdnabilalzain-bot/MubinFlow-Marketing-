// The Marketing window: post cards, a banner, a website outline and a
// queue of drafts. The agent trail ends each run on a lit tick.
import { windowAt, card, tick, dotAt, INK2, CARD, PIC, GREY, MARK }
  from "./kit.mjs";

export function marketing(c, yaw, out) {
  const w = windowAt("mk", c, yaw, 1.3, 0.82, out);
  w.box("top", 0, 0.35, 0.02, 1.22, 0.055, INK2, { d: 0.006 });
  const cols = [-0.46, -0.2, 0.06], rows = [0.16, -0.08];
  const lit = [true, true, false, false, true, false];
  let i = 0;
  for (const lz of rows) for (const lx of cols) {
    card(w, lx, lz, 0.22, 0.19);
    tick(w, lx + 0.075, lz - 0.065, lit[i++]);
  }
  w.box("banner", -0.2, -0.29, 0.02, 0.74, 0.1, CARD, { d: 0.008 });
  w.box("bannerbar", -0.35, -0.29, 0.026, 0.3, 0.035, GREY, { d: 0.004 });
  w.box("page", 0.4, 0.17, 0.02, 0.26, 0.3, INK2, { d: 0.006 });
  w.box("pagehead", 0.4, 0.29, 0.026, 0.22, 0.03, GREY, { d: 0.004 });
  w.box("pageblock", 0.4, 0.17, 0.026, 0.22, 0.1, PIC, { d: 0.004 });
  for (let r = 0; r < 4; r++) {
    const z = -0.02 - r * 0.115;
    w.box("row", 0.44, z, 0.02, 0.2, 0.07, INK2, { d: 0.006 });
    w.box("rowbar", 0.4, z, 0.026, 0.1, 0.02, GREY, { d: 0.004 });
    tick(w, 0.5, z, r < 2);
  }
  trail(w);
  return w;
}

/** The agent: a trail over the approved ticks that ends on a lit tick,
 * with the agent dot sitting on that last tick. */
function trail(w) {
  const pts = [[-0.385, 0.095], [-0.125, 0.095], [-0.125, -0.145]];
  for (let k = 0; k < pts.length - 1; k++) {
    const [x0, z0] = pts[k], [x1, z1] = pts[k + 1];
    const horiz = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const len = Math.hypot(x1 - x0, z1 - z0);
    w.box("trail", (x0 + x1) / 2, (z0 + z1) / 2, 0.05,
      horiz ? len : 0.008, horiz ? 0.008 : len, MARK,
      { d: 0.004, emit: 9, rough: 0.3 });
  }
  dotAt(w, -0.1, -0.12, 0.08, 0.016);
}
