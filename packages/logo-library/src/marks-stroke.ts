// Marks drawn as flowing strokes and swept shapes.
import { circle, grad, n, part, path, polar, ring, stroke, type P }
  from "./kit";
import type { MarketingMark } from "./types";

const clip = (id: string, inner: string): string =>
  `<defs><clipPath id="${id}">${inner}</clipPath></defs>`;

const currentThree: MarketingMark = { id: "current-three",
  name: "Three currents", family: "stroke", motion: "slide",
  rows: ["blue-current"], about: "Three bands pinch and flow, like a current.",
  roles: ["top", "middle", "low"], colours: ["#7cc4ff", "#3b82f6", "#1d4ed8"],
  size: [100, 100], draw: (c) => [26, 48, 70].map((y, i) => part(i,
    path(`M6 ${y - 9}Q28 ${y - 9} 50 ${y}Q72 ${y + 9} 94 ${y + 9}`
      + `V${y + 17}Q72 ${y + 17} 50 ${y + 8}Q28 ${y - 1} 6 ${y - 1}Z`,
    c[i]!))).join("") };

const waveBands: MarketingMark = { id: "wave-bands", name: "Wave bands",
  family: "stroke", motion: "slide", rows: ["blue-waves"],
  about: "Layered wave bands run across a rounded block.",
  roles: ["light", "mid", "deep"], colours: ["#93c5fd", "#3b82f6", "#1e3a8a"],
  size: [100, 100], draw: (c) => clip("wb", '<rect x="8" y="8" width="84" '
    + 'height="84" rx="20"/>') + `<g clip-path="url(#wb)">`
    + `<rect width="100" height="100" fill="${c[0]!}"/>`
    + part(0, path("M0 38C20 24 36 50 56 38S88 26 100 34V100H0Z", c[1]!))
    + part(1, path("M0 62C22 48 40 74 62 62S90 52 100 58V100H0Z", c[2]!))
    + "</g>" };

function spiral(cx: number, cy: number, turns: number, r0: number,
  r1: number, a0: number): string {
  const steps = Math.round(turns * 28);
  const pts: P[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push(polar(cx, cy, r0 + (r1 - r0) * t, a0 + 360 * turns * t));
  }
  return `M${pts.map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}`;
}
const spiralWind: MarketingMark = { id: "spiral-wind", name: "Wind spiral",
  family: "stroke", motion: "draw", rows: ["blue-spiral"],
  about: "Two overlapping curves wind inward into a calm spiral.",
  roles: ["outer", "inner"], colours: ["#2563eb", "#93c5fd"],
  size: [100, 100], draw: (c) => part(0, stroke(spiral(50, 50, 2.6, 4, 42,
    -90), c[0]!, 7)) + part(1, stroke(spiral(50, 50, 2.6, 4, 42, 90),
    c[1]!, 7, 'stroke-opacity=".85"')) };

const infinityFade: MarketingMark = { id: "infinity-fade",
  name: "Fading infinity", family: "stroke", motion: "draw",
  rows: ["aqua-infinity"], about: "An infinity loop fades from aqua to blue.",
  roles: ["from", "to"], colours: ["#2dd4bf", "#2563eb"],
  size: [100, 60], draw: (c) => {
    const g = grad("if", c[0]!, c[1]!, 1, 0);
    return g.defs + stroke("M50 30C62 8 92 8 92 30C92 52 62 52 50 30C38 8 "
      + "8 8 8 30C8 52 38 52 50 30Z", g.fill, 10);
  } };

const loopCross: MarketingMark = { id: "loop-cross", name: "Loop cross",
  family: "stroke", motion: "draw", rows: ["blue-loopcross"],
  about: "Two loops cross into an X, light and fluid.",
  roles: ["loop", "second"], colours: ["#2563eb", "#60a5fa"],
  size: [100, 100], draw: (c) => stroke("M16 20C16 6 36 6 40 20L60 80C64 94 "
    + "84 94 84 80C84 66 64 66 60 80", c[0]!, 8)
    + stroke("M84 20C84 6 64 6 60 20L40 80C36 94 16 94 16 80C16 66 36 66 "
      + "40 80", c[1]!, 8, 'stroke-opacity=".9"') };

const sealLoop: MarketingMark = { id: "seal-loop", name: "Seal loop",
  family: "stroke", motion: "draw", rows: ["loop-seal"],
  about: "A red infinity line, drawn once, inside a thin circle.",
  roles: ["loop", "ring"], colours: ["#e11d48", "#fda4af"],
  size: [100, 100], draw: (c) => ring(50, 50, 44, 3, c[1]!)
    + stroke("M50 50C58 36 76 36 76 50C76 64 58 64 50 50C42 36 24 36 24 50"
      + "C24 64 42 64 50 50Z", c[0]!, 6) };

