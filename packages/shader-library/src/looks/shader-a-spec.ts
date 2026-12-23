// One lane shader-a design: its technique, the single look made of it,
// and the words an agent reads before placing it.
import { KIT_A, TAIL_A } from "./shader-a-kit";
import { piece } from "./piece";
import type { MarketingLookRow, MarketingTechnique } from "./types";

export type SliderA = [label: string, min: number, max: number,
  def: number];
export type MoodA = "calm" | "bold" | "editorial" | "playful" | "quiet"
  | "precise";
export type SpecA = {
  id: string; name: string; family: string; mood: MoodA[];
  /** What is seen, when to place it, when not. */
  about: string; use: string; avoid: string;
  /** Three tones and the backdrop, with their names. */
  colours: [string, string, string, string];
  names: [string, string, string, string];
  /** At most four; "Calm behind words" is added as the fifth. */
  sliders: SliderA[]; still?: number; pace?: number;
  calm?: number; body: string;
};

const slidersOf = (s: SpecA): SliderA[] => {
  const own = s.sliders.slice(0, 4);
  while (own.length < 4) own.push(["", 0, 1, 0]);
  return [...own, ["Calm behind words", 0, 1, s.calm ?? 0.7]];
};

export const techniqueA = (s: SpecA): MarketingTechnique => piece({
  id: s.id, name: s.name, about: s.about,
  labels: slidersOf(s).map((x) => x[0]), colours: [...s.colours],
  colourLabels: [...s.names], backdrop: 3, stillAt: s.still ?? 2,
  choiceKeys: ["textSide"], fallback: slidersOf(s).map((x) => x[3]),
  body: KIT_A + s.body + TAIL_A });

const hash = (s: string): number => [...s].reduce(
  (h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 11);
const r3 = (x: number) => Math.round(x * 1000) / 1000;

export const rowA = (s: SpecA): MarketingLookRow => {
  const h = hash(s.id);
  return { id: s.id, name: s.name, tech: s.id, answers: [s.id],
    colours: [...s.colours], stops: null, grain: [0, 1, 0.01, 0.1],
    speed: [0, 3, 0.02, s.pace ?? 1],
    choices: [{ key: "textSide", options: ["left", "right"],
      def: "left" }],
    ranges: slidersOf(s).flatMap(([label, min, max, def], slot) => (label
      ? [{ slot, min, max, step: r3((max - min) / 100), def }] : [])),
    seed: [r3(((h >>> 3) % 997) / 37), r3(((h >>> 7) % 991) / 41)] };
};
