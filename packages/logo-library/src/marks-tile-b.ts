// Marks built from tiles and blocks (second half): letters and frames.
import { n, part, path, poly, polar, rect, ring, stroke, type P }
  from "./kit";
import type { MarketingMark } from "./types";

const mask = (id: string, cut: string): string =>
  `<defs><mask id="${id}"><rect width="200" height="100" fill="#fff"/>`
  + `${cut}</mask></defs>`;

const hubSquare: MarketingMark = { id: "hub-square", name: "Hub square",
  family: "tile", motion: "turn", rows: ["lime-hub"],
  about: "A lime square held inside a broken green ring.",
  roles: ["square", "ring"], colours: ["#a3e635", "#16a34a"],
  size: [100, 100], draw: (c) => part(0, ring(50, 50, 40, 7, c[1]!,
    'stroke-dasharray="50 14" stroke-linecap="round"'))
    + part(1, rect(33, 33, 34, 34, 8, c[0]!)) };

const ribbonTile: MarketingMark = { id: "ribbon-tile", name: "Ribbon tile",
  family: "tile", motion: "slide", rows: ["red-ribbon-tile"],
  about: "A red tile with two white ribbons, loud and editorial.",
  roles: ["tile"], colours: ["#dc2626"], size: [100, 100], draw: (c) => {
    const cut = '<path d="M0 66C30 80 40 40 100 32V42C44 50 34 92 0 78Z M0 '
      + '40C34 54 48 16 100 12V22C54 28 38 66 0 52Z" fill="#000"/>';
    return mask("rb", cut) + `<g mask="url(#rb)">${rect(6, 6, 88, 88, 14,
      c[0]!)}</g>`;
  } };

const slabCut: MarketingMark = { id: "slab-cut", name: "Slab cut",
  family: "tile", motion: "slide", rows: ["blue-slab"],
  about: "A bold slab with a round cut-out and a slot.",
  roles: ["slab"], colours: ["#1d4ed8"], size: [100, 100],
  draw: (c) => mask("sb", '<circle cx="64" cy="50" r="17" fill="#000"/>'
    + '<rect x="18" y="43" width="48" height="14" fill="#000"/>')
    + `<g mask="url(#sb)">${rect(6, 12, 88, 76, 8, c[0]!)}</g>` };

const gemNotch: MarketingMark = { id: "gem-notch", name: "Gem notch",
  family: "solid", motion: "pop", rows: ["violet-gem"],
  about: "A bold rounded hexagon split by a notch, like a cut gem.",
  roles: ["gem"], colours: ["#7c3aed"], size: [100, 100], draw: (c) => {
    const hex: P[] = Array.from({ length: 6 }, (_, i) =>
      polar(50, 50, 38, -90 + i * 60));
    return mask("gn", '<path d="M50 40L64 62L36 62Z" fill="#000"/>')
      + `<g mask="url(#gn)">${poly(hex, c[0]!, `stroke="${c[0]!}" `
      + 'stroke-width="12" stroke-linejoin="round"')}</g>`;
  } };

const arrowDown: MarketingMark = { id: "arrow-down", name: "Arrowhead",
  family: "solid", motion: "rise", rows: ["violet-arrowhead"],
  about: "A rounded triangle points down like an arrowhead.",
  roles: ["head"], colours: ["#8b5cf6"], size: [100, 100],
  draw: (c) => poly([[18, 24], [82, 24], [50, 82]], c[0]!, `stroke="${c[0]!}"`
    + ' stroke-width="14" stroke-linejoin="round"') };

const strideH: MarketingMark = { id: "stride-h", name: "Stride H",
  family: "type", motion: "slide", rows: ["violet-stride"],
  about: "A slanted H made of two rounded strokes, fast and friendly.",
  roles: ["left", "right"], colours: ["#7c3aed", "#a78bfa"],
  size: [100, 100], draw: (c) => stroke("M34 82L48 18", c[0]!, 15)
    + stroke("M64 82L78 18", c[1]!, 15) + stroke("M40 54L72 48", c[0]!, 12) };

const chevronK: MarketingMark = { id: "chevron-k", name: "Chevron K",
  family: "type", motion: "slide", rows: ["red-chevrons"],
  about: "A letter K built from a stem and stacked chevrons.",
  roles: ["stem", "chevron"], colours: ["#b91c1c", "#ef4444"],
  size: [100, 100], draw: (c) => rect(12, 8, 15, 84, 4, c[0]!)
    + [0, 1, 2].map((i) => part(i, stroke(`M${46 + i * 17} ${12 + i * 6}`
      + `L${34 + i * 17} 50L${46 + i * 17} ${88 - i * 6}`, c[1]!, 9,
    `stroke-opacity="${[1, 0.75, 0.5][i]}"`))).join("") };

const knotX: MarketingMark = { id: "knot-x", name: "Knot X",
  family: "type", motion: "turn", rows: ["violet-knot-x"],
  about: "An X of curved bands that pinch in the middle.",
  roles: ["band", "band2"], colours: ["#7c3aed", "#c4b5fd"],
  size: [100, 100], draw: (c) => [0, 90, 180, 270].map((a, i) => part(i,
    `<g transform="rotate(${a} 50 50)">${path("M50 50C48 36 34 24 12 12"
    + "C24 28 30 42 38 52C42 56 48 54 50 50Z", i % 2 ? c[1]! : c[0]!)}</g>`))
    .join("") };

const bowFrame: MarketingMark = { id: "bow-frame", name: "Bow frame",
  family: "tile", motion: "pop", rows: ["red-bow"],
  about: "A rounded red frame pinched in the middle, like a bow.",
  roles: ["frame"], colours: ["#dc2626"], size: [100, 100],
  draw: (c) => stroke("M50 46L30 28Q12 28 12 46V56Q12 74 30 74L50 56L70 74"
    + "Q88 74 88 56V46Q88 28 70 28Z", c[0]!, 11) };

const archTwin: MarketingMark = { id: "arch-twin", name: "Twin arches",
  family: "tile", motion: "rise", rows: ["twin-arches"],
  about: "Two tall loops joined at the base, warm and steady.",
  roles: ["arch"], colours: ["#f97316"], size: [100, 100],
  draw: (c) => stroke("M12 90V42A19 19 0 0 1 50 42V90", c[0]!, 12)
    + stroke("M50 90V42A19 19 0 0 1 88 42V90", c[0]!, 12)
    + stroke(`M${n(6)} 90H94`, c[0]!, 12) };

export const TILE_B: MarketingMark[] = [hubSquare, ribbonTile, slabCut,
  gemNotch, arrowDown, strideH, chevronK, knotX, bowFrame, archTwin];
