// A live effect beside a rival's nearest piece (LEDGER 4nh, 4ng): the
// floor judge's own scale (the points, the 0 to 10 scores, the
// comparison of the contract, the margin of org/floor-margin.json)
// applied to a pair instead of four. The two are shown blind and in a
// random order; the seat is the creative director's (org/runtime.json).
// The effect wins only when code, not the judge, finds no point and no
// summary short of the rival's (marketingFloorCompare). Everything paid
// is a port: the judge is given in.
import { marketingMakerSaid } from "@payroll/engine/marketing";
import { z } from "zod";
import {
  MARKETING_FLOOR_CRITERIA, MarketingConsult, MarketingFloorScores,
  marketingFloorCompare,
  type MarketingFloorScores as Scores,
} from "@payroll/contract";
import type { MarketingFloorFile } from "./floor-judge";
import { marketingEnsureReferences } from "./references";
import { marketingToldCut } from "./told-cut";
import {
  marketingFloorTalk, marketingFloorTalkId, type MarketingJudgeTalkDeps,
} from "./talks-n-judge";

/** The points a live piece (no words, no menu, no page) can be judged
 * on; the rest of the ten stay null and are not compared. */
export const MARKETING_EFFECT_POINTS = ["colour", "layout", "imagery",
  "motion"] as const;
type Point = typeof MARKETING_EFFECT_POINTS[number];

export type MarketingEffectPairDeps = MarketingJudgeTalkDeps & {
  judge: (i: { task: string; files: MarketingFloorFile[] }) =>
    Promise<{ text: string; costUsd: number; model: string }>;
  shuffle: <T>(items: T[]) => T[];
  now: () => string;
};
export type MarketingEffectPairInput = {
  effect: string; round: number;
  rival: { id: string; name: string; piece: string; url: string };
  ours: MarketingFloorFile[]; theirs: MarketingFloorFile[];
  /** The agent who made ours. */
  maker?: string;
  /** The maker's own sentence on what it made or mended. */
  said: string;
};

/** A reason as lines of at most 76 characters (the repository keeps
 * every line of every file short), in the judge's words. */
const Reason = z.array(z.string().min(1).max(76)).min(1).max(12);
export const MarketingEffectPairVerdict = z.strictObject({
  effect: z.string().min(1), round: z.number().int().min(1),
  rival: z.strictObject({ id: z.string().min(1), name: z.string().min(1),
    piece: z.string().min(1), url: z.url() }),
  judge: z.string().min(1), costUsd: z.number().min(0),
  /** "ours" and "rival" in the order the judge saw them. */
  shown: z.tuple([z.enum(["ours", "rival"]), z.enum(["ours", "rival"])]),
  ours: MarketingFloorScores, rivalScores: MarketingFloorScores,
  oursOriginality: z.number().min(0).max(10),
  rivalOriginality: z.number().min(0).max(10),
  oursOverall: z.number().min(0).max(10),
  falls: z.array(z.strictObject({ criterion: z.string(),
    ours: z.number(), floor: z.number() })),
  outcome: z.enum(["win", "lose"]),
  reasons: z.strictObject({ ours: Reason, rival: Reason,
    verdict: Reason }),
  at: z.string().min(1),
  /** The judge's talk with the maker (channel `floor-judge`). */
  talk: MarketingConsult.optional(),
});
export type MarketingEffectPairVerdict =
  z.infer<typeof MarketingEffectPairVerdict>;

type Answer = Record<"A" | "B", Record<Point | "originality", number>
  & { reason: string }> & { verdict: string };

/** Words wrapped to lines of at most `n` characters. */
export function marketingWrapLines(text: string, n = 70): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of text.trim().split(/\s+/)) {
    const word = w.length > n ? w.slice(0, n) : w;
    if (line !== "" && line.length + 1 + word.length > n) {
      out.push(line); line = word;
    } else line = line === "" ? word : `${line} ${word}`;
  }
  return line === "" ? out : [...out, line];
}

/** The task the judge is given: two pieces, blind, and the form. */
export function marketingEffectPairTask(files: Record<"A" | "B", string[]>):
  string {
  const form = [...MARKETING_EFFECT_POINTS, "originality"].map(
    (p) => `"${p}": n`).join(", ");
  return [`Two live web effects, unlabelled; you are not told whose `
    + "either is. Each is shown as a few stills of the same piece over "
    + "about two seconds (the later stills show its motion). Files: "
    + `A: ${files.A.join(", ")}. B: ${files.B.join(", ")}.`,
  "Score each from 0 to 10 on: colour (the palette and how it combines),"
    + " layout (composition, balance, space), imagery (the quality of "
    + "the render: lighting, depth, finish, no banding or jagged edges),"
    + " motion (from the later stills: smooth, rich, purposeful), and "
    + "originality (how far it goes beyond what is common). Judge only "
    + "what you see, and use the whole scale: a good piece is 7, an "
    + "award-winning one 9. Reply with one JSON object only: "
    + `{"A": {${form}, "reason": "one or two sentences"}, "B": {...}, `
    + '"verdict": "one sentence on which is better and why"}.'].join("\n");
}

