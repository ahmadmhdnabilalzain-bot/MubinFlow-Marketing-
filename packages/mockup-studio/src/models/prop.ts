// Small things: a vial, a lighter, chopsticks in a paper sleeve.
import type { MarketingModel, MarketingPart } from "../types";
import { box, cyl, face, mat, model, PAPER } from "./helpers";

function vial(): MarketingModel {
  const glass = mat("#d9eef2", 0.05, 0, { glass: true, opacity: 0.28 });
  const parts: MarketingPart[] = [cyl("tube", 1.9, 9, [0, 0, 0], glass),
    cyl("liquid", 1.7, 5.4, [0, -1.4, 0], mat("#e9b44c", 0.2, 0,
      { opacity: 0.8 })),
    { id: "label", at: [0, 0.2, 0], material: mat("#f4f2ec", 0.6, 0),
      shape: { kind: "cyl", r: 1.93, h: 4.6 },
      art: { empty: "#dcd8cf" } },
    cyl("cap", 2, 1.6, [0, 5.2, 0], mat("#1c1d20", 0.4, 0.3))];
  return model("vial", "prop", "Vial Mockup", "A glass vial with a "
    + "wrap-around label.", parts, { poses: ["top", "table", "angled",
    "low"], aspect: 3.6, floor: true });
}

function lighter(): MarketingModel {
  const parts = [box("body", 3.7, 6.6, 1.2, 0.5, [0, -0.8, 0],
    mat("#2b6b8f", 0.3, 0.5, { clearcoat: 0.6 })),
  face("print", 3.2, 5.2, [0, -1.1, 0.608], { r: 0.3, empty: "#dcd8cf",
    material: mat("#f4f2ec", 0.5, 0) }),
  box("head", 3.7, 2.4, 1.2, 0.4, [0, 3.6, 0], mat("#cfd2d6", 0.25, 1)),
  cyl("wheel", 0.55, 0.9, [-0.4, 5, 0], mat("#8e9096", 0.5, 0.9),
    [0, 0, 90])];
  return model("lighter", "prop", "Lighter Mockup", "A pocket lighter "
    + "with a printed panel.", parts, { poses: ["top", "table", "angled",
    "low"], aspect: 3.2 / 5.2, floor: true });
}

function chopsticks(): MarketingModel {
  const wood = mat("#c89a62", 0.75, 0);
  const parts = [cyl("a", 0.32, 22, [-0.7, 0, 0.2], wood, [90, 0, 4], 0.2),
    cyl("b", 0.32, 22, [0.7, 0, 0.2], wood, [90, 0, -4], 0.2),
    box("sleeve", 5, 2.6, 0.5, 0.1, [0, 0, 0.5], PAPER),
    face("print", 4.8, 2.4, [0, 0, 0.758], { material: PAPER,
      empty: "#dcd8cf" })];
  return model("chopsticks", "prop", "Chopsticks Mockup", "A pair of "
    + "chopsticks in a printed paper sleeve.", parts, { poses: ["top",
    "table", "angled", "low"], aspect: 4.8 / 2.4, floor: true });
}

export const propModels = (): MarketingModel[] => [vial(), lighter(),
  chopsticks()];
