// Marks that draw a thing: a bird, a tree, a fox, a flower, a quill.
import { circle, leafD, line, part, path, poly, rect, ring, stroke,
  type P }
  from "./kit";
import { marketingRun } from "./type";
import type { MarketingMark } from "./types";

const lf = (x: number, y: number, rot: number, len: number, w: number,
  fill: string, op = 1): string => `<g transform="translate(${x} ${y}) `
  + `rotate(${rot})">${path(leafD(len, w), fill, `fill-opacity="${op}"`)}</g>`;

const finch: MarketingMark = { id: "finch", name: "Finch",
  family: "nature", motion: "rise", rows: ["amber-bird"],
  about: "A bird built from overlapping leaf shapes, cheerful and quick.",
  roles: ["body", "wing", "beak", "eye"],
  colours: ["#ffb000", "#ff8a00", "#ff6a00", "#2a1500"], size: [100, 100],
  draw: (c) => part(0, lf(18, 66, 66, 70, 21, c[0]!))
    + part(1, lf(44, 56, -28, 50, 17, c[1]!, 0.85))
    + part(2, lf(40, 62, 8, 42, 15, c[1]!, 0.7))
    + part(3, circle(76, 36, 14, c[0]!))
    + part(4, poly([[87, 31], [99, 37], [87, 43]], c[2]!))
    + circle(79, 33, 3, c[3]!) };

const ROWS = ["....##....", "...####...", "..######..", ".########.",
  "..######.."];
const pixelTree: MarketingMark = { id: "pixel-tree", name: "Pixel tree",
  family: "nature", motion: "rise", rows: ["green-sapling"],
  about: "A small tree with pixel leaves on a slim trunk: growth, nature.",
  roles: ["leaf", "leaf2", "trunk"], colours: ["#3f9d2f", "#8fd15c",
    "#5a3a1a"], size: [100, 100], draw: (c) => ROWS.flatMap((r, y) =>
    [...r].map((ch, x) => ch === "#" ? part(y, rect(x * 10 + 1, 4 + y * 10,
      8, 8, 1.5, (x + y) % 3 === 0 ? c[1]! : c[0]!)) : "")).join("")
    + rect(46, 54, 8, 40, 2, c[2]!) + line([50, 80], [36, 66], 3, c[2]!)
    + line([50, 72], [64, 60], 3, c[2]!) };

const facetFox: MarketingMark = { id: "facet-fox", name: "Facet fox",
  family: "nature", motion: "pop", rows: ["rust-fox"],
  about: "A fox head built from sharp facets, sly and energetic.",
  roles: ["fur", "fur2", "cream", "dark"],
  colours: ["#c2410c", "#9a3412", "#fde7cf", "#431407"], size: [100, 100],
  draw: (c) => part(0, poly([[10, 6], [50, 30], [50, 94], [6, 52]], c[0]!))
    + part(1, poly([[90, 6], [50, 30], [50, 94], [94, 52]], c[1]!))
    + part(2, poly([[50, 56], [50, 94], [26, 64]], c[2]!))
    + part(2, poly([[50, 56], [50, 94], [74, 64]], c[2]!, 'fill-opacity=".8"'))
    + poly([[16, 18], [38, 32], [20, 46]], c[3]!)
    + poly([[84, 18], [62, 32], [80, 46]], c[3]!)
    + poly([[28, 52], [40, 56], [30, 60]], c[3]!)
    + poly([[72, 52], [60, 56], [70, 60]], c[3]!)
    + poly([[44, 82], [56, 82], [50, 92]], c[3]!) };

const tulipDisc: MarketingMark = { id: "tulip-disc", name: "Tulip disc",
  family: "nature", motion: "rise", rows: ["red-bloom"],
  about: "A red disc with tulip petals rising from its centre.",
  roles: ["disc", "petal"], colours: ["#dc2626", "#fff1f0"],
  size: [100, 100], draw: (c) => circle(50, 50, 46, c[0]!)
    + part(1, path("M50 18C64 30 64 50 50 62C36 50 36 30 50 18Z", c[1]!))
    + part(0, path("M34 28C30 46 36 60 50 64C44 52 44 40 34 28Z", c[1]!,
      'fill-opacity=".85"'))
    + part(2, path("M66 28C70 46 64 60 50 64C56 52 56 40 66 28Z", c[1]!,
      'fill-opacity=".85"')) + stroke("M50 64V84", c[1]!, 4) };

const chalice: MarketingMark = { id: "chalice", name: "Chalice",
  family: "nature", motion: "rise", rows: ["red-chalice"],
  about: "A slim chalice with two tall petals and a thin crown.",
  roles: ["cup", "crown"], colours: ["#c81e3a", "#e8566f"], size: [100, 100],
  draw: (c) => stroke("M30 14Q50 4 70 14", c[1]!, 2.6)
    + circle(30, 14, 2.6, c[1]!) + circle(50, 8.6, 2.6, c[1]!)
    + circle(70, 14, 2.6, c[1]!)
    + part(0, path("M50 72C30 66 22 40 32 20C42 34 48 52 50 72Z", c[0]!))
    + part(1, path("M50 72C70 66 78 40 68 20C58 34 52 52 50 72Z", c[0]!))
    + stroke("M50 72V90M34 92H66", c[0]!, 4.4) };

