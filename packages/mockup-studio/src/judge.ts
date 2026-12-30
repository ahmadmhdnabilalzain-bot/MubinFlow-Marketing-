// A mockup beside a rival's mockup (LEDGER 4nt, 4oa): the floor
// judge's own scale and comparison (marketingFloorCompare, the margin
// of org/floor-margin.json) applied to a pair of stills. They are
// shown blind and in a random order. Ours wins only when code, not
// the judge, finds no point and no summary short of the rival's. The
// judge itself is a port: nothing here pays for a call.
import { aloneOf }
  from "../../../tools/lib/strict-answer.mjs";
import { MARKETING_FLOOR_CRITERIA, marketingFloorCompare,
  type MarketingFloorScores } from "@payroll/contract";
import {
  marketingTalkJudged, marketingTalkMemory, type MarketingTalk,
  type MarketingTalkSeats, type MarketingTalkShelf,
} from "@payroll/engine/marketing";

export const MARKETING_MOCKUP_POINTS = ["colour", "layout", "imagery"] as
  const;
type Point = typeof MARKETING_MOCKUP_POINTS[number];
type File = { name: string; bytes: Uint8Array };

export type MarketingMockupDeps = {
  judge: (i: { task: string; files: File[] }) =>
    Promise<{ text: string; costUsd: number; model: string }>;
  shuffle: <T>(items: T[]) => T[];
  now: () => string;
  /** The judge's talk with the maker, carried between rounds. */
  talks?: MarketingTalkShelf; seats?: MarketingTalkSeats;
};
export type MarketingMockupInput = {
  /** The maker's own words on the piece it hands in. */
  words?: string;
  mockup: string; round: number;
  rival: { id: string; page: string; url: string };
  ours: File[]; theirs: File[];
  /** The agent who made ours. */
  maker?: string;
};
export type MarketingMockupVerdict = {
  mockup: string; round: number; rival: MarketingMockupInput["rival"];
  judge: string; costUsd: number; shown: ["ours" | "rival", "ours" | "rival"];
  ours: MarketingFloorScores; rivalScores: MarketingFloorScores;
  oursOriginality: number; rivalOriginality: number; oursOverall: number;
  falls: { criterion: string; ours: number; floor: number }[];
  outcome: "win" | "lose"; reasons: Record<"ours" | "rival" | "verdict",
    string[]>; at: string;
  talk?: MarketingTalk;
};

type Side = Record<Point | "originality", number> & { reason: string };
type Answer = { A: Side; B: Side; verdict: string };

export function marketingMockupTask(files: Record<"A" | "B", string[]>) {
  const form = [...MARKETING_MOCKUP_POINTS, "originality"].map(
    (p) => `"${p}": n`).join(", ");
  return ["Two product mockups, unlabelled; you are not told whose "
    + `either is. Files: A: ${files.A.join(", ")}. B: ${files.B.join(", ")}.`,
  "Score each from 0 to 10 on: colour (palette and how it combines), "
    + "layout (composition, framing, balance, space), imagery (realism "
    + "of the object: materials, lighting, shadow, edges, finish, depth),"
    + " and originality (how far it goes beyond what is common). Judge "
    + "only what you see; use the whole scale: a good piece is 7, an "
    + "award-winning one 9. Reply with one JSON object only: "
    + `{"A": {${form}, "reason": "your whole reason"}, "B": {...}, `
    + '"verdict": "which is better and why, in full"}.'].join("\n");
}

export function marketingMockupParse(text: string): Answer {
  const m = aloneOf(text);
  if (!m) throw new Error("mockup judge: the answer had no scores");
  const j = m as unknown as Answer;
  for (const l of ["A", "B"] as const) {
    for (const p of [...MARKETING_MOCKUP_POINTS, "originality"] as const) {
      const v = j[l]?.[p];
      if (!(typeof v === "number" && v >= 0 && v <= 10)) {
        throw new Error(`mockup judge: ${l}.${p} is missing or not 0 to 10`);
      }
    }
    if (typeof j[l].reason !== "string" || !j[l].reason.trim()) {
      throw new Error(`mockup judge: ${l} has no reason`);
    }
  }
  if (typeof j.verdict !== "string" || !j.verdict.trim()) {
    throw new Error("mockup judge: no verdict sentence");
  }
  return j;
}

