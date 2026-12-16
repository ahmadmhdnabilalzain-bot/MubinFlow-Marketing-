// Small helpers to place boxes on a floating window. Units: metres,
// z up, camera looks along +y. A window faces -y (towards the camera).
const rad = (d) => (d * Math.PI) / 180;
const mm = (m) => Math.round(m * 10000) / 10;

export const INK = "#10151c", INK2 = "#1b2430", EDGE = "#2b3544";
export const PAPER = "#e9edf2", GREY = "#7d8794", MARK = "#f5d442";

export function windowAt(prefix, c, yaw, w, h, out) {
  const a = rad(yaw);
  const at = (lx, lz, front = 0) => [
    c[0] + lx * Math.cos(a) + front * Math.sin(a),
    c[1] + lx * Math.sin(a) - front * Math.cos(a), c[2] + lz];
  let n = 0;
  const box = (id, lx, lz, front, bw, bh, color, o = {}) => {
    out.push({ id: `${prefix}-${id}-${n++}`,
      product: { kind: "box", widthMm: mm(bw), depthMm: mm(o.d ?? 0.006),
        heightMm: mm(bh), bevelMm: o.bevel ?? 1 },
      material: { color, metallic: o.metal ?? 0, roughness: o.rough ?? 0.6,
        emission: o.emit ?? 0 },
      grounded: false,
      transform: { position: at(lx, lz, front), rotationDeg: [0, 0, yaw] } });
  };
  box("bezel", 0, 0, -0.02, w + 0.03, h + 0.03, EDGE,
    { d: 0.018, metal: 0.7, rough: 0.35, bevel: 4 });
  box("face", 0, 0, 0, w, h, INK, { d: 0.03, rough: 0.5, bevel: 3 });
  return { box, at };
}

/** A card: a light block, a darker picture area and one bar. */
export function card(win, lx, lz, cw, ch) {
  win.box("card", lx, lz, 0.02, cw, ch, PAPER, { d: 0.008 });
  win.box("pic", lx, lz + ch * 0.12, 0.026, cw * 0.84, ch * 0.5, "#9aa4b1",
    { d: 0.004 });
  win.box("bar", lx - cw * 0.12, lz - ch * 0.3, 0.026, cw * 0.56, ch * 0.09,
    GREY, { d: 0.004 });
}

export function tick(win, lx, lz, lit) {
  win.box("tick", lx, lz, 0.03, 0.034, 0.034, lit ? MARK : EDGE,
    { d: 0.006, emit: lit ? 6 : 0, rough: 0.4 });
}
