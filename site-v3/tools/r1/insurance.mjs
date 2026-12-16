// The Insurance Brokers window: a still working system. Client rows,
// a renewal calendar, three stepped quotation columns, a claims list.
import { windowAt, INK2, PAPER, GREY } from "./kit.mjs";

export function insurance(c, yaw, out) {
  const w = windowAt("in", c, yaw, 1.3, 0.82, out);
  w.box("top", 0, 0.35, 0.02, 1.22, 0.055, INK2, { d: 0.006 });
  for (let r = 0; r < 6; r++) {
    const z = 0.2 - r * 0.095;
    w.box("client", -0.43, z, 0.02, 0.36, 0.07, INK2, { d: 0.006 });
    w.box("clientbar", -0.5, z, 0.026, 0.14, 0.02, GREY, { d: 0.004 });
  }
  for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) {
    const on = (r * 5 + q) % 4 === 0;
    w.box("day", -0.02 + q * 0.065, 0.24 - r * 0.065, 0.02, 0.052, 0.052,
      on ? PAPER : INK2, { d: 0.006 });
  }
  const heights = [0.16, 0.24, 0.32];
  heights.forEach((h, i) => {
    w.box("quote", 0.0 + i * 0.12, -0.3 + h / 2 - 0.02 + 0.0, 0.02, 0.1, h,
      PAPER, { d: 0.008 });
    w.box("quotebar", i * 0.12, -0.3 + h - 0.06, 0.026, 0.07, 0.02, GREY,
      { d: 0.004 });
  });
  for (let r = 0; r < 5; r++) {
    w.box("claim", 0.5, 0.2 - r * 0.11, 0.02, 0.22, 0.08, INK2,
      { d: 0.006 });
    w.box("claimbar", 0.46, 0.2 - r * 0.11, 0.026, 0.1, 0.02, GREY,
      { d: 0.004 });
  }
  return w;
}
