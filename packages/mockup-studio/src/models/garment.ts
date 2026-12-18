// Clothing and headwear: a shirt from sheets, a cap from a dome.
import type { MarketingModel, MarketingPart } from "../types";
import { box, mat, model } from "./helpers";

function shirt(): MarketingModel {
  const cloth = mat("#2f3b52", 0.95, 0);
  const sheet = (id: string, w: number, h: number, at:
    [number, number, number], rot?: [number, number, number],
  bulge = 1.6): MarketingPart => ({ id, material: cloth, at,
    shape: { kind: "sheet", w, h, bulge, waist: 0.07 },
    ...(rot ? { rot } : {}) });
  const parts: MarketingPart[] = [sheet("torso", 44, 60, [0, 0, 0]),
    sheet("sleeveL", 17, 20, [-27, 21, 0.2], [0, 0, 62], 1),
    sheet("sleeveR", 17, 20, [27, 21, 0.2], [0, 0, -62], 1),
    { id: "collar", at: [0, 30, 0.2], material: mat("#263146", 0.95, 0),
      shape: { kind: "torus", r: 6, tube: 0.9, arc: 360 }, rot: [90, 0, 0] },
    { id: "print", at: [0, 8, 2.0], material: cloth,
      shape: { kind: "plane", w: 24, h: 24 },
      art: { empty: "#d5d0c6" } }];
  return model("t-shirt", "garment", "T-Shirt Mockup", "A cotton "
    + "tee laid out, the design printed on the chest.", parts, { poses:
    ["hero", "front", "back"], aspect: 1, floor: true });
}

function cap(): MarketingModel {
  const cloth = mat("#2d3340", 0.9, 0);
  const parts: MarketingPart[] = [{ id: "dome", material: cloth,
    at: [0, 0, 0], shape: { kind: "sphere", r: 9, sy: 0.82 } },
  { id: "peak", material: cloth, at: [0, -3.4, 10.4], rot: [12, 0, 0],
    shape: { kind: "rbox", w: 15, h: 0.5, d: 11, r: 4 } },
  { id: "button", material: mat("#aeb3bd", 0.5, 0.2), at: [0, 7.3, 0],
    shape: { kind: "sphere", r: 0.9 } },
  { id: "patch", material: cloth, at: [0, 1.4, 9.05], rot: [-8, 0, 0],
    shape: { kind: "plane", w: 8, h: 5, r: 0.6 }, art: { empty: "#e8e1d2" } },
  box("band", 0.01, 0.01, 0.01, 0, [0, 0, 0], cloth)];
  parts.pop();
  return model("cap", "garment", "Cap Mockup", "A baseball cap with a "
    + "patch on the front panel.", parts, { poses: ["full", "cap", "patch"],
    aspect: 8 / 5, floor: true });
}

export const garmentModels = (): MarketingModel[] => [shirt(), cap()];