const orangeLoop: MarketingMark = { id: "orange-loop", name: "Orange loop",
  family: "stroke", motion: "draw", rows: ["orange-loop"],
  about: "A rounded outline loops back across itself.",
  roles: ["line"], colours: ["#f97316"], size: [100, 100],
  draw: (c) => stroke("M22 40C22 22 40 14 56 20C74 26 82 46 70 62C58 78 "
    + "30 74 24 58C18 42 36 30 52 38C66 46 70 60 58 66", c[0]!, 9) };

const chainNodes: MarketingMark = { id: "chain-nodes", name: "Chain nodes",
  family: "stroke", motion: "slide", rows: ["node-chain"],
  about: "Rounded links snap together in a chain.",
  roles: ["link", "link2"], colours: ["#7c3aed", "#c4b5fd"],
  size: [100, 100], draw: (c) => {
    const pill = (x: number, y: number, w: number, h: number, col: string,
      i: number) => part(i, `<rect x="${x}" y="${y}" width="${w}" `
      + `height="${h}" rx="${Math.min(w, h) / 2}" fill="none" stroke="${col}"`
      + ' stroke-width="9"/>');
    return pill(8, 36, 44, 28, c[0]!, 0) + pill(34, 14, 28, 44, c[1]!, 1)
      + pill(48, 36, 44, 28, c[0]!, 2) + pill(34, 42, 28, 44, c[1]!, 3);
  } };

const wingPair: MarketingMark = { id: "wing-pair", name: "Wing pair",
  family: "stroke", motion: "slide", rows: ["ember-swoosh"],
  about: "Two swept blades fly sideways like wings.",
  roles: ["upper", "lower"], colours: ["#fb923c", "#ea580c"],
  size: [100, 100], draw: (c) =>
    part(0, path("M10 58C28 24 62 18 92 30C70 38 44 52 10 58Z", c[0]!))
    + part(1, path("M22 76C40 52 68 46 92 52C74 62 52 74 22 76Z", c[1]!)) };

const foldPair: MarketingMark = { id: "fold-pair", name: "Fold pair",
  family: "stroke", motion: "turn", rows: ["blue-swirl-badge"],
  about: "Two folded ribbons wrap around each other.",
  roles: ["ribbon", "fold"], colours: ["#2563eb", "#1e3a8a"],
  size: [100, 100], draw: (c) => spin2(c) };
function spin2(c: string[]): string {
  const rib = "M18 62C10 34 34 10 60 12C80 14 90 30 84 44C74 30 54 26 40 38"
    + "C30 48 34 60 50 66Z";
  const fold = "M60 12C80 14 90 30 84 44C80 36 72 30 62 28Z";
  const one = path(rib, c[0]!) + path(fold, c[1]!);
  return part(0, one) + part(1, `<g transform="rotate(180 50 50)">${one}</g>`);
}

const orbitSwept: MarketingMark = { id: "orbit-swept", name: "Swept orbit",
  family: "stroke", motion: "turn", rows: ["blue-orbit"],
  about: "A blue circle crossed by a swept orbit line.",
  roles: ["disc", "orbit"], colours: ["#2563eb", "#93c5fd"],
  size: [100, 100], draw: (c) => circle(46, 54, 28, c[0]!)
    + part(1, path("M4 70C34 44 70 24 96 20C72 46 38 66 4 70Z", c[1]!)) };

const rippleTwin: MarketingMark = { id: "ripple-twin", name: "Twin ripple",
  family: "stroke", motion: "pop", rows: ["aqua-ripple"],
  about: "Two aqua rings nest off-centre, like a ripple.",
  roles: ["outer", "inner"], colours: ["#2dd4bf", "#0891b2"],
  size: [100, 100], draw: (c) => part(0, ring(50, 50, 40, 9, c[0]!))
    + part(1, ring(56, 56, 19, 9, c[1]!)) };

const tiltRing: MarketingMark = { id: "tilt-ring", name: "Tilted ring",
  family: "stroke", motion: "turn", rows: ["tilted-ring"],
  about: "A thick ring, tilted, with a round hollow.",
  roles: ["ring"], colours: ["#3b82f6"], size: [100, 100],
  draw: (c) => `<g transform="rotate(-34 50 50)"><ellipse cx="50" cy="50" `
    + `rx="42" ry="29" fill="none" stroke="${c[0]!}" stroke-width="15"/></g>` };

