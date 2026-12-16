// Small helpers to place boxes on a floating window. Units: metres,
// z up, camera looks along +y. A window faces -y (towards the camera).
const rad = (d) => (d * Math.PI) / 180;
const mm = (m) => Math.round(m * 10000) / 10;

export const INK = "#10151c", INK2 = "#1b2430", EDGE = "#2b3544";
export const PAPER = "#e9edf2", GREY = "#8b95a3", MARK = "#f5d442";
export const CARD = "#212b38", PIC = "#2e3a4a", SOFT = "#aab4c2";

export function windowAt(prefix, c, yaw, w, h, out) {
  const a = rad(yaw);
  const at = (lx, lz, front = 0) => [
    c[0] + lx * Math.cos(a) + front * Math.sin(a),
    c[1] + lx * Math.sin(a) - front * Math.cos(a), c[2] + lz];
  let n = 0;
  const box = (id, lx, lz, front, bw, bh, color, o = {}) => {
    out.push({ id: `${prefix}-${id}-${n++}`,
      product: { kind: "box", widthMm: mm(bw),
        depthMm: mm((o.d ?? 0.006) * 0.5),
        heightMm: mm(bh), bevelMm: o.bevel ?? 1 },
      material: { color, metallic: o.metal ?? 0, roughness: o.rough ?? 0.6,
        emission: o.emit ?? 0 },
      grounded: false,
      transform: { position: at(lx, lz, front * 0.5),
        rotationDeg: [0, 0, yaw] } });
  };
  box("bezel", 0, 0, -0.02, w + 0.03, h + 0.03, EDGE,
    { d: 0.018, metal: 0.7, rough: 0.35, bevel: 4 });
  box("face", 0, 0, 0, w, h, "#0c1118", { d: 0.03, rough: 0.9, bevel: 2 });
  return { box, at, out, prefix };
}

/** A card: a light block, a darker picture area and one bar. */
/** A round glowing dot: a sphere turned from a half circle. */
export function dotAt(win, lx, lz, front, r) {
  const prof = [];
  for (let k = 0; k <= 8; k++) {
    const a = (Math.PI * k) / 8 - Math.PI / 2;
    prof.push([Math.max(0.01, r * 1000 * Math.cos(a)),
      r * 1000 * (1 + Math.sin(a))]);
  }
  win.out.push({ id: `${win.prefix}-agent`,
    product: { kind: "lathe", profileMm: prof },
    material: { color: MARK, emission: 22, roughness: 0.2 },
    grounded: false, transform: { position: win.at(lx, lz, front * 0.5) } });
}

export function card(win, lx, lz, cw, ch) {
  win.box("card", lx, lz, 0.02, cw, ch, CARD, { d: 0.008 });
  win.box("pic", lx, lz + ch * 0.12, 0.026, cw * 0.84, ch * 0.5, PIC,
    { d: 0.004 });
  win.box("bar", lx - cw * 0.12, lz - ch * 0.3, 0.026, cw * 0.56, ch * 0.09,
    GREY, { d: 0.004 });
}

/** A tick control: a lit one is a check glyph; a waiting one is an
 * empty square. The glyph is a stair of small blocks in the window. */
const CHECK = [[0, 3], [1, 2], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5],
  [7, 6], [8, 7]];
export function tick(win, lx, lz, lit) {
  if (!lit) {
    win.box("tickwait", lx, lz, 0.03, 0.034, 0.034, EDGE, { d: 0.006 });
    return;
  }
  const s = 0.0055;
  for (const [i, j] of CHECK) {
    win.box("tickon", lx + (i - 4) * s, lz + (j - 3.5) * s, 0.034, s, s,
      MARK, { d: 0.006, emit: 7, rough: 0.4, bevel: 0.2 });
  }
}
