// Marks built from tiles and blocks (first half).
import { part, path, poly, rect, stroke, type P } from "./kit";
import type { MarketingMark } from "./types";

const mask = (id: string, cut: string): string =>
  `<defs><mask id="${id}"><rect width="100" height="100" fill="#fff"/>`
  + `${cut}</mask></defs>`;

const quadTan: MarketingMark = { id: "quad-tan", name: "Quad tiles",
  family: "tile", motion: "pop", rows: ["tan-quad"],
  about: "Four rounded tiles sit in a square, neutral and tidy.",
  roles: ["tile", "tile2"], colours: ["#d9b99b", "#b98f66"],
  size: [100, 100], draw: (c) => [[10, 10, 0], [52, 10, 1], [10, 52, 1],
    [52, 52, 0]].map(([x, y, k], i) => part(i, rect(x!, y!, 38, 38, 11,
    c[k!]!))).join("") };

const quarterSplit: MarketingMark = { id: "quarter-split",
  name: "Quarter split", family: "tile", motion: "pop",
  rows: ["copper-quarters"], about: "A circle split in four rounded "
    + "quarters, warm and solid.", roles: ["quarter"],
  colours: ["#c2703d"], size: [100, 100], draw: (c) => {
    const q = (x: number, y: number, r: number, i: number) => part(i,
      `<g transform="rotate(${r} ${x + 21} ${y + 21})">${path(`M${x} ${y + 42}`
        + `V${y + 14}A28 28 0 0 1 ${x + 28} ${y}H${x + 42}V${y + 42}Z`,
      c[0]!)}</g>`);
    return q(5, 5, 0, 0) + q(53, 5, 90, 1) + q(53, 53, 180, 2)
      + q(5, 53, 270, 3);
  } };

const diamondGrid: MarketingMark = { id: "diamond-grid",
  name: "Diamond grid", family: "tile", motion: "pop",
  rows: ["olive-diamonds"], about: "Three diamonds and one dotted outline "
    + "make a small growing grid.", roles: ["diamond", "dotted"],
  colours: ["#7a8b2d", "#a3b34a"], size: [100, 100], draw: (c) => {
    const d = (cx: number, cy: number): P[] => [[cx, cy - 22], [cx + 22, cy],
      [cx, cy + 22], [cx - 22, cy]];
    return [[50, 28], [28, 50], [72, 50]].map(([x, y], i) => part(i,
      poly(d(x!, y!), c[0]!))).join("") + part(3, path("M50 50L72 72L50 94"
      + "L28 72Z", "none", `stroke="${c[1]!}" stroke-width="3.4" `
      + 'stroke-dasharray="1 7" stroke-linecap="round"'));
  } };

const pixelPlus: MarketingMark = { id: "pixel-plus", name: "Pixel plus",
  family: "tile", motion: "pop", rows: ["pixel-cross"],
  about: "Small squares gather into a pixel cross.",
  roles: ["pixel", "stray"], colours: ["#2563eb", "#93c5fd"],
  size: [100, 100], draw: (c) => {
    const cells: [number, number, number][] = [[3, 0, 0], [3, 1, 0],
      [3, 2, 0], [3, 4, 0], [3, 5, 0], [3, 6, 0], [0, 3, 0], [1, 3, 0],
      [2, 3, 0], [4, 3, 0], [5, 3, 0], [6, 3, 0], [3, 3, 0], [1, 1, 1],
      [5, 1, 1], [1, 5, 1], [5, 5, 1]];
    return cells.map(([x, y, k], i) => part(i % 7, rect(6 + x * 13, 6 + y
      * 13, 11, 11, 2.5, c[k]!))).join("");
  } };

const sproutRibs: MarketingMark = { id: "sprout-ribs", name: "Sprout ribs",
  family: "tile", motion: "rise", rows: ["sprout-tile"],
  about: "A green tile unfolds like a leaf, with fine vertical ribs.",
  roles: ["tile"], colours: ["#22a559"], size: [100, 100], draw: (c) => {
    const ribs = Array.from({ length: 9 }, (_, i) => `<rect x="${17 + i
      * 8.4}" y="0" width="2.2" height="100" fill="#000"/>`).join("");
    return mask("sp", ribs) + `<g mask="url(#sp)">` + path("M10 56C10 28 "
      + "30 10 56 10C82 10 90 22 90 44C90 72 68 90 44 90C22 90 10 78 10 56Z",
    c[0]!) + "</g>";
  } };

