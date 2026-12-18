// Marks that turn about a centre: petals, rays, stars, rings.
import { circle, grad, leafD, line, n, part, path, poly, polar, ring,
  spin, stroke, type P } from "./kit";
import type { MarketingMark } from "./types";

const T = (x: number, y: number, inner: string): string =>
  `<g transform="translate(${n(x)} ${n(y)})">${inner}</g>`;

const petalQuad: MarketingMark = { id: "petal-quad", name: "Petal quad",
  family: "radial", motion: "turn", rows: ["blue-pinwheel"],
  about: "Four soft petals overlap and turn like a pinwheel.",
  roles: ["petal", "deep"], colours: ["#5aa8ff", "#1f4fd8"],
  size: [100, 100], draw: (c) => {
    const g = grad("pq", c[0]!, c[1]!, 0, 1);
    return g.defs + spin(4, 50, 50, () => T(50, 50,
      path(leafD(44, 21), g.fill, 'fill-opacity=".86"')));
  } };

const leafTurn: MarketingMark = { id: "leaf-turn", name: "Leaf turn",
  family: "radial", motion: "turn", rows: ["leaf-whirl"],
  about: "Four curved leaves with veins spin round a centre.",
  roles: ["leaf", "vein"], colours: ["#2f9e5b", "#b7ecc4"],
  size: [100, 100], draw: (c) => spin(4, 50, 50, () => T(50, 50,
    path("M0 0C20-4 34-24 24-46C6-36-4-16 0 0Z", c[0]!)
    + stroke("M3-3C12-14 18-26 22-40", c[1]!, 1.8))) };

const knotRing: MarketingMark = { id: "knot-ring", name: "Knot ring",
  family: "radial", motion: "pop", rows: ["violet-knots"],
  about: "Six soft capsules tangle into a ring, like a molecule.",
  roles: ["body", "joint"], colours: ["#a78bfa", "#6d3fd6"],
  size: [100, 100], draw: (c) => spin(6, 50, 50, () => T(50, 22,
    `<g transform="rotate(32)"><rect x="-20" y="-8" width="40" height="16"`
    + ` rx="8" fill="${c[0]!}" fill-opacity=".72"/></g>`)
    + circle(50, 22, 3.2, c[1]!)) };

const dandelion: MarketingMark = { id: "dandelion", name: "Dandelion",
  family: "radial", motion: "pop", rows: ["pink-burst"],
  about: "Rays of dots spread from a centre like a seed head.",
  roles: ["dots", "core"], colours: ["#ff5fa2", "#ffd0e2"],
  size: [100, 100], draw: (c) => {
    const rays = spin(14, 50, 50, () => [[17, 4.2], [26, 3.4], [34, 2.6],
      [41, 1.8]].map(([r, s]) => circle(50, 50 - r!, s!, c[0]!)).join(""));
    return rays + circle(50, 50, 8, c[1]!);
  } };

const ringCore: MarketingMark = { id: "ring-core", name: "Ring core",
  family: "radial", motion: "pop", rows: ["orange-core"],
  about: "Concentric rings close around a bright core.",
  roles: ["rings", "core"], colours: ["#ff8a1f", "#ffd24a"],
  size: [100, 100], draw: (c) => [45, 35, 25].map((r, i) => part(i,
    ring(50, 50, r, 5.4, c[0]!, `stroke-opacity="${[0.45, 0.7, 1][i]}"`)))
    .join("") + part(3, circle(50, 50, 11, c[1]!)) };

const molecule: MarketingMark = { id: "molecule", name: "Molecule",
  family: "radial", motion: "pop", rows: ["lime-molecule"],
  about: "Six arms end in dots round a centre, bright and scientific.",
  roles: ["dot"], colours: ["#9be21c"], size: [100, 100],
  draw: (c) => spin(6, 50, 50, () => line([50, 50], [50, 14], 3, c[0]!)
    + circle(50, 11, 7, c[0]!) + circle(50, 31, 2.8, c[0]!))
    + circle(50, 50, 10, c[0]!) };

const frostSix: MarketingMark = { id: "frost-six", name: "Frost six",
  family: "stroke", motion: "draw", rows: ["mint-snowflake"],
  about: "A pale flake with six thin arms and small branches.",
  roles: ["flake", "tip"], colours: ["#7fe0c4", "#d9fff3"],
  size: [100, 100], draw: (c) => spin(6, 50, 50, () =>
    stroke("M50 50V8", c[0]!, 2.8) + stroke("M50 30L41 20M50 30L59 20",
      c[0]!, 2.4) + stroke("M50 18L45 12M50 18L55 12", c[0]!, 2)
    + circle(50, 7, 2.6, c[1]!)) + circle(50, 50, 4, c[1]!) };

const irisSix: MarketingMark = { id: "iris-six", name: "Iris six",
  family: "radial", motion: "turn", rows: ["lilac-shutter"],
  about: "An aperture of six curved blades, soft and creative.",
  roles: ["blade", "edge"], colours: ["#b69cf5", "#7c5bd6"],
  size: [100, 100], draw: (c) => spin(6, 50, 50, (k) => T(50, 50,
    path("M-2-45Q30-44 41-20L10-6Q8-26-2-45Z", k % 2 ? c[1]! : c[0]!))) };