/** Words as lines of at most `n` characters. */
export function marketingMockupWrap(text: string, n = 70): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of text.trim().split(/\s+/)) {
    const word = w.slice(0, n);
    if (line && line.length + 1 + word.length > n) {
      out.push(line); line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  return line ? [...out, line] : out;
}

const scoresOf = (a: Side): MarketingFloorScores => Object.fromEntries(
  MARKETING_FLOOR_CRITERIA.map((c) => [c, (MARKETING_MOCKUP_POINTS as
    readonly string[]).includes(c) ? a[c as Point] : null])) as
  MarketingFloorScores;

const blind = (l: string, i: number, f: File): File => ({ bytes: f.bytes,
  name: `${l}-view${i + 1}.${f.name.split(".").pop()}` });

async function ask(d: MarketingMockupDeps, task: string, files: File[]) {
  const r = await d.judge({ task, files });
  try { return { a: marketingMockupParse(r.text), r }; } catch (e) {
    const again = await d.judge({ files, task: `${task}\n\nYour last answer`
      + ` broke the shape asked for: ${(e as Error).message.slice(0, 300)}`
      + "\nAnswer again with the whole corrected JSON." });
    return { a: marketingMockupParse(again.text),
      r: { ...again, costUsd: r.costUsd + again.costUsd } };
  }
}

export async function marketingMockupJudge(d: MarketingMockupDeps,
  i: MarketingMockupInput): Promise<MarketingMockupVerdict> {
  const order = d.shuffle<"ours" | "rival">(["ours", "rival"]);
  const by = { ours: i.ours, rival: i.theirs };
  const files = { A: by[order[0]!].map((f, n) => blind("A", n, f)),
    B: by[order[1]!].map((f, n) => blind("B", n, f)) };
  const { a, r } = await ask(d, marketingMockupTask({
    A: files.A.map((f) => f.name), B: files.B.map((f) => f.name) }),
  [...files.A, ...files.B]);
  const at = (who: "ours" | "rival") => a[order[0] === who ? "A" : "B"];
  const o = scoresOf(at("ours")), t = scoresOf(at("rival"));
  const c = marketingFloorCompare(o, [t], { ours: at("ours").originality,
    floor: [at("rival").originality] });
  return { mockup: i.mockup, round: i.round, rival: i.rival,
    judge: r.model, costUsd: r.costUsd, shown: [order[0]!, order[1]!],
    ours: o, rivalScores: t, oursOriginality: at("ours").originality,
    rivalOriginality: at("rival").originality, oursOverall: c.oursOverall,
    falls: c.falls, outcome: c.falls.length === 0 ? "win" : "lose",
    ...await talkOf(d, i, c.falls, a.verdict),
    reasons: { ours: marketingMockupWrap(at("ours").reason),
      rival: marketingMockupWrap(at("rival").reason),
      verdict: marketingMockupWrap(a.verdict) },
    at: d.now() };
}

/** What the manager reads beside the talk. The ruler is a text seat:
 * the pictures are named, with what the judge found on them. */
const seen = (i: MarketingMockupInput, falls: unknown[], verdict: string) =>
  ({ brief: JSON.stringify({ mockup: i.mockup, "stands beside": i.rival,
    "scored on": [...MARKETING_MOCKUP_POINTS, "originality"] }),
  client: "The floor is the agency's own piece: no client's words come "
    + "into it.",
  work: JSON.stringify({ files: i.ours.map((x) => x.name), round: i.round,
    "the maker's words": i.words, "falls short on": falls,
    "the judge's verdict": verdict }) });

/** Channel `floor-judge`: a loss opens the talk with the maker; the
 * next round's verdict on the mended piece confirms it or asks again. */
async function talkOf(d: MarketingMockupDeps, i: MarketingMockupInput,
  falls: { criterion: string; ours: number; floor: number }[],
  words: string) {
  const talk = await marketingTalkJudged(d.talks ?? marketingTalkMemory(), {
    id: `mockup:${i.mockup}`.slice(0, 120), client: "mubinflow-floor",
    channel: "floor-judge", opener: "creative-director",
    answerer: i.maker ?? "graphic-designer", at: d.now(),
    words, mended: i.words, handed: i.words,
    ...(i.words === undefined
      ? { event: `the mockup, round ${i.round}, was made` } : {}),
    open: falls.length === 0 ? null : words,
    ...(falls.length === 0 ? {} : { found: falls.map((f) =>
      `${f.criterion} ${f.ours} under ${f.floor}`).join("; ") }) },
  d.seats && { ...d.seats, seen: async () => seen(i, falls, words) });
  return talk ? { talk } : {};
}
