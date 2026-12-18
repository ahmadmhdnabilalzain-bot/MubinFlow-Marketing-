// Marks drawn a second time, with more to see in them: shaded
// spheres, exploded faces, interlocked links, layered bursts.
import { shift } from "./colour";
import { circle, leafD, line, n, part, path, poly, polar, ring, stroke,
  type P } from "./kit";
import type { MarketingMark } from "./types";

const T = (x: number, y: number, r: number, inner: string): string =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)})">${inner}</g>`;

const ringedPlanet: MarketingMark = { id: "ringed-planet",
  name: "Ringed planet", family: "radial", motion: "turn",
  rows: ["ringed-planet"], about: "A shaded planet with a ring, a moon "
    + "and two stars.", roles: ["planet", "ring"],
  colours: ["#e11d48", "#fb9ec2"], size: [100, 100], draw: (c) => {
    const id = `rp${c[0]!.slice(1)}`;
    return `<defs><radialGradient id="${id}" cx=".35" cy=".3" r=".85">`
      + `<stop offset="0" stop-color="${shift(c[0]!, 0.16)}"/><stop `
      + `offset=".55" stop-color="${c[0]!}"/><stop offset="1" stop-color="`
      + `${shift(c[0]!, -0.2)}"/></radialGradient><clipPath id="${id}c">`
      + '<circle cx="50" cy="52" r="26"/></clipPath></defs>'
      + `<g transform="rotate(-20 50 52)">${stroke("M6 52A44 13 0 0 1 94 52",
        c[1]!, 5, 'stroke-opacity=".75"')}`
      + `<circle cx="50" cy="52" r="26" fill="url(#${id})"/>`
      + `<g clip-path="url(#${id}c)">${stroke("M6 52A44 13 0 0 0 94 52",
        "#000000", 9, 'stroke-opacity=".22" transform="translate(0 6)"')}</g>`
      + `${stroke("M6 52A44 13 0 0 0 94 52", c[1]!, 5)}</g>`
      + circle(84, 20, 4.4, c[1]!) + circle(14, 24, 2, c[1]!)
      + circle(30, 10, 1.6, c[1]!);
  } };

const planeStack: MarketingMark = { id: "plane-stack", name: "Plane stack",
  family: "solid", motion: "rise", rows: ["stacked-planes"],
  about: "Planes stack with a diamond window cut in the top one.",
  roles: ["top", "mid", "base"], colours: ["#60a5fa", "#2563eb", "#1e3a8a"],
  size: [100, 100], draw: (c) => {
    const d = (y: number): P[] => [[50, y], [94, y + 20], [50, y + 40],
      [6, y + 20]];
    const win: P[] = [[50, 16], [74, 28], [50, 40], [26, 28]];
    const j = 'stroke-linejoin="round" stroke-width="4"';
    return part(0, poly(d(52), c[2]!, `${j} stroke="${c[2]!}"`))
      + part(1, poly(d(34), c[1]!, `${j} stroke="${c[1]!}"`))
      + part(2, path(`M${d(10).map((p) => `${p[0]} ${p[1]}`).join("L")}Z`
        + `M${win.map((p) => `${p[0]} ${p[1] + 2}`).join("L")}Z`, c[0]!,
      `fill-rule="evenodd" ${j} stroke="${c[0]!}"`));
  } };

const openCube: MarketingMark = { id: "open-cube", name: "Open cube",
  family: "solid", motion: "pop", rows: ["open-cube"],
  about: "A cube drawn only by its corners, arrowheads opening outward.",
  roles: ["edge", "arrow"], colours: ["#2563eb", "#93c5fd"],
  size: [100, 100], draw: (c) => {
    const h: P[] = Array.from({ length: 6 }, (_, i) => polar(50, 50, 34,
      -90 + i * 60));
    const ctr: P = [50, 50];
    const edges: [P, P][] = [...h.map((p, i): [P, P] => [p, h[(i + 1) % 6]!]),
      [ctr, h[1]!], [ctr, h[3]!], [ctr, h[5]!]];
    const ends = ([a, b]: [P, P]) => line(a, [a[0] + (b[0] - a[0]) * 0.3,
      a[1] + (b[1] - a[1]) * 0.3], 6, c[0]!) + line(b, [b[0] + (a[0] - b[0])
      * 0.3, b[1] + (a[1] - b[1]) * 0.3], 6, c[0]!);
    const head = [0, 2, 4].map((i) => {
      const p = polar(50, 50, 44, -90 + i * 60), a = -90 + i * 60;
      return part(i, stroke(`M${n(polar(p[0], p[1], 7, a + 140)[0])} `
        + `${n(polar(p[0], p[1], 7, a + 140)[1])}L${n(polar(p[0], p[1], 3,
          a)[0])} ${n(polar(p[0], p[1], 3, a)[1])}L${n(polar(p[0], p[1], 7,
          a - 140)[0])} ${n(polar(p[0], p[1], 7, a - 140)[1])}`, c[1]!, 4));
    });
    return edges.map((e, i) => part(i % 4, ends(e))).join("")
      + head.join("");
  } };

