// Marks drawn for the kit (LEDGER 4rf): plain filled shapes with wide
// counters and heavy strokes, so a mark stays whole on a card, in a
// small e-mail signature and as a stamp. Each uses only paths, rects
// and circles with a solid fill, no stroke or gradient, which the
// brand kit can carry. They are not catalogue pages: they sit beside
// the 75 and are found by `marketingLogo` like the others.
import { circle, n, part, path, polar, rect, spin, type P } from "./kit";
import type { MarketingLogo, MarketingLogoType } from "./types";

type Def = { id: string; name: string; family: MarketingLogo["family"];
  about: string; category: string; tags: string[]; roles: string[];
  colours: string[]; type: MarketingLogoType;
  draw: MarketingLogo["draw"] };

const pts = (a: P[]) => `M${a.map((p) => `${n(p[0])} ${n(p[1])}`)
  .join("L")}Z`;

const DEFS: Def[] = [
  { id: "date-palm", name: "Date palm", family: "nature",
    about: "A palm with three broad fronds on a straight trunk.",
    category: "Nature", tags: ["palm", "date", "desert", "heritage", "green"],
    roles: ["fronds", "trunk"], colours: ["#2f7d4f", "#8a5a2b"],
    type: { font: "dm-serif", layout: "stack" },
    draw: (c) => path("M45 94L48 56H56L59 94Z", c[1]!)
      + [-55, 0, 55].map((a, i) => part(i, `<g transform="`
        + `translate(52 38) rotate(${a})">${path("M0 0C20 -8 22 -26 0 "
        + "-34C-22 -26 -20 -8 0 0Z", c[0]!)}</g>`)).join("") },
  { id: "arch-door", name: "Arch pair", family: "solid",
    about: "A tall pointed arch beside a short one.",
    category: "Architecture", tags: ["arch", "pair", "mosque", "welcome",
      "blue"], roles: ["tall", "short"], colours: ["#1f4e79", "#e0a526"],
    type: { font: "archivo", layout: "side" },
    draw: (c) => path("M8 94V44C8 26 22 14 34 4C46 14 60 26 60 44V94Z",
      c[0]!) + part(1, path("M68 94V62C68 52 76 46 82 40C88 46 96 52 96 "
      + "62V94Z", c[1]!)) },
  { id: "dune-bands", name: "Dune bands", family: "tile",
    about: "Three broad dune bands, each a different colour.",
    category: "Abstract", tags: ["dune", "waves", "bands", "sand", "warm"],
    roles: ["top", "middle", "base"],
    colours: ["#c8a24a", "#b5651d", "#7a3b12"],
    type: { font: "poppins", layout: "side" },
    draw: (c) => path("M8 8H92V28C74 18 58 38 40 28C28 22 18 24 8 30Z",
      c[0]!) + part(1, path("M8 40C18 34 28 32 40 40C58 50 74 30 92 40V"
      + "58C74 48 58 68 40 58C28 52 18 54 8 60Z", c[1]!))
      + part(2, path("M8 72C18 66 28 64 40 72C58 82 74 62 92 72V92H8Z",
        c[2]!)) },
  { id: "coffee-bean", name: "Coffee bean", family: "nature",
    about: "A fat bean cut in two halves, with a small drop above.",
    category: "Food", tags: ["coffee", "bean", "cafe", "roast", "brown"],
    roles: ["bean", "drop"], colours: ["#5a3a22", "#c8913a"],
    type: { font: "dm-serif", layout: "side" },
    draw: (c) => `<g transform="rotate(-30 50 58)">${path("M42 22C20 "
      + "26 12 44 12 62C12 80 24 92 42 94C46 80 38 74 44 62C50 48 40 40 "
      + "42 22Z", c[0]!)}${part(2, path("M58 22C80 26 88 44 88 62C88 80 "
      + "76 92 58 94C54 80 62 74 56 62C50 48 60 40 58 22Z", c[0]!))}</g>`
      + circle(80, 14, 8, c[1]!) },
  { id: "dhow-sails", name: "Dhow sails", family: "solid",
    about: "Two sails and a curved hull of a dhow.",
    category: "Travel", tags: ["dhow", "sail", "sea", "trade", "navy"],
    roles: ["sail", "sail2", "hull"],
    colours: ["#1d6fa5", "#8ec5e6", "#16324f"],
    type: { font: "inter", layout: "side" },
    draw: (c) => path("M46 8V62H12Z", c[0]!)
      + part(1, path("M54 22V62H88Z", c[1]!)) + part(2, path("M8 70H92C84 "
      + "86 72 92 58 92H42C28 92 16 86 8 70Z", c[2]!)) },
  { id: "petal-six", name: "Six petals", family: "radial",
    about: "Six fat petals around an empty centre.",
    category: "Abstract", tags: ["petal", "flower", "six", "bloom", "pink"],
    roles: ["petals", "dot"], colours: ["#c2185b", "#f6b93b"],
    type: { font: "poppins", layout: "stack" },
    draw: (c) => spin(6, 50, 50, () => path("M50 50C34 38 36 14 50 8C64 "
      + "14 66 38 50 50Z", c[0]!)) + circle(50, 50, 9, c[1]!) },
  { id: "sun-wedges", name: "Sun wedges", family: "radial",
    about: "A half sun made of three bold wedges.",
    category: "Symbol", tags: ["sun", "dawn", "wedge", "rise", "orange"],
    roles: ["wedges", "base"], colours: ["#e76f00", "#6a2c0c"],
    type: { font: "archivo", layout: "under" },
    draw: (c) => [0, 1, 2].map((i) => {
      const a = 180 + i * 60 + 5, b = 180 + (i + 1) * 60 - 5;
      return part(i, path(pts([[50, 74], polar(50, 74, 62, a),
        polar(50, 74, 62, b)]), c[0]!));
    }).join("") + part(5, rect(8, 82, 84, 12, 4, c[1]!)) },
  { id: "step-tower", name: "Step tower", family: "solid",
    about: "A stepped tower of three blocks and a small top.",
    category: "Architecture", tags: ["tower", "steps", "city", "growth",
      "grey"], roles: ["blocks", "top"], colours: ["#44546a", "#e0a526"],
    type: { font: "bebas", layout: "side", caps: true },
    draw: (c) => path("M8 94V62H26V44H44V26H62V44H80V62H92V94Z", c[0]!)
      + part(1, rect(44, 4, 18, 14, 3, c[1]!)) },
  { id: "block-grid", name: "Block grid", family: "tile",
    about: "A grid of nine rounded blocks in three colours.",
    category: "Geometric", tags: ["grid", "blocks", "nine", "tile",
      "modern"], roles: ["a", "b", "c"],
    colours: ["#0d6e6e", "#f4a259", "#bc4b51"],
    type: { font: "inter", layout: "side", caps: true },
    draw: (c) => Array.from({ length: 9 }, (_, i) => part(i,
      rect(8 + (i % 3) * 30, 8 + Math.floor(i / 3) * 30, 24, 24, 6,
        c[(i + Math.floor(i / 3)) % 3]!))).join("") },
  { id: "leaf-duo", name: "Leaf duo", family: "nature",
    about: "Two broad leaves leaning apart.",
    category: "Nature", tags: ["leaf", "olive", "pair", "organic", "green"],
    roles: ["left", "right"], colours: ["#4f6d1e", "#a3b86c"],
    type: { font: "dm-serif", layout: "side" },
    draw: (c) => `<g transform="translate(36 92) rotate(-18)">${path(
      "M0 0C26 -16 26 -56 0 -80C-26 -56 -26 -16 0 0Z", c[0]!)}</g>`
      + `<g transform="translate(68 92) rotate(20)">${part(1, path(
        "M0 0C22 -12 22 -46 0 -66C-22 -46 -22 -12 0 0Z", c[1]!))}</g>` },
  { id: "bold-ring", name: "Bold ring", family: "radial",
    about: "A thick ring with a solid core and a small gap.",
    category: "Geometric", tags: ["ring", "core", "round", "focus", "red"],
    roles: ["ring", "core"], colours: ["#b5121b", "#1b1b1b"],
    type: { font: "archivo", layout: "split", caps: true },
    draw: (c) => path("M50 6A44 44 0 1 1 20 82L32 70A27 27 0 1 0 50 23Z",
      c[0]!) + circle(50, 50, 13, c[1]!) },
  { id: "arc-trio", name: "Arc trio", family: "stroke",
    about: "Three thick arcs rising like a signal.",
    category: "Symbol", tags: ["arcs", "signal", "rise", "three", "teal"],
    roles: ["inner", "mid", "outer"],
    colours: ["#0b7285", "#3bb5c7", "#9be0ea"],
    type: { font: "poppins", layout: "side" },
    draw: (c) => circle(24, 76, 12, c[0]!)
      + part(1, path("M24 50C42 50 50 58 50 76H64C64 50 48 36 24 36Z",
        c[1]!)) + part(2, path("M24 22C56 22 78 44 78 76H92C92 36 62 8 "
        + "24 8Z", c[2]!)) },
];

export const KIT_LOGOS: MarketingLogo[] = DEFS.map((d) => ({
  id: d.id, name: d.name, family: d.family, about: d.about, rows: [],
  motion: "pop", roles: d.roles, colours: d.colours, size: [100, 100],
  category: d.category, tags: d.tags, type: d.type, draw: d.draw }));