const BURST = [44, 30, 46, 28, 40, 32, 47, 29, 42, 31, 45];
const starburst: MarketingMark = { id: "starburst", name: "Starburst",
  family: "radial", motion: "pop", rows: ["lime-starburst"],
  about: "A splashy star with uneven points, punchy and loud.",
  roles: ["star"], colours: ["#b6f01f"], size: [100, 100], draw: (c) => {
    const pts: P[] = BURST.flatMap((r, i) => [
      polar(50, 50, r, -90 + i * (360 / 11)),
      polar(50, 50, r * 0.52, -90 + (i + 0.5) * (360 / 11))]);
    return part(0, poly(pts, c[0]!));
  } };

const northStar: MarketingMark = { id: "north-star", name: "North star",
  family: "radial", motion: "turn", rows: ["teal-star"],
  about: "A four-point star with sharp tips and a small glint.",
  roles: ["star", "glint"], colours: ["#14b8a6", "#99f6e4"],
  size: [100, 100], draw: (c) =>
    path("M50 4Q54 46 96 50Q54 54 50 96Q46 54 4 50Q46 46 50 4Z", c[0]!)
    + path("M80 8Q81.5 17 90 18Q81.5 19 80 28Q78.5 19 70 18Q78.5 17 80 8Z",
      c[1]!) };

const compassStar: MarketingMark = { id: "compass-star", name: "Compass star",
  family: "radial", motion: "turn", rows: ["lilac-compass"],
  about: "A long-armed four-point star with a hollow centre.",
  roles: ["star", "ring"], colours: ["#b79cff", "#dcd0ff"],
  size: [100, 100], draw: (c) =>
    path("M50 3Q54 44 86 50Q54 56 50 97Q46 56 14 50Q46 44 50 3Z"
      + "M50 42a8 8 0 1 0 0.01 0Z", c[0]!, 'fill-rule="evenodd"')
    + ring(50, 50, 41, 1.6, c[1]!) };

const asteriskHand: MarketingMark = { id: "asterisk-hand",
  name: "Hand asterisk", family: "radial", motion: "pop",
  rows: ["orange-splat"], about: "Five thick uneven strokes, drawn fast.",
  roles: ["splat", "dot"], colours: ["#ff6a13", "#ffb347"],
  size: [100, 100], draw: (c) => [[-96, 38], [-26, 42], [44, 34], [112, 40],
    [182, 36]].map(([a, l], i) => part(i, stroke(`M50 50Q${n(
      polar(50, 50, l! * 0.5, a! + 8)[0])} ${n(polar(50, 50, l! * 0.5,
      a! + 8)[1])} ${n(polar(50, 50, l!, a!)[0])} ${n(polar(50, 50, l!,
      a!)[1])}`, c[0]!, 13))).join("") + circle(50, 50, 6, c[1]!) };

const streak = (len: number, w: number): string =>
  `M${n(-len)} 0Q0 ${n(-w)} ${n(len)} 0Q0 ${n(w)} ${n(-len)} 0Z`;
const flashCross: MarketingMark = { id: "flash-cross", name: "Flash cross",
  family: "radial", motion: "pop", rows: ["spark-streak"],
  about: "Two tapered streaks cross in a quick flash.",
  roles: ["streak", "glint"], colours: ["#2563eb", "#7cc4ff"],
  size: [100, 100], draw: (c) =>
    part(0, T(50, 50, `<g transform="rotate(-38)">${path(streak(46, 9),
      c[0]!)}</g>`)) + part(1, T(50, 50, `<g transform="rotate(38)">`
      + `${path(streak(46, 7), c[1]!)}</g>`)) + circle(50, 50, 4.5, "#ffffff",
      'fill-opacity=".9"') };

const corner = (c: string, w: number, l: number): string =>
  stroke(`M0 ${n(l)}V0H${n(l)}`, c, w);
const viewBrackets: MarketingMark = { id: "view-brackets",
  name: "View brackets", family: "radial", motion: "pop",
  rows: ["lime-brackets"], about: "Four brackets point inward like a view.",
  roles: ["bracket"], colours: ["#a3e635"], size: [100, 100],
  draw: (c) => spin(4, 50, 50, () => T(14, 14, corner(c[0]!, 11, 26))) };

const viewCircle: MarketingMark = { id: "view-circle", name: "View circle",
  family: "radial", motion: "turn", rows: ["violet-frame"],
  about: "Four thin corners frame an empty circle.",
  roles: ["corner", "circle"], colours: ["#7c3aed", "#c4b5fd"],
  size: [100, 100], draw: (c) => spin(4, 50, 50, () => T(12, 12,
    corner(c[0]!, 6, 20))) + ring(50, 50, 17, 5, c[1]!) };

const ringedPlanet: MarketingMark = { id: "ringed-planet",
  name: "Ringed planet", family: "radial", motion: "turn",
  rows: ["ringed-planet"], about: "A red planet circled by a pink ring.",
  roles: ["planet", "ring"], colours: ["#e11d48", "#fb9ec2"],
  size: [100, 100], draw: (c) => `<g transform="rotate(-20 50 50)">`
    + stroke("M6 50A44 13 0 0 1 94 50", c[1]!, 5) + circle(50, 50, 25, c[0]!)
    + stroke("M6 50A44 13 0 0 0 94 50", c[1]!, 5) + "</g>" };

export const RADIAL: MarketingMark[] = [petalQuad, leafTurn, knotRing,
  dandelion, ringCore, molecule, frostSix, irisSix, starburst, northStar,
  compassStar, asteriskHand, flashCross, viewBrackets, viewCircle,
  ringedPlanet];