const hubSquare: MarketingMark = { id: "hub-square", name: "Hub square",
  family: "tile", motion: "turn", rows: ["lime-hub"],
  about: "A lime square held in three arcs, with a node at each gap.",
  roles: ["square", "ring"], colours: ["#a3e635", "#16a34a"],
  size: [100, 100], draw: (c) => [0, 1, 2].map((i) => part(i,
    `<g transform="rotate(${i * 120} 50 50)">${stroke("M50 8A42 42 0 0 1 "
      + "86.4 29", c[1]!, 7)}${circle(50, 8, 5.6, c[1]!)}</g>`)).join("")
    + part(3, `<g transform="rotate(45 50 50)">`
      + `<rect x="33" y="33" width="34" height="34" rx="9" fill="${c[0]!}"/>`
      + "</g>") };

const BURST = [44, 31, 46, 29, 41, 33, 47, 30, 43, 32, 45];
const burst = (r: number, rot: number): P[] => BURST.flatMap((v, i) => [
  polar(50, 50, v * r, rot - 90 + i * (360 / 11)),
  polar(50, 50, v * r * 0.5, rot - 90 + (i + 0.5) * (360 / 11))]);
const starburst: MarketingMark = { id: "starburst", name: "Starburst",
  family: "radial", motion: "pop", rows: ["lime-starburst"],
  about: "A two-layer splash with flying drops, punchy and loud.",
  roles: ["star", "shade"], colours: ["#b6f01f", "#6aa400"],
  size: [100, 100], draw: (c) => part(0, poly(burst(1, 14), c[1]!))
    + part(1, poly(burst(0.86, 0), c[0]!))
    + circle(8, 14, 3.4, c[0]!) + circle(92, 80, 3, c[1]!)
    + circle(88, 12, 2.4, c[0]!) };

const ornament: MarketingMark = { id: "ornament", name: "Ornament",
  family: "type", motion: "pop", rows: ["red-blackletter"],
  about: "A four-leaf fleuron around a diamond, for a traditional name.",
  roles: ["leaf", "gem"], colours: ["#b91c1c", "#f2a0a0"], size: [100, 100],
  draw: (c) => [0, 90, 180, 270].map((a, i) => part(i, T(50, 50, a,
    `<g transform="translate(0 -6)">${path(leafD(40, 15), c[0]!)}</g>`)))
    .join("") + poly([[50, 38], [62, 50], [50, 62], [38, 50]], c[1]!)
    + [45, 135, 225, 315].map((a) => circle(polar(50, 50, 30, a)[0],
      polar(50, 50, 30, a)[1], 3.2, c[0]!)).join("") };

const viewCircle: MarketingMark = { id: "view-circle", name: "View circle",
  family: "radial", motion: "turn", rows: ["violet-frame"],
  about: "Four corners frame a ring with a lit centre.",
  roles: ["corner", "circle"], colours: ["#7c3aed", "#c4b5fd"],
  size: [100, 100], draw: (c) => [0, 90, 180, 270].map((a, i) => part(i,
    T(50, 50, a, stroke("M-38 -14V-38H-14", c[0]!, 7)
      + stroke("M-30 -22H-22", c[0]!, 3.4)))).join("")
    + ring(50, 50, 18, 5, c[1]!, 'stroke-dasharray="26 6"')
    + circle(50, 50, 6, c[0]!) };

