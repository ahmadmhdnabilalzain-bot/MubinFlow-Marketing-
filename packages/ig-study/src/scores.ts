// Scores per Dimension for the dossier. They are measured rules, not
// a judge's rating: each reason names its inputs, so a reader can
// see why. A judge (unit A4) may replace them.
import type { PieceDetail } from "@payroll/marketing-viewer-av";
import type { Score } from "./dossier-types";
import type { Dimension, PieceMeasures } from "./types";

export interface ScoreInput {
  m: PieceMeasures; detail: PieceDetail | null;
  coverSharpness: number; cutsOnBeat: number | null;
}

const clip = (x: number) => Math.max(0, Math.min(1, x));
const r2 = (x: number) => Math.round(x * 100) / 100;
const mk = (score: number, reason: string): Score =>
  ({ score: r2(clip(score)), reason });

function transitions(i: ScoreInput): Score {
  if (i.m.shots < 2) return mk(0.3, "one shot, so no transition to judge");
  const kinds = new Set((i.detail?.shots ?? []).map((s) => s.transitionOut)
    .filter((t) => t && t !== "none"));
  const beat = i.cutsOnBeat === null ? 0 : 0.2 * i.cutsOnBeat;
  return mk(0.35 + 0.15 * Math.min(3, kinds.size) + beat,
    `${i.m.shots} shots, ${kinds.size || 1} kind(s) of transition, cuts `
    + `on the beat ${i.cutsOnBeat === null ? "unknown"
      : `${Math.round(i.cutsOnBeat * 100)}%`}`);
}

function voice(i: ScoreInput): Score {
  const v = i.detail?.sound.voice;
  const kind = v?.kind ?? i.m.voice;
  const base = kind === "human" ? 0.8 : kind === "synthetic" ? 0.5
    : i.m.music ? 0.35 : 0.2;
  const said = (v?.transcript.length ?? 0) > 0 ? 0.1 : 0;
  return mk(base + said, `voice ${kind}, music ${i.m.music ? "yes" : "no"}`
    + `${said ? ", a transcript was read" : ""}`);
}

function effects(i: ScoreInput): Score {
  const kinds = new Set((i.detail?.effects ?? []).map((e) => e.kind));
  return mk(0.2 * kinds.size, kinds.size
    ? `effects used: ${[...kinds].join(", ")}` : "no effect was found");
}

function animation(i: ScoreInput): Score {
  const text = (i.detail?.effects ?? []).some((e) =>
    e.kind === "text-animation");
  return mk(0.6 * i.m.motion + (text ? 0.4 : 0),
    `motion ${i.m.motion.toFixed(2)}, text animation `
    + `${text ? "yes" : "no"}`);
}

function hook(i: ScoreInput): Score {
  const m = i.m;
  const s = 0.2 + (m.hookChangeBy2s ? 0.4 : 0) + (m.motion > 0.1 ? 0.2 : 0)
    + (m.textOnScreen ? 0.2 : 0);
  return mk(s, `change by 2 s ${m.hookChangeBy2s ? "yes" : "no"}, motion `
    + `${m.motion.toFixed(2)}, text on screen ${m.textOnScreen ? "yes"
      : "no"}`);
}

export function scoreAll(i: ScoreInput): Record<Dimension, Score> {
  return { visual: mk(i.m.sharpness, `sharpness ${i.m.sharpness.toFixed(2)}`
    + `, motion ${i.m.motion.toFixed(2)}`),
  transitions: transitions(i), voice: voice(i), effects: effects(i),
  animation: animation(i), hook: hook(i),
  cover: mk(i.coverSharpness, `sharpness of the cover frame `
    + i.coverSharpness.toFixed(2)) };
}

const FIX: Record<Dimension, string> = {
  visual: "shoot sharper and keep the picture crisp from frame one",
  transitions: "vary the transitions and land the cuts on the beat",
  voice: "add a clear voice or a transcript-backed caption track",
  effects: "use at least two effect kinds, each with a purpose",
  animation: "animate the on-screen text and keep the picture moving",
  hook: "change the picture or the sound inside the first 2 s",
  cover: "choose a sharper, bolder cover frame",
};

/** Works well (>= 0.6), weak (<= 0.4) and how to beat each weak one. */
export function verdicts(sc: Record<Dimension, Score>, faults: string[]) {
  const e = Object.entries(sc) as [Dimension, Score][];
  const weak = e.filter(([, s]) => s.score <= 0.4);
  return {
    worksWell: e.filter(([, s]) => s.score >= 0.6)
      .map(([d, s]) => `${d}: ${s.reason}`),
    weak: [...weak.map(([d, s]) => `${d}: ${s.reason}`),
      ...faults.map((f) => `fault: ${f}`)],
    toBeat: weak.map(([d]) => `${d}: ${FIX[d]}`),
  };
}