const quill: MarketingMark = { id: "quill", name: "Quill",
  family: "nature", motion: "draw", rows: ["gold-quill"],
  about: "A golden feather quill with a swept tip, elegant and literary.",
  roles: ["feather", "spine"], colours: ["#e0a526", "#8a5a08"],
  size: [100, 100], draw: (c) => path("M88 6C46 10 20 38 14 82C30 66 42 62 "
    + "54 50C72 34 86 24 88 6Z", c[0]!)
    + stroke("M86 8C58 34 34 60 10 94", c[1]!, 3)
    + stroke("M70 22L62 18M58 34L48 30M46 46L36 44M34 60L26 60", c[1]!, 1.8) };

const columnBrackets: MarketingMark = { id: "column-brackets",
  name: "Column brackets", family: "nature", motion: "rise",
  rows: ["gold-column"], about: "A column between two rounded brackets.",
  roles: ["column", "bracket"], colours: ["#d4a017", "#8a6a0b"],
  size: [100, 100], draw: (c) => rect(33, 14, 34, 9, 2, c[0]!)
    + rect(39, 23, 22, 54, 2, c[0]!) + rect(33, 77, 34, 9, 2, c[0]!)
    + part(0, stroke("M20 12C4 34 4 66 20 88", c[1]!, 6))
    + part(1, stroke("M80 12C96 34 96 66 80 88", c[1]!, 6)) };

const arrowPair: MarketingMark = { id: "arrow-pair", name: "Arrow pair",
  family: "solid", motion: "slide", rows: ["green-arrows"],
  about: "Two arrows point in opposite directions, quick and balanced.",
  roles: ["right", "left"], colours: ["#16a34a", "#86efac"],
  size: [100, 100], draw: (c) =>
    part(0, poly([[8, 22], [56, 22], [56, 8], [92, 32], [56, 56], [56, 42],
      [8, 42]] as P[], c[0]!, 'stroke-linejoin="round"'))
    + part(1, poly([[92, 58], [44, 58], [44, 44], [8, 68], [44, 92],
      [44, 78], [92, 78]] as P[], c[1]!, 'stroke-linejoin="round"')) };

const linkLoop: MarketingMark = { id: "link-loop", name: "Link loop",
  family: "stroke", motion: "draw", rows: ["green-link"],
  about: "Two looping links hold each other, refined and connected.",
  roles: ["link", "link2"], colours: ["#15803d", "#4ade80"],
  size: [100, 100], draw: (c) => `<g transform="rotate(-38 50 50)">`
    + `<rect x="6" y="34" width="56" height="30" rx="15" fill="none" `
    + `stroke="${c[0]!}" stroke-width="9"/>`
    + `<rect x="36" y="34" width="56" height="30" rx="15" fill="none" `
    + `stroke="${c[1]!}" stroke-width="9" stroke-opacity=".95"/></g>` };

const scriptLetter: MarketingMark = { id: "script-letter",
  name: "Script letter", family: "type", motion: "pop",
  rows: ["script-accent"], about: "A script initial in a rounded outline.",
  roles: ["frame", "letter"], colours: ["#2563eb", "#2563eb"],
  size: [100, 100], draw: (c, name) => {
    const r = marketingRun("script", (name[0] ?? "N").toUpperCase(), 0, 0,
      44);
    const x = 50 - r.width / 2;
    return `<rect x="6" y="6" width="88" height="88" rx="30" fill="none" `
      + `stroke="${c[0]!}" stroke-width="4"/>`
      + `<path transform="translate(${x} 70)" d="${r.d}" fill="${c[1]!}"/>`;
  } };

const swash: MarketingMark = { id: "swash", name: "Swash",
  family: "type", motion: "draw", rows: ["copper-script"],
  about: "A flowing swash under a script name, warm and personal.",
  roles: ["swash"], colours: ["#b4683a"], size: [100, 34],
  draw: (c) => stroke("M4 24C26 4 40 30 58 14C70 4 84 12 96 8", c[0]!, 3.4)
    + stroke("M20 28C44 22 70 24 92 20", c[0]!, 1.6) };

const ornament: MarketingMark = { id: "ornament", name: "Ornament",
  family: "type", motion: "pop", rows: ["red-blackletter"],
  about: "A small four-diamond ornament for a traditional name.",
  roles: ["diamond"], colours: ["#b91c1c"], size: [100, 100],
  draw: (c) => [[50, 24], [76, 50], [50, 76], [24, 50]].map(([x, y], i) =>
    part(i, poly([[x!, y! - 17], [x! + 12, y!], [x!, y! + 17],
      [x! - 12, y!]], c[0]!))).join("") + ring(50, 50, 6, 3, c[0]!) };

const flourish: MarketingMark = { id: "flourish", name: "Flourish",
  family: "type", motion: "draw", rows: ["olive-flourish"],
  about: "A calligraphic swirl, classic and crafted.",
  roles: ["swirl"], colours: ["#6b7a1f"], size: [100, 100],
  draw: (c) => stroke("M24 90C6 52 34 10 64 20C84 28 80 52 62 54C48 56 42 "
    + "42 54 36", c[0]!, 7) + stroke("M30 86C52 80 74 84 92 74", c[0]!, 3) };

export const NATURE: MarketingMark[] = [finch, pixelTree, facetFox,
  tulipDisc, chalice, quill, columnBrackets, arrowPair, linkLoop,
  scriptLetter, swash, ornament, flourish];
