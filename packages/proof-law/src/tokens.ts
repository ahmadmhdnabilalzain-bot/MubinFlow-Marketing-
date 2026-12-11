// Colour tokens and every foreground/background pair the CSS uses.
import { contrast, MIN, type Level } from "./contrast";

export const COLOUR = {
  paper: "#F5F1E8",
  paperDeep: "#EBE5D7",
  ink: "#14202B",
  inkSoft: "#3A4753",
  rule: "#B9B09C", // hairlines only: never text, never a control edge
  field: "#5C6770", // control edges: 3:1 or more
  tide: "#0F4C5C",
  tideDark: "#0A3844",
  brass: "#6B4F10",
  night: "#0E1A22",
  nightText: "#EDE7D9",
  nightSoft: "#B8C2C8",
  nightBrass: "#D2B26A",
  error: "#8F2A1E",
} as const;

export interface Pair { name: string; fg: string; bg: string;
  level: Level }

export const PAIRS: Pair[] = [
  { name: "body on paper", fg: COLOUR.ink, bg: COLOUR.paper,
    level: "AA-text" },
  { name: "soft text on paper", fg: COLOUR.inkSoft, bg: COLOUR.paper,
    level: "AA-text" },
  { name: "body on deep paper", fg: COLOUR.ink, bg: COLOUR.paperDeep,
    level: "AA-text" },
  { name: "soft text on deep paper", fg: COLOUR.inkSoft,
    bg: COLOUR.paperDeep, level: "AA-text" },
  { name: "link on paper", fg: COLOUR.tide, bg: COLOUR.paper,
    level: "AA-text" },
  { name: "link on deep paper", fg: COLOUR.tide, bg: COLOUR.paperDeep,
    level: "AA-text" },
  { name: "brass label on paper", fg: COLOUR.brass, bg: COLOUR.paper,
    level: "AA-text" },
  { name: "brass label on deep paper", fg: COLOUR.brass,
    bg: COLOUR.paperDeep, level: "AA-text" },
  { name: "button text on tide", fg: COLOUR.paper, bg: COLOUR.tide,
    level: "AA-text" },
  { name: "button text on tide, hover", fg: COLOUR.paper,
    bg: COLOUR.tideDark, level: "AA-text" },
  { name: "text on night", fg: COLOUR.nightText, bg: COLOUR.night,
    level: "AA-text" },
  { name: "soft text on night", fg: COLOUR.nightSoft, bg: COLOUR.night,
    level: "AA-text" },
  { name: "brass on night", fg: COLOUR.nightBrass, bg: COLOUR.night,
    level: "AA-text" },
  { name: "error on paper", fg: COLOUR.error, bg: COLOUR.paper,
    level: "AA-text" },
  { name: "focus ring on paper", fg: COLOUR.tide, bg: COLOUR.paper,
    level: "AA-large" },
  { name: "field edge on paper", fg: COLOUR.field, bg: COLOUR.paper,
    level: "AA-large" },
  { name: "focus ring on night", fg: COLOUR.nightBrass, bg: COLOUR.night,
    level: "AA-large" },
];

export interface PairResult { name: string; ratio: number; ok: boolean }

export function checkPairs(pairs: Pair[] = PAIRS): PairResult[] {
  return pairs.map((p) => {
    const ratio = Math.round(contrast(p.fg, p.bg) * 100) / 100;
    return { name: p.name, ratio, ok: ratio >= MIN[p.level] };
  });
}