/** The answer, read; throws on a missing or out-of-range score. */
export function marketingEffectPairParse(text: string): Answer {
  const m = /\{[\s\S]*\}/.exec(text);
  if (!m) throw new Error("effect judge: the answer had no scores");
  const j = JSON.parse(m[0]) as Answer;
  for (const l of ["A", "B"] as const) {
    for (const p of [...MARKETING_EFFECT_POINTS, "originality"] as const) {
      const v = j[l]?.[p];
      if (!(typeof v === "number" && v >= 0 && v <= 10)) {
        throw new Error(`effect judge: ${l}.${p} is missing or not 0 to 10`);
      }
    }
    if (typeof j[l].reason !== "string" || j[l].reason.trim() === "") {
      throw new Error(`effect judge: ${l} has no reason`);
    }
  }
  if (typeof j.verdict !== "string" || j.verdict.trim() === "") {
    throw new Error("effect judge: no verdict sentence");
  }
  return j;
}

const scoresOf = (a: Answer["A"]): Scores => Object.fromEntries(
  MARKETING_FLOOR_CRITERIA.map((c) => [c, (MARKETING_EFFECT_POINTS as
    readonly string[]).includes(c) ? a[c as Point] : null])) as Scores;

/** A file's name for the judge: its letter and number, nothing else. */
const blind = (l: string, i: number, f: MarketingFloorFile) =>
  ({ name: `${l}-view${i + 1}.${f.name.split(".").pop()}`,
    bytes: f.bytes });

async function ask(d: MarketingEffectPairDeps, task: string,
  files: MarketingFloorFile[]) {
  const r = await d.judge({ task, files });
  try { return { a: marketingEffectPairParse(r.text), r }; } catch (e) {
    const again = await d.judge({ files, task: `${task}\n\nYour last `
      + `answer broke the shape asked for: ${String((e as Error).message)
        .slice(0, 400)}\nAnswer again with the whole corrected JSON.` });
    return { a: marketingEffectPairParse(again.text),
      r: { ...again, costUsd: r.costUsd + again.costUsd } };
  }
}

/** Judges one pair and returns the filed verdict. */
export async function marketingEffectPairJudge(d: MarketingEffectPairDeps,
  i: MarketingEffectPairInput): Promise<MarketingEffectPairVerdict> {
  marketingMakerSaid(i.said);
  marketingEnsureReferences({ pack: ["creative-director"] });
  const order = d.shuffle<"ours" | "rival">(["ours", "rival"]);
  const by = { ours: i.ours, rival: i.theirs };
  const files = { A: by[order[0]!].map((f, n) => blind("A", n, f)),
    B: by[order[1]!].map((f, n) => blind("B", n, f)) };
  const { a, r } = await ask(d, marketingEffectPairTask({
    A: files.A.map((f) => f.name), B: files.B.map((f) => f.name) }),
  [...files.A, ...files.B]);
  const at = (who: "ours" | "rival") => a[order[0] === who ? "A" : "B"];
  const o = scoresOf(at("ours")), t = scoresOf(at("rival"));
  const c = marketingFloorCompare(o, [t], {
    ours: at("ours").originality, floor: [at("rival").originality] });
  const when = d.now();
  const talk = await marketingFloorTalk(d, {
    id: marketingFloorTalkId("pair", i.effect, i.rival.id),
    maker: i.maker ?? "web-developer", said: i.said,
    at: when, open: c.falls.length === 0 ? null : c.falls.map((f) =>
      `${f.criterion} ${f.ours} under ${f.floor}`).join("; ") });
  return MarketingEffectPairVerdict.parse({ effect: i.effect,
    ...(talk ? { talk } : {}),
    round: i.round, rival: i.rival, judge: r.model, costUsd: r.costUsd,
    shown: order, ours: o, rivalScores: t,
    oursOriginality: at("ours").originality,
    rivalOriginality: at("rival").originality, oursOverall: c.oursOverall,
    falls: c.falls, outcome: c.falls.length === 0 ? "win" : "lose",
    reasons: {
      ours: marketingWrapLines(marketingToldCut(at("ours").reason, 700)),
      rival: marketingWrapLines(marketingToldCut(
        at("rival").reason, 700)),
      verdict: marketingWrapLines(marketingToldCut(a.verdict, 700)) },
    at: when });
}
