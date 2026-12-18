// Bags and pouches: sheets bent into pillows, with the design on a
// matching sheet just above the surface.
import type { MarketingMaterial, MarketingModel, MarketingPart }
  from "../types";
import { box, cyl, mat, model } from "./helpers";

const foil = mat("#e4e1d9", 0.35, 0.55, { clearcoat: 0.5 });

type Sheet = { w: number; h: number; bulge: number; pinch?: number;
  taper?: number; waist?: number };

/** A bag: a sheet, and the same sheet again lifted, holding the art. */
function bag(s: Sheet, m: MarketingMaterial, at: [number, number, number]
  = [0, 0, 0], rect?: [number, number, number, number]): MarketingPart[] {
  const body: MarketingPart = { id: "bag", shape: { kind: "sheet", ...s },
    at, material: m };
  const print: MarketingPart = { id: "print", shape: { kind: "sheet", ...s,
    bulge: s.bulge + 0.04 }, at, material: m,
  art: { empty: "#dcd8cf", ...(rect ? { rect } : {}) } };
  return [body, print];
}

const crimp = (id: string, w: number, y: number, m: MarketingMaterial):
  MarketingPart => box(id, w, 1.3, 0.22, 0.08, [0, y, 0], m);

function chips(): MarketingModel {
  const s = { w: 13, h: 20, bulge: 3, pinch: 0.55 };
  const parts = [...bag(s, foil), crimp("top", 13, 10.1, foil),
    crimp("bottom", 13, -10.1, foil)];
  return model("chips-bag", "bag", "Chips Bag Mockup", "A snack bag "
    + "with crimped ends, the design across its front.", parts, { poses:
    ["hero", "front", "tilt", "side", "back"], aspect: 13 / 20,
  floor: true });
}

function coffee(): MarketingModel {
  const s = { w: 11, h: 19, bulge: 2.3, pinch: 0.15, taper: 0.06 };
  const parts = [...bag(s, mat("#2a2523", 0.55, 0, { clearcoat: 0.3 })),
    cyl("valve", 0.9, 0.35, [3.2, 6.6, 1.6], mat("#cfcfcf", 0.4, 0.6),
      [90, 0, 0]), box("fold", 11, 1.2, 0.5, 0.1, [0, 9.4, 0.8],
      mat("#1d1a19", 0.6, 0))];
  return model("coffee-bag", "bag", "Coffee Bag Mockup", "A coffee "
    + "bag with a valve and a folded top.", parts, { poses: ["hero",
    "front", "high", "side", "back"], aspect: 11 / 19, floor: true });
}

function pouch(beans: boolean): MarketingModel {
  const s = { w: 12, h: 17, bulge: 3.2, waist: 0.1 };
  const parts = [...bag(s, mat("#ece6da", 0.5, 0, { clearcoat: 0.3 })),
    box("zip", 11.4, 0.35, 0.3, 0.1, [0, 6.4, 1.4], mat("#bdb8ad", 0.5, 0))];
  if (beans) {
    for (let i = 0; i < 70; i++) {
      const a = i * 2.399, r = 4 + (i % 9) * 1.15;
      parts.push({ id: `bean${i}`, stage: true, shape: { kind: "sphere",
        r: 0.55, sx: 1.3, sy: 0.75, sz: 0.9 }, at: [Math.cos(a) * r,
        -8.4 + (i % 4) * 0.12, Math.sin(a) * r * 0.75 + 2],
      rot: [0, (i * 47) % 180, (i * 23) % 60],
      material: mat("#3a2418", 0.6, 0) });
    }
  }
  return model(beans ? "coffee-bean-bed" : "coffee-pouch", "bag", beans
    ? "Coffee Bean Bed Mockup" : "Coffee Pouch Mockup", beans
    ? "A pouch standing in a drift of roasted beans."
    : "A stand-up pouch with a zip.", parts, { poses: beans ? ["hero",
      "front", "high", "side"] : ["hero", "front", "high", "side", "back"],
  aspect: 12 / 17, floor: true });
}

function tote(): MarketingModel {
  const cloth = mat("#e8e1d2", 0.95, 0);
  const strap = (x: number, z: number, i: number): MarketingPart => ({
    id: `strap${i}`, at: [x, 19, z], material: cloth,
    shape: { kind: "torus", r: 6.5, tube: 0.55, arc: 180 } });
  const parts = [...bag({ w: 34, h: 38, bulge: 2.4 }, cloth),
    strap(-7, 0.2, 0), strap(7, -0.2, 1)];
  return model("tote-bag", "bag", "Tote Bag Mockup", "A canvas tote "
    + "with its straps, printed on the front.", parts, { poses: ["hero",
    "front", "angled"], aspect: 34 / 38, floor: true });
}

export function bagModels(): MarketingModel[] {
  return [chips(), coffee(), pouch(false), pouch(true), tote()];
}