const foldTiles: MarketingMark = { id: "fold-tiles", name: "Fold tiles",
  family: "tile", motion: "rise", rows: ["folded-layers"],
  about: "Four tiles with folded corners lean on one another.",
  roles: ["a", "b", "c", "d"], colours: ["#60a5fa", "#34d399", "#a78bfa",
    "#f472b6"], size: [100, 100],
  draw: (c) => c.slice(0, 4).map((col, i) => part(i,
    T(12 + i * 13, 12 + i * 13, i * 7, `<rect width="46" height="46" rx="10" `
      + `fill="${col}" fill-opacity=".93"/>`
      + path("M30 0H36Q46 0 46 10V16Z", shift(col, -0.16))))).join("") };

const dandelion: MarketingMark = { id: "dandelion", name: "Dandelion",
  family: "radial", motion: "pop", rows: ["pink-burst"],
  about: "Twelve rays of dots around a ringed core, like a seed head.",
  roles: ["dots", "core"], colours: ["#ff5fa2", "#ffd0e2"],
  size: [100, 100], draw: (c) => [0, 30, 60, 90, 120, 150, 180, 210, 240,
    270, 300, 330].map((a, i) => part(i % 6, [[22, 4.6], [33, 3.6],
    [43, 2.6]].map(([r, s]) => { const p = polar(50, 50, r!, a - 90);
    return circle(p[0], p[1], s!, c[0]!); }).join(""))).join("")
    + ring(50, 50, 11, 3.4, c[0]!) + circle(50, 50, 5, c[1]!) };

const duneRise: MarketingMark = { id: "dune-rise", name: "Dune rise",
  family: "stroke", motion: "rise", rows: ["tan-crescent"],
  about: "A warm sun with a halo rising behind three quiet dunes.",
  roles: ["dune", "sun"], colours: ["#c99a63", "#f0cf9a"],
  size: [100, 100], draw: (c) => ring(50, 56, 38, 2.4, c[1]!,
    'stroke-opacity=".6"') + ring(50, 56, 32, 2.4, c[1]!,
    'stroke-opacity=".8"') + circle(50, 56, 26, c[1]!)
    + path("M2 74C22 52 44 54 62 64C76 72 88 68 98 60V94H2Z", c[0]!)
    + path("M2 86C26 70 50 78 68 80C82 82 92 80 98 76V94H2Z", c[0]!,
      'fill-opacity=".75"')
    + path("M2 94C30 86 60 90 98 88V94H2Z", c[0]!, 'fill-opacity=".55"') };

const arch = (x0: number, x1: number, top: number, base: number): string =>
  `M${x0} ${base}V${top + 26}Q${x0} ${top + 8} ${(x0 + x1) / 2} ${top}`
  + `Q${x1} ${top + 8} ${x1} ${top + 26}V${base}`;
const archTwin: MarketingMark = { id: "arch-twin", name: "Twin arches",
  family: "tile", motion: "rise", rows: ["twin-arches"],
  about: "Two pointed arches, one nested in the other, like doorways.",
  roles: ["arch", "inner"], colours: ["#f97316", "#fdba74"],
  size: [100, 100], draw: (c) => part(0, stroke(arch(10, 58, 8, 92), c[0]!, 9))
    + part(1, stroke(arch(24, 44, 34, 92), c[1]!, 6))
    + part(2, stroke(arch(48, 92, 28, 92), c[0]!, 9))
    + part(3, stroke(arch(60, 80, 52, 92), c[1]!, 6)) };

const linkLoop: MarketingMark = { id: "link-loop", name: "Link loop",
  family: "stroke", motion: "draw", rows: ["green-link"],
  about: "Two links hold each other, woven over and under.",
  roles: ["link", "link2"], colours: ["#15803d", "#4ade80"],
  size: [100, 100], draw: (c) => {
    const pill = (x: number, col: string) => `<rect x="${x}" y="34" `
      + 'width="56" height="30" rx="15" fill="none" stroke="'
      + `${col}" stroke-width="9"/>`;
    return `<defs><clipPath id="lk"><rect x="20" y="20" width="60" `
      + 'height="29"/></clipPath></defs><g transform="rotate(-38 50 50)">'
      + `${pill(6, c[0]!)}${pill(36, c[1]!)}<g clip-path="url(#lk)">`
      + `${pill(6, c[0]!)}</g></g>`;
  } };

export const V2: MarketingMark[] = [ringedPlanet, planeStack, openCube,
  hubSquare, starburst, ornament, viewCircle, foldTiles, dandelion, duneRise,
  archTwin, linkLoop];
