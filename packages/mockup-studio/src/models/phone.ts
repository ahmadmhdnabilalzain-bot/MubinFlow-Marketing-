// Phones and folding phones, on their own, in pairs, on a stone, in a
// hand. Units are centimetres; the page fits every model to the frame.
import type { MarketingModel, MarketingPart } from "../types";
import { ALU, BLACK, box, cyl, face, inGroup, mat, model, rock, TITAN }
  from "./helpers";

const W = 7.6, H = 16.2, D = 0.82;

/** One phone: frame, glass, island, camera plateau, side keys. The
 * design goes on the screen only when `art` is true. */
export function phoneParts(art = true): MarketingPart[] {
  const lens = (x: number, y: number): MarketingPart => cyl("lens", 0.62,
    0.34, [-W / 2 + 1.9 + x, H / 2 - 2.1 - y, -D / 2 - 0.3], BLACK,
    [90, 0, 0]);
  const screen = face("screen", W - 0.5, H - 0.5, [0, 0, D / 2 + 0.012],
    { r: 0.95, screen: true, empty: "#1c2433" });
  if (!art) delete screen.art;
  return [box("body", W, H, D, 1.15, [0, 0, 0], TITAN), screen,
    box("island", 2.1, 0.55, 0.05, 0.27, [0, H / 2 - 0.95, D / 2 + 0.03],
      BLACK),
    box("plateau", 3.7, 3.7, 0.22, 0.9, [-W / 2 + 2.2, H / 2 - 2.4,
      -D / 2 - 0.1], mat("#a9a49c", 0.3, 0.85)),
    lens(0.2, 0.2), lens(0.2, 1.65), lens(1.65, 0.9),
    box("key", 0.14, 1.9, 0.36, 0.06, [W / 2 + 0.02, 2.4, 0], ALU),
    box("key2", 0.14, 1.2, 0.36, 0.06, [-W / 2 - 0.02, 3.2, 0], ALU)];
}

/** A hand: palm, four fingers and a thumb from soft shapes. */
export function handParts(): MarketingPart[] {
  const skin = mat("#c8906c", 0.65, 0);
  const out: MarketingPart[] = [{ id: "palm", material: skin,
    shape: { kind: "rbox", w: 7.6, h: 8.6, d: 2.2, r: 1.1 },
    at: [0.2, -9.8, -1.6] }];
  for (let i = 0; i < 4; i++) {
    out.push({ id: `finger${i}`, material: skin,
      shape: { kind: "cyl", r: 0.72, h: 4.6 },
      at: [W / 2 + 0.6, -6.5 + i * 2.1 - 1.2, -0.2], rot: [0, 0, 90] });
  }
  out.push({ id: "thumb", material: skin,
    shape: { kind: "cyl", r: 0.85, h: 5 }, at: [-W / 2 - 0.4, -4.5, 0.2],
    rot: [0, 0, 20] });
  return out;
}

function fold(id: string, name: string, wide: boolean): MarketingModel {
  const w = wide ? 15.4 : 7.4, h = wide ? 10.8 : 16.2;
  const half = (s: 1 | -1): MarketingPart[] => [
    box(`pane${s}`, w, h, 0.6, 0.9, [s * (w / 2 + 0.05), 0, 0], TITAN),
    face(`screen${s}`, w - 0.4, h - 0.4, [s * (w / 2 + 0.05), 0, 0.31],
      { screen: true, r: 0.7, empty: "#1c2433",
        rect: s === 1 ? [0.5, 0, 1, 1] : [0, 0, 0.5, 1] })];
  const open = wide ? 0 : 38;
  const parts = [...inGroup("l", half(-1)), ...inGroup("r", half(1))];
  return model(id, "phone", name, wide
    ? "A book-style folding phone opened flat, one design across both "
      + "halves." : "A tall folding phone half open, the design split "
      + "across the fold.", parts, { poses: wide ? ["tabletop", "high",
      "angled", "overhead", "front"] : ["hero", "front", "angled", "side",
      "back"], aspect: (2 * w) / h, groups: {
      l: { at: [0, 0, 0], rot: [0, open, 0] },
      r: { at: [0, 0, 0], rot: [0, -open, 0] } } });
}

export function phoneModels(): MarketingModel[] {
  const a = 0.462;
  const duo = [...inGroup("a", phoneParts()),
    ...inGroup("b", phoneParts(false))];
  const lean = [...inGroup("p", phoneParts()),
    rock([0, -11.3, -6.5], 1.2)];
  return [
    model("device", "phone", "Phone Mockup", "A flagship phone, the "
      + "design on its screen.", phoneParts(), { poses: ["standing",
      "leaning", "hero", "front", "angled", "side", "back", "top"],
    aspect: a }),
    model("phone-duo", "phone", "Phone Duo Mockup", "Two phones: the "
      + "design on the front one, its back beside it.", duo, { poses:
      ["hero", "front", "angled", "side", "cover", "back"], aspect: a,
    groups: { a: { at: [-4.6, 0, 1.2], rot: [0, 0, 0] },
      b: { at: [4.8, 0.6, -1.2], rot: [0, 180, 0] } } }),
    model("rock-phone", "phone", "Rock Phone Mockup", "A phone leaning "
      + "on a smooth stone.", lean, { poses: ["overhead", "low", "corner",
      "side"], aspect: a, floor: true, groups: {
      p: { at: [0, 0, 0], rot: [-10, 0, 0] } } }),
    model("hand", "phone", "Phone in Hand Mockup", "A phone held in an "
      + "open hand.", [...phoneParts(), ...handParts()], { poses:
      ["standing", "leaning", "hero", "front", "angled", "side", "held"],
    aspect: a }),
    fold("fold", "Duo Fold Mockup", false),
    fold("wide-fold", "Wide Fold Mockup", true),
  ];
}
