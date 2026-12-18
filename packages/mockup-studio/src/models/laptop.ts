// Laptops: a base with keys and trackpad, and a lid on a hinge whose
// angle is the model's own. Four finishes.
import type { MarketingMaterial, MarketingModel, MarketingPart }
  from "../types";
import { ALU, BLACK, box, face, inGroup, mat, model, rock } from "./helpers";

type Make = { w: number; d: number; t: number; lid: number;
  body: MarketingMaterial; key: string };

function laptopParts(m: Make): MarketingPart[] {
  const top = m.t;
  const keys: MarketingPart[] = [face("deck", m.w - 4, m.d * 0.46,
    [0, top + 0.012, -m.d * 0.16], { rot: [-90, 0, 0], empty: m.key,
    material: mat(m.key, 0.7, 0) })].map((p) => { delete p.art; return p; });
  for (let i = 0; i < 5; i++) {
    keys.push(box(`row${i}`, m.w - 5, 0.55, 0.12, 0.05,
      [0, top + 0.05, -m.d * 0.16 + (i - 2) * 1.35], mat("#25272b", 0.6, 0),
      [-90, 0, 0]));
  }
  keys.push(box("pad", 9.5, 6, 0.1, 0.4,
    [0, top + 0.04, m.d * 0.3], mat("#9c9fa4", 0.35, 0.6), [-90, 0, 0]));
  const lidH = m.w * 0.67;
  const lid = inGroup("lid", [
    box("shell", m.w, lidH, 0.7, 0.5, [0, lidH / 2, -0.35], m.body),
    box("bezel", m.w - 0.6, lidH - 0.6, 0.05, 0.4, [0, lidH / 2, 0.005],
      BLACK),
    face("screen", m.w - 1.6, lidH - 1.6, [0, lidH / 2 - 0.1, 0.045],
      { screen: true, r: 0.15, empty: "#1c2433" })]);
  return [box("base", m.w, top, m.d, 0.5, [0, top / 2, 0], m.body),
    ...keys, ...lid];
}

function laptop(id: string, name: string, about: string, m: Make,
  extra: MarketingPart[] = [], mood: "studio" | "night" | "daylight" =
  "studio", poses: string[] = ["hero", "front", "angled", "side", "top"]):
  MarketingModel {
  const lidH = m.w * 0.67;
  return model(id, "laptop", name, about, [...laptopParts(m), ...extra],
    { poses, mood, aspect: (m.w - 1.6) / (lidH - 1.6), floor: true,
      groups: { lid: { at: [0, m.t, -m.d / 2],
        rot: [-(m.lid - 90), 0, 0] } } });
}

export function laptopModels(): MarketingModel[] {
  const silver = ALU;
  const grey = mat("#4a4d52", 0.34, 1);
  const base: Make = { w: 30, d: 21, t: 1.05, lid: 108, body: silver,
    key: "#1b1c1f" };
  return [
    laptop("laptop", "Laptop Mockup", "A silver laptop open at a "
      + "relaxed angle, the design on its display.", base),
    laptop("night-laptop", "Night Laptop Mockup", "A dark laptop glowing "
      + "in a dark room.", { ...base, body: grey, lid: 112 }, [], "night"),
    laptop("slim-laptop", "Slim Laptop Mockup", "A thin laptop with a "
      + "wide display.", { ...base, t: 0.62, w: 31, d: 21.5, lid: 104 },
    [], "studio", ["hero", "angled", "side", "top", "back"]),
    laptop("rock-laptop", "Rock Laptop Mockup", "A laptop set on a "
      + "boulder.", base, [rock([0, -8.2, 0], 2.4)], "daylight",
    ["hero", "front", "side", "close-up", "top"]),
  ];
}