const splitOval: MarketingMark = { id: "split-oval", name: "Split oval",
  family: "stroke", motion: "pop", rows: ["split-ellipse"],
  about: "A blue oval, split by one flowing cut.",
  roles: ["oval"], colours: ["#2563eb"], size: [100, 100],
  draw: (c) => `<defs><mask id="so"><rect width="100" height="100" `
    + `fill="#fff"/><path d="M0 60C30 20 60 90 100 40" fill="none" `
    + `stroke="#000" stroke-width="7"/></mask></defs><ellipse cx="50" `
    + `cy="50" rx="44" ry="36" fill="${c[0]!}" mask="url(#so)"/>` };

const stripeGlobe: MarketingMark = { id: "stripe-globe",
  name: "Stripe globe", family: "stroke", motion: "rise",
  rows: ["striped-globe"], about: "A sphere cut into stripes that thin out.",
  roles: ["globe"], colours: ["#2563eb"], size: [100, 100],
  draw: (c) => clip("sg", '<circle cx="50" cy="50" r="42"/>')
    + `<g clip-path="url(#sg)">` + [8, 22, 35, 47, 58, 68, 77].map((y, i) =>
      part(i, `<rect x="0" y="${y}" width="100" height="${[11, 10, 9, 8,
        7, 6, 5][i]}" fill="${c[0]!}"/>`)).join("") + "</g>" };

const dropArcs: MarketingMark = { id: "drop-arcs", name: "Drop arcs",
  family: "stroke", motion: "draw", rows: ["pale-drop"],
  about: "Two thin arcs shape a drop above a short base line.",
  roles: ["arc", "base"], colours: ["#7cc4ff", "#bfe3ff"],
  size: [100, 100], draw: (c) => stroke("M50 8C48 30 24 40 24 60A26 26 0 0 0 "
    + "50 86", c[0]!, 3.4) + stroke("M50 8C52 30 76 40 76 60A26 26 0 0 1 "
    + "50 86", c[0]!, 3.4) + stroke("M38 94H62", c[1]!, 3.4) };

const sparkleRing: MarketingMark = { id: "sparkle-ring",
  name: "Sparkle ring", family: "stroke", motion: "pop",
  rows: ["gold-sparkle"], about: "A gold ring holding one thin sparkle.",
  roles: ["from", "to"], colours: ["#fcd34d", "#b45309"],
  size: [100, 100], draw: (c) => {
    const g = grad("sr", c[0]!, c[1]!, 1, 1);
    return g.defs + ring(50, 50, 41, 8, g.fill)
      + path("M50 22Q52 48 78 50Q52 52 50 78Q48 52 22 50Q48 48 50 22Z", g.fill);
  } };

const inkDragon: MarketingMark = { id: "ink-dragon", name: "Ink dragon",
  family: "stroke", motion: "draw", rows: ["violet-dragon"],
  about: "A playful dragon drawn in a single looping stroke.",
  roles: ["body", "eye"], colours: ["#7c3aed", "#ffffff"],
  size: [100, 100], draw: (c) => stroke("M84 34C84 16 58 12 50 28C42 44 66 "
    + "52 62 66C58 80 32 86 20 72C8 58 22 40 36 48", c[0]!, 8)
    + path("M76 26L90 18L88 34Z", c[0]!) + circle(80, 31, 2.1, c[1]!) };

const duneRise: MarketingMark = { id: "dune-rise", name: "Dune rise",
  family: "stroke", motion: "rise", rows: ["tan-crescent"],
  about: "A warm sun rising behind two quiet dunes.",
  roles: ["dune", "sun"], colours: ["#c99a63", "#f0cf9a"],
  size: [100, 100], draw: (c) => part(0, circle(50, 50, 30, c[1]!))
    + part(1, path("M4 78C24 54 46 56 62 66C76 74 88 70 96 62V92H4Z", c[0]!))
    + part(2, path("M4 90C28 74 52 82 68 84C82 86 90 84 96 80V94H4Z", c[0]!,
      'fill-opacity=".7"')) };

export const STROKE: MarketingMark[] = [currentThree, waveBands,
  spiralWind, infinityFade, loopCross, sealLoop, orangeLoop, chainNodes,
  wingPair, foldPair, orbitSwept, rippleTwin, tiltRing, splitOval,
  stripeGlobe, dropArcs, sparkleRing, inkDragon, duneRise];
