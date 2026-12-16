// The Marketing window: post cards, a banner, a website outline and a
// queue of drafts. The agent trail ends each run on a lit tick.
import { windowAt, card, tick, INK2, PAPER, GREY, MARK, EDGE }
  from "./kit.mjs";

export function marketing(c, yaw, out) {
  const w = windowAt("mk", c, yaw, 1.3, 0.82, out);
  w.box("top", 0, 0.35, 0.02, 1.22, 0.055, INK2, { d: 0.006 });
  const cols = [-0.46, -0.2, 0.06], rows = [0.16, -0.08];
  const lit = [true, true, false, true, false, false];
  let i = 0;
  for (const lz of rows) for (const lx of cols) {
    card(w, lx, lz, 0.22, 0.19);
    tick(w, lx + 0.075, lz - 0.065, lit[i++]);
  }
  w.box("banner", -0.2, -0.29, 0.02, 0.74, 0.1, PAPER, { d: 0.008 });
  w.box("bannerbar", -0.35, -0.29, 0.026, 0.3, 0.035, GREY, { d: 0.004 });
  w.box("page", 0.4, 0.17, 0.02, 0.26, 0.3, INK2, { d: 0.006 });
  w.box("pagehead", 0.4, 0.29, 0.026, 0.22, 0.03, GREY, { d: 0.004 });
  w.box("pageblock", 0.4, 0.17, 0.026, 0.22, 0.1, "#9aa4b1", { d: 0.004 });
  for (let r = 0; r < 4; r++) {
    const z = -0.02 - r * 0.115;
    w.box("row", 0.44, z, 0.02, 0.2, 0.07, INK2, { d: 0.006 });
    w.box("rowbar", 0.4, z, 0.026, 0.1, 0.02, GREY, { d: 0.004 });
    tick(w, 0.5, z, r < 2);
  }
  trail(w);
  return w;
}

/** The agent: a dot, and a trail that runs card to card to a tick. */
function trail(w) {
  const pts = [[-0.46, 0.04], [-0.2, 0.04], [-0.2, 0.2], [0.06, 0.2],
    [0.135, 0.095]];
  for (let k = 0; k < pts.length - 1; k++) {
    const [x0, z0] = pts[k], [x1, z1] = pts[k + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    w.box("trail", (x0 + x1) / 2, (z0 + z1) / 2, 0.034,
      Math.abs(x1 - x0) > Math.abs(z1 - z0) ? len : 0.008,
      Math.abs(x1 - x0) > Math.abs(z1 - z0) ? 0.008 : len, MARK,
      { d: 0.004, emit: 8, rough: 0.3 });
  }
  w.box("dot", -0.46, 0.04, 0.04, 0.04, 0.04, MARK,
    { d: 0.02, emit: 14, rough: 0.2, bevel: 9 });
}
