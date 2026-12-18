// Marks drawn as brush strokes: lines whose width swells and thins.
import { belly, brush, circle, part, path, polar, type P } from "./kit";
import type { MarketingMark } from "./types";

const wave = (base: number, phase: number): P[] => Array.from({ length: 7 },
  (_, i) => [6 + 88 * i / 6, base + 15 * Math.sin(2 * Math.PI * i / 6
    + phase)] as P);

const currentThree: MarketingMark = { id: "current-three",
  name: "Braided current", family: "stroke", motion: "slide",
  rows: ["blue-current"], about: "Three ribbons braid and pinch like a "
    + "current.", roles: ["top", "middle", "low"],
  colours: ["#7cc4ff", "#3b82f6", "#1d4ed8"], size: [100, 100],
  draw: (c) => [[28, 0], [50, 2.1], [72, 4.2]].map(([y, ph], i) => part(i,
    brush(wave(y!, ph!), belly(15, 0.5, 3), c[i]!, 'fill-opacity=".92"')))
    .join("") };

const arm = (turn: number, a0: number): P[] => Array.from({ length: 22 },
  (_, i) => polar(50, 50, 5 + 38 * (i / 21), a0 + turn * 360 * i / 21));
const spiralWind: MarketingMark = { id: "spiral-wind", name: "Wind spiral",
  family: "stroke", motion: "turn", rows: ["blue-spiral"],
  about: "Two tapering arms wind into a calm spiral.", roles: ["outer",
    "inner"], colours: ["#2563eb", "#93c5fd"], size: [100, 100],
  draw: (c) => part(0, brush(arm(2.2, -90), belly(11, 0.8, 1.5), c[0]!))
    + part(1, brush(arm(2.2, 90), belly(11, 0.8, 1.5), c[1]!,
      'fill-opacity=".9"')) };

const orangeLoop: MarketingMark = { id: "orange-loop", name: "Orange loop",
  family: "stroke", motion: "draw", rows: ["orange-loop"],
  about: "One brush line loops back across itself.", roles: ["line"],
  colours: ["#f97316"], size: [100, 100], draw: (c) => brush([[14, 78],
    [28, 42], [56, 14], [84, 32], [80, 66], [50, 82], [26, 62], [38, 38],
    [66, 42], [90, 72]], belly(14, 0.45, 2), c[0]!) };

const orbitSwept: MarketingMark = { id: "orbit-swept", name: "Swept orbit",
  family: "stroke", motion: "turn", rows: ["blue-orbit"],
  about: "A blue sphere crossed by a swept orbit and a small moon.",
  roles: ["disc", "orbit"], colours: ["#2563eb", "#93c5fd"],
  size: [100, 100], draw: (c) => circle(44, 56, 27, c[0]!)
    + part(1, brush([[2, 78], [30, 62], [64, 42], [98, 18]], belly(9, 0.5,
      0.6), c[1]!)) + part(2, brush([[10, 86], [40, 74], [70, 56], [92,
      38]], belly(3.4, 0.5, 0.5), c[1]!, 'fill-opacity=".7"'))
    + circle(86, 26, 4.4, c[1]!) };

const inkDragon: MarketingMark = { id: "ink-dragon", name: "Ink dragon",
  family: "stroke", motion: "draw", rows: ["violet-dragon"],
  about: "A playful dragon drawn in one swelling brush line.",
  roles: ["body", "eye"], colours: ["#7c3aed", "#ffffff"], size: [100, 100],
  draw: (c) => brush([[6, 84], [22, 62], [16, 40], [34, 24], [56, 32],
    [50, 56], [70, 68], [88, 52], [80, 28], [64, 18]],
  (t) => 1.4 + 11 * t ** 0.9, c[0]!)
    + circle(62, 16, 11, c[0]!)
    + path("M56 8L50 -2L62 4Z", c[0]!) + path("M68 7L76 -2L72 11Z", c[0]!)
    + circle(60, 15, 2.6, c[1]!) };

const flourish: MarketingMark = { id: "flourish", name: "Flourish",
  family: "type", motion: "draw", rows: ["olive-flourish"],
  about: "A calligraphic swirl with thick and thin strokes.",
  roles: ["swirl"], colours: ["#6b7a1f"], size: [100, 100],
  draw: (c) => brush([[22, 94], [12, 64], [26, 30], [54, 16], [80, 32],
    [78, 60], [58, 66], [46, 52], [58, 40]], belly(12, 0.4, 1.4), c[0]!)
    + brush([[24, 92], [48, 86], [74, 88], [96, 76]], belly(4, 0.5, 0.6),
      c[0]!) };

const swash: MarketingMark = { id: "swash", name: "Swash",
  family: "type", motion: "draw", rows: ["copper-script"],
  about: "A flowing double swash under a script name.", roles: ["swash"],
  colours: ["#b4683a"], size: [100, 34], draw: (c) => brush([[2, 26],
    [24, 8], [44, 30], [62, 14], [84, 12], [98, 6]], belly(5, 0.4, 0.5),
  c[0]!) + brush([[16, 30], [44, 27], [70, 29], [94, 22]], belly(1.8, 0.5,
    0.4), c[0]!) };

export const BRUSH: MarketingMark[] = [currentThree, spiralWind,
  orangeLoop, orbitSwept, inkDragon, flourish, swash];
