// Signs and stages: billboard, signboard, banner, conference stage.
import type { MarketingModel, MarketingPart } from "../types";
import { box, cyl, face, mat, model } from "./helpers";

const steel = mat("#6c7078", 0.45, 0.8);
const P = ["hero", "front", "side", "angled", "back"];

function billboard(): MarketingModel {
  const w = 48, h = 24;
  const lamps = [-16, 0, 16].map((x, i) => box(`lamp${i}`, 3, 1, 2.2, 0.3,
    [x, h / 2 + 1.6, 1.8], mat("#f4f0dc", 0.4, 0, { emissive: "#fff3c4" })));
  const parts = [box("frame", w + 1.6, h + 1.6, 1.2, 0.3, [0, 0, 0], steel),
    face("art", w, h, [0, 0, 0.62], { material: mat("#f4f2ec", 0.6, 0),
      empty: "#dcd8cf" }),
    cyl("postL", 0.8, 34, [-14, -h / 2 - 15, -0.4], steel),
    cyl("postR", 0.8, 34, [14, -h / 2 - 15, -0.4], steel), ...lamps];
  return model("billboard", "sign", "Billboard Mockup", "A roadside "
    + "billboard on two posts, lit from above.", parts, { poses: P,
    aspect: 2, floor: true, mood: "daylight" });
}

function signboard(): MarketingModel {
  const wood = mat("#7d5a3c", 0.8, 0);
  const parts = [cyl("post", 0.9, 30, [0, -15, -0.6], wood),
    box("board", 26, 17, 1.4, 0.4, [0, 4, 0], mat("#f2eee6", 0.6, 0)),
    face("art", 24.6, 15.6, [0, 4, 0.708], { empty: "#dcd8cf",
      material: mat("#f2eee6", 0.6, 0) })];
  return model("signboard", "sign", "Signboard Mockup", "A shopfront "
    + "signboard on a post.", parts, { poses: P, aspect: 24.6 / 15.6,
    floor: true, mood: "daylight" });
}

function banner(): MarketingModel {
  const cloth = mat("#f0ece2", 0.9, 0);
  const parts: MarketingPart[] = [cyl("pole", 0.45, 34, [0, 2, -0.2],
    steel), cyl("arm", 0.35, 12, [0, 17.4, 0], steel, [0, 0, 90]),
  { id: "cloth", material: cloth, at: [0, 5, 0.6],
    shape: { kind: "sheet", w: 9, h: 24, bulge: 0.7 } },
  { id: "print", material: cloth, at: [0, 5, 0.6],
    shape: { kind: "sheet", w: 9, h: 24, bulge: 0.74 },
    art: { empty: "#dcd8cf" } },
  box("base", 10, 1, 8, 0.4, [0, -15.5, 0], steel)];
  return model("banner", "sign", "Banner Mockup", "A pole banner "
    + "hung from a bracket.", parts, { poses: P, aspect: 9 / 24,
    floor: true, mood: "daylight" });
}

function stage(): MarketingModel {
  const beam = (x: number, i: number): MarketingPart => ({ id: `beam${i}`,
    stage: true,
    material: mat("#fff2c9", 0.5, 0, { opacity: 0.12,
      emissive: "#ffe9a8" }), at: [x, 22, 6], rot: [0, 0, x < 0 ? -12 : 12],
    shape: { kind: "cyl", r: 7, h: 38, top: 0.6 } });
  const parts = [box("floor", 90, 1.6, 44, 0.3, [0, -19.2, 4],
    mat("#1d1f26", 0.5, 0.2)),
  box("wall", 66, 38, 1.8, 0.4, [0, 0, -6], mat("#14161c", 0.5, 0.3)),
  face("art", 63, 35, [0, 0, -5.08], { screen: true, empty: "#1c2433" }),
  box("podium", 6, 11, 5, 0.5, [-20, -12.6, 8], mat("#2a2d36", 0.5, 0.3)),
  beam(-26, 0), beam(26, 1)];
  return model("stage", "sign", "Conference Stage Mockup", "A "
    + "conference stage with a wide LED wall behind the podium.", parts,
  { poses: ["front", "hero", "low", "high", "side"], aspect: 63 / 35,
    mood: "stage", floor: true });
}

export const signModels = (): MarketingModel[] => [billboard(),
  signboard(), banner(), stage()];