const foldTiles: MarketingMark = { id: "fold-tiles", name: "Fold tiles",
  family: "tile", motion: "rise", rows: ["folded-layers"],
  about: "Four tiles in four colours fold over one another.",
  roles: ["a", "b", "c", "d"], colours: ["#3b82f6", "#22c55e", "#8b5cf6",
    "#ec4899"], size: [100, 100], draw: (c) => c.map((col, i) => part(i,
    `<g transform="translate(${8 + i * 12} ${8 + i * 12}) rotate(${i * 8} `
    + `24 24)">${rect(0, 0, 48, 48, 12, col, 'fill-opacity=".92"')}</g>`))
    .join("") };

const stripeTile: MarketingMark = { id: "stripe-tile", name: "Stripe tile",
  family: "tile", motion: "slide", rows: ["red-tile"],
  about: "A red tile cut by bold diagonal stripes.",
  roles: ["tile"], colours: ["#dc2626"], size: [100, 100], draw: (c) => {
    const cut = [40, 70, 100].map((x) => `<path d="M${x} 0H${x + 12}L${x - 48}`
      + ` 100H${x - 60}Z" fill="#000"/>`).join("");
    return mask("st", cut) + `<g mask="url(#st)">${rect(6, 6, 88, 88, 18,
      c[0]!)}</g>`;
  } };

const foldCorner: MarketingMark = { id: "fold-corner", name: "Fold corner",
  family: "tile", motion: "rise", rows: ["lime-fold"],
  about: "A lime tile with a curved cut through one corner.",
  roles: ["tile"], colours: ["#a3e635"], size: [100, 100],
  draw: (c) => path("M22 8H78Q92 8 92 22V78Q92 92 78 92H50C50 66 34 50 8 "
    + "50V22Q8 8 22 8Z", c[0]!) };

const notchBlock: MarketingMark = { id: "notch-block", name: "Notch block",
  family: "tile", motion: "slide", rows: ["lime-notch"],
  about: "A chunky block with a notch that reads as the letter K.",
  roles: ["block"], colours: ["#b4f000"], size: [100, 100],
  draw: (c) => path("M10 10H92V34L62 50L92 66V92H10Z", c[0]!,
    'stroke-linejoin="round" stroke="' + c[0]! + '" stroke-width="4"') };

const slashGlitch: MarketingMark = { id: "slash-glitch", name: "Glitch slash",
  family: "tile", motion: "slide", rows: ["red-glitch"],
  about: "A red square sliced by sharp diagonal slashes.",
  roles: ["tile"], colours: ["#ef4444"], size: [100, 100], draw: (c) => {
    return mask("sl", '<path d="M0 36L100 14V24L0 46Z M0 64L100 40V48L0 72Z'
      + ' M0 88L100 68V72L0 92Z" fill="#000"/>')
      + `<g mask="url(#sl)">${rect(6, 6, 88, 88, 6, c[0]!)}</g>`;
  } };

const eightTile: MarketingMark = { id: "eight-tile", name: "Eight tile",
  family: "tile", motion: "turn", rows: ["maroon-eight"],
  about: "A maroon square holds one swirling figure eight.",
  roles: ["tile", "ink"], colours: ["#7f1d3a", "#111111"],
  size: [100, 100], draw: (c) => rect(6, 6, 88, 88, 6, c[0]!)
    + stroke("M50 50C74 42 76 20 50 20C24 20 26 42 50 50C74 58 76 80 50 80"
      + "C24 80 26 58 50 50Z", c[1]!, 9) };

const latticeWeave: MarketingMark = { id: "lattice-weave",
  name: "Lattice weave", family: "tile", motion: "pop",
  rows: ["olive-lattice"], about: "Interlaced bands woven into a square.",
  roles: ["band", "band2"], colours: ["#6b7a1f", "#8a9a2e"],
  size: [100, 100], draw: (c) => {
    const pos = [20, 50, 80], out: string[] = [];
    pos.forEach((y, i) => out.push(part(i, rect(8, y - 8, 84, 16, 4,
      c[0]!))));
    pos.forEach((x, j) => {
      let a = 8;
      pos.forEach((y, i) => {
        if ((i + j) % 2) return;
        out.push(rect(x - 8, a, 16, y - 8 - a, 0, c[1]!));
        a = y + 8;
      });
      out.push(rect(x - 8, a, 16, 92 - a, 0, c[1]!));
    });
    return out.join("");
  } };

export const TILE_A: MarketingMark[] = [quadTan, quarterSplit, diamondGrid,
  pixelPlus, sproutRibs, foldTiles, stripeTile, foldCorner, notchBlock,
  slashGlitch, eightTile, latticeWeave];
