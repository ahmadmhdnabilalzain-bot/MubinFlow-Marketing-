// Cards, badges, a lanyard and a glass tile.
import type { MarketingModel, MarketingPart } from "../types";
import { box, CARD, cyl, dune, face, mat, model, PAPER } from "./helpers";

const GOLD = mat("#c9a24a", 0.3, 1);
const ink = mat("#1d3a5f", 0.45, 0, { clearcoat: 0.3 });

/** A card with the design on its front. */
function slab(w: number, h: number, d: number, r: number,
  m = CARD, at: [number, number, number] = [0, 0, 0], tag = "",
  art = true): MarketingPart[] {
  const f = face(`face${tag}`, w - 0.04, h - 0.04, [at[0], at[1],
    at[2] + d / 2 + 0.006], { r: r - 0.02, material: m, empty: "#dcd8cf" });
  if (!art) delete f.art;
  return [box(`slab${tag}`, w, h, d, r, at, m), f];
}

function strap(): MarketingPart[] {
  const band = mat("#1d3a5f", 0.6, 0);
  return [box("strapL", 1.4, 17, 0.12, 0.03, [-2.6, 13.5, -0.1], band,
    [0, 0, -14]), box("strapR", 1.4, 17, 0.12, 0.03, [2.6, 13.5, -0.1],
    band, [0, 0, 14]), box("clip", 2.2, 1.6, 0.4, 0.2, [0, 5.6, 0],
    mat("#bdbfc4", 0.3, 1)), box("slot", 1.6, 0.18, 0.12, 0.08,
    [0, 4.5, 0.08], mat("#101114", 0.5, 0))];
}

export function cardModels(): MarketingModel[] {
  const cc = slab(8.56, 5.4, 0.09, 0.36, ink, [0, 0, 0]);
  cc.push(box("chip", 1.2, 0.95, 0.02, 0.15, [-2.6, 0.4, 0.07], GOLD));
  const stack = [...slab(8.9, 5.1, 0.06, 0.12, PAPER, [0.3, -0.25, -0.18],
    "B", false), ...slab(8.9, 5.1, 0.06, 0.12, PAPER, [0.15, -0.12, -0.09],
    "C", false), ...slab(8.9, 5.1, 0.06, 0.12, PAPER)];
  const standing = [...slab(8.9, 5.1, 0.12, 0.12, PAPER, [0, 2.6, 0]),
    dune([0, -2.2, 0])];
  const badge = [...slab(5.4, 8.6, 0.1, 0.4, CARD), ...strap()];
  const lan = [...slab(5.4, 8.6, 0.1, 0.4, CARD, [0, 0, 0]), ...strap(),
    cyl("ring", 0.5, 0.2, [0, 5.2, 0.1], mat("#bdbfc4", 0.3, 1),
      [90, 0, 0])];
  const tile = [box("glass", 12, 12, 1.1, 0.6, [0, 0, 0], mat("#cfe8ef",
    0.05, 0, { glass: true, opacity: 0.35 })),
  face("print", 11, 11, [0, 0, -0.1], { r: 0.4, empty: "#dcd8cf" })];
  const P = ["hero", "front", "angled"];
  return [
    model("credit-card", "card", "Credit Card Mockup", "A payment card "
      + "with a gold chip, the design across its face.", cc, { poses:
      [...P, "above"], aspect: 8.56 / 5.4 }),
    model("card", "card", "Business Card Mockup", "A stack of business "
      + "cards, the top one printed.", stack, { poses: ["standing",
      "table", "front", "angled", "lifted"], aspect: 8.9 / 5.1 }),
    model("dune-card", "card", "Dune Card Mockup", "A card stood up in "
      + "warm desert sand.", standing, { poses: ["hero", "front", "low"],
      aspect: 8.9 / 5.1, mood: "daylight", floor: true }),
    model("id-badge", "card", "ID Badge Mockup", "A badge on a "
      + "lanyard.", badge, { poses: P, aspect: 5.4 / 8.6 }),
    model("lanyard", "card", "Lanyard Mockup", "A lanyard laid out "
      + "with its badge.", lan, { poses: ["top", "table", "angled", "low"],
      aspect: 5.4 / 8.6, floor: true }),
    model("glass-tile", "card", "Glass Tile Mockup", "The design "
      + "printed behind a thick pane of glass.", tile, { poses: ["photo",
      "front", "side", "close-up"], aspect: 1 }),
  ];
}
