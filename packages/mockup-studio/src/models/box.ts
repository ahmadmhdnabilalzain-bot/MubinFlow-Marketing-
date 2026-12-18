// Boxes: cube, half-open, open, gable, match, shipping, carrier, mailer.
import type { MarketingModel, MarketingPart } from "../types";
import { box, cyl, face, inGroup, KRAFT, mat, model, PAPER } from "./helpers";

const card = mat("#f1ece2", 0.8, 0);
const inside = mat("#8f8472", 0.95, 0);

/** A rectangular carton: body, the design on its front and top. */
function carton(w: number, h: number, d: number, m = card,
  topArt = true): MarketingPart[] {
  const top = face("top", w - 0.1, d - 0.1, [0, h / 2 + 0.008, 0],
    { rot: [-90, 0, 0], material: m, empty: "#e0dacd",
      rect: [0, 0, 1, 0.4] });
  if (!topArt) delete top.art;
  return [box("body", w, h, d, 0.25, [0, 0, 0], m),
    face("front", w - 0.1, h - 0.1, [0, 0, d / 2 + 0.008], { material: m,
      empty: "#e0dacd" }), top];
}

function lidded(id: string, name: string, about: string, openDeg: number,
  poses: string[]): MarketingModel {
  const w = 12, h = 7, d = 9;
  const lid = inGroup("lid", [box("lid", w, 0.5, d, 0.2, [0, 0.25, d / 2],
    card), face("lidart", w - 0.1, d - 0.1, [0, 0.51, d / 2],
    { rot: [-90, 0, 0], material: card, empty: "#e0dacd" })]);
  const body = [box("tray", w, h, d, 0.25, [0, 0, 0], card),
    box("well", w - 0.8, 0.2, d - 0.8, 0.1, [0, h / 2 - 0.1, 0], inside),
    face("front", w - 0.1, h - 0.1, [0, 0, d / 2 + 0.008], { material: card,
      empty: "#e0dacd" })];
  return model(id, "box", name, about, [...body, ...lid], { poses,
    aspect: w / h, floor: true, groups: { lid: { at: [0, h / 2,
      -d / 2], rot: [-openDeg, 0, 0] } } });
}

function gable(): MarketingModel {
  const w = 9, h = 8, d = 6, slope = 38;
  const len = (d / 2) / Math.cos(slope * Math.PI / 180);
  const roof = (g: string, z: number): MarketingPart[] => inGroup(g, [
    box("roof", w + 0.4, 0.3, len, 0.1, [0, 0.15, z * len / 2], card)]);
  const parts = [box("body", w, h, d, 0.2, [0, 0, 0], card),
    face("front", w - 0.1, h - 0.1, [0, 0, d / 2 + 0.008], { material: card,
      empty: "#e0dacd" }), ...roof("rf", -1), ...roof("rb", 1),
    box("handle", 3, 0.5, 0.5, 0.2, [0, h / 2 + 2.9, 0], card)];
  return model("gable-box", "box", "Gable Box Mockup", "A gift box "
    + "with a pitched, carry-handle roof.", parts, { poses: ["hero",
    "front", "high", "side", "back"], aspect: w / h, floor: true,
  groups: { rf: { at: [0, h / 2, d / 2], rot: [slope, 0, 0] },
    rb: { at: [0, h / 2, -d / 2], rot: [-slope, 0, 0] } } });
}

function match(): MarketingModel {
  const sleeve = [box("sleeve", 5.4, 1.5, 3.6, 0.1, [0, 0, 0], card),
    face("top", 5.3, 3.5, [0, 0.758, 0], { rot: [-90, 0, 0], material: card,
      empty: "#e0dacd" })];
  const tray = inGroup("tray", [box("tray", 5, 1.2, 3.3, 0.08, [0, 0, 0],
    KRAFT), box("well", 4.5, 0.1, 2.9, 0.05, [0, 0.58, 0], inside),
  ...[-1.6, -0.8, 0, 0.8, 1.6].map((x, i) => cyl(`m${i}`, 0.16, 4.2,
    [x, 0.8, 0], mat("#c99a5f", 0.8, 0), [0, 0, 90]))]);
  return model("matchbox", "box", "Matchbox Mockup", "A matchbox with "
    + "its tray slid out.", [...sleeve, ...tray], { poses: ["top",
    "table", "angled", "low"], aspect: 5.3 / 3.5, floor: true,
  groups: { tray: { at: [4.6, 0, 0], rot: [0, 0, 0] } } });
}

function shipping(): MarketingModel {
  const tape = mat("#d7c9a8", 0.5, 0);
  const parts = [box("body", 16, 11, 12, 0.2, [0, 0, 0], KRAFT),
    box("tape", 2.4, 0.06, 12.1, 0.02, [0, 5.53, 0], tape),
    face("label", 9, 5.5, [0, -0.5, 6.008], { material: PAPER,
      empty: "#efe9dc" })];
  return model("shipping-box", "box", "Shipping Box Mockup", "A kraft "
    + "shipping carton with a printed label.", parts, { poses: ["hero",
    "front", "high", "side", "back"], aspect: 9 / 5.5, floor: true });
}

function carrier(): MarketingModel {
  const cup = (x: number, i: number) => cyl(`cup${i}`, 3.1, 11,
    [x, 3.5, 0], mat("#f3efe6", 0.5, 0), undefined, 2.5);
  const parts = [box("tray", 15, 1.6, 8, 0.4, [0, -2.3, 0], KRAFT),
    cup(-3.6, 0), cup(3.6, 1),
    box("wall", 15, 5.5, 0.4, 0.2, [0, 0.4, 4], KRAFT),
    face("print", 11, 4, [0, 0.4, 4.208], { material: KRAFT,
      empty: "#c9a374" }),
    box("handle", 5, 8, 0.4, 1.2, [0, 6, 0], KRAFT)];
  return model("carrier", "box", "Cup Carrier Mockup", "A cardboard "
    + "carrier holding two cups.", parts, { poses: ["hero", "front",
    "high", "side", "back"], aspect: 11 / 4, floor: true });
}

function mailer(): MarketingModel {
  const parts = [...carton(15, 4, 11, KRAFT), box("tuck", 15, 0.15, 3, 0.05,
    [0, 2.05, 4.6], mat("#a37c4f", 0.9, 0))];
  return model("mailer", "box", "Mailer Box Mockup", "A flat mailer "
    + "box with a printed lid.", parts, { poses: ["hero", "front", "high",
    "side", "back"], aspect: 15 / 11, floor: true });
}

export function boxModels(): MarketingModel[] {
  const P = ["hero", "front", "high", "side", "back"];
  return [
    model("cube-box", "box", "Cube Box Mockup", "A square carton, "
      + "printed on front and top.", carton(9, 9, 9), { poses: P,
      aspect: 1, floor: true }),
    lidded("ajar-box", "Half-Open Box Mockup", "A box with its lid "
      + "propped half open.", 38, P),
    lidded("open-box", "Open Box Mockup", "A box with its lid thrown "
      + "right back.", 112, P),
    gable(), match(), shipping(), carrier(), mailer(),
  ];
}
