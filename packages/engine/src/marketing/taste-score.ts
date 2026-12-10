// Taste score sheet: computes the total, the mean and the verdict from
// the scored lines, and refuses a sheet the maker scored. Rules:
// skills/taste/score-sheet.md (read 2026-12-10). The pass marks (2.0
// for a hand-off, 2.5 for a pitch or flagship piece) are the pack's own
// judgement, not an outside standard. The agent's written figures are
// never trusted: `written` is compared with what the lines give.
import { TASTE_LINES, TasteScoreSheet } from "@payroll/contract";
import type { TasteLineId } from "@payroll/contract";
import { z } from "zod";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

export const MARKETING_TASTE_PASS_MARKS = {
  handoff: 2.0, pitch: 2.5 } as const;
/** Lines 1 to 3 each need at least this score. */
export const MARKETING_TASTE_CORE_MIN = 2;
const CORE: readonly TasteLineId[] = ["idea", "ownable", "beats-benchmark"];

type Refused = MarketingRefusal<"invalid-input">;

const Written = z.strictObject({ total: z.number().optional(),
  mean: z.number().optional(), verdict: z.string().optional() });
const Input = z.strictObject({ sheet: z.unknown(),
  written: Written.optional() });

/** One thing wrong with a sheet, and who must act. */
export type MarketingTasteProblem = {
  what: string; who: "scorer" | "maker" | "operator"; message: string };

export type MarketingTasteResult = {
  verdict: "pass" | "fix" | "reroute";
  total: number; scored: number; mean: number | null; passMark: number;
  problems: MarketingTasteProblem[];
  /** Each written figure that differs from the computed one. */
  differences: { figure: string; written: unknown; computed: unknown }[];
  advice: string[]; says: string;
};

type Sheet = z.infer<typeof TasteScoreSheet>;
type Add = (what: string, who: MarketingTasteProblem["who"],
  message: string) => void;

function checkIndependence(s: Sheet, add: Add) {
  if (s.makers.includes(s.scorer) || s.editors.includes(s.scorer)) {
    add("scorer-is-maker", "operator",
      "The scorer made or edited the piece; a fresh agent must score it.");
  }
  if (!s.blindFirst) {
    add("not-blind", "scorer",
      "The sheet was not scored blind before the route sheet was read.");
  }
}

function checkLines(s: Sheet, add: Add) {
  const seen = new Set<string>();
  for (const l of s.lines) {
    if (seen.has(l.line)) add("line-twice", "scorer",
      `Line ${l.line} is scored twice.`);
    seen.add(l.line);
  }
  for (const id of TASTE_LINES) {
    if (!seen.has(id)) add("line-missing", "scorer",
      `Line ${id} is neither scored nor marked n/a.`);
  }
  for (const l of s.lines) {
    if (l.result !== "scored") continue;
    if (l.score === 0 && !l.evidence) add("zero-without-evidence", "scorer",
      `Line ${l.line} scores 0 with no evidence line.`);
    if (l.score === 3 && !l.evidence) add("three-without-evidence",
      "scorer", `Line ${l.line} scores 3 with no evidence line.`);
    if (l.score === 0) add("zero", "maker",
      `Line ${l.line} scores 0; a 0 on any line fails the piece.`);
  }
}

function checkNeeds(s: Sheet, add: Add) {
  const line = (id: TasteLineId) => s.lines.find((l) => l.line === id);
  if (!s.benchmarkParagraph) add("benchmark-missing", "maker",
    "No benchmark paragraph is attached, so line 3 cannot be scored.");
  if (s.carriesArabic) {
    if (!s.attestedUsageNote) add("attested-note-missing", "maker",
      "Arabic work needs the attested-usage note; no note, no hand-off.");
    if (line("arabic")?.result === "n/a") add("arabic-not-scored", "scorer",
      "The piece carries Arabic, so the Arabic line is not n/a.");
  }
  for (const id of CORE) {
    const l = line(id);
    if (l?.result === "n/a") add("core-not-scored", "scorer",
      `Line ${id} is one of lines 1 to 3 and cannot be n/a.`);
    if (l?.result === "scored" && l.score < MARKETING_TASTE_CORE_MIN) {
      add("core-below-two", "maker",
        `Line ${id} scores ${l.score}; lines 1 to 3 need at least 2.`);
    }
  }
  for (const l of s.lines) if (l.result === "unverified") {
    add("unverified", "operator",
      `Line ${l.line} is UNVERIFIED and is not passed.`);
  }
  for (const t of s.openTells) add("open-tell", "maker",
    `A tell is open (owner ${t.owner}): ${t.tell}`);
}

function figures(s: Sheet) {
  const scored = s.lines.flatMap((l) =>
    l.result === "scored" ? [l.score] : []);
  const total = scored.reduce((a, b) => a + b, 0);
  const mean = scored.length ? Math.round(total / scored.length * 100) / 100
    : null;
  return { scored: scored.length, total, mean };
}

function compare(w: z.infer<typeof Written> | undefined,
  c: { total: number; mean: number | null; verdict: string }) {
  if (!w) return [];
  return (["total", "mean", "verdict"] as const).flatMap((k) =>
    w[k] !== undefined && w[k] !== c[k]
      ? [{ figure: k, written: w[k], computed: c[k] }] : []);
}

function judge(s: Sheet, problems: MarketingTasteProblem[], mean: number | null,
  passMark: number): MarketingTasteResult["verdict"] {
  const zeroIdea = s.lines.some((l) => l.result === "scored" &&
    l.score === 0 && (l.line === "idea" || l.line === "ownable"));
  if (zeroIdea) return "reroute";
  if (problems.length > 0 || mean === null || mean < passMark) return "fix";
  return "pass";
}

function run(i: z.infer<typeof Input>): MarketingTasteResult | Refused {
  const p = TasteScoreSheet.safeParse(i.sheet);
  if (!p.success) return marketingRefuse("invalid-input",
    "The score sheet is not valid.");
  const s = p.data;
  const problems: MarketingTasteProblem[] = [];
  const add: Add = (what, who, message) =>
    problems.push({ what, who, message });
  checkIndependence(s, add); checkLines(s, add); checkNeeds(s, add);
  const f = figures(s);
  const passMark = MARKETING_TASTE_PASS_MARKS[s.purpose];
  if (f.mean !== null && f.mean < passMark) add("below-pass-mark", "maker",
    `The mean is ${f.mean}; a ${s.purpose} needs ${passMark}.`);
  const verdict = judge(s, problems, f.mean, passMark);
  const advice = f.scored >= 6 && new Set(s.lines.flatMap((l) =>
    l.result === "scored" ? [l.score] : [])).size === 1
    ? ["Every scored line has the same score; judges must spread scores."]
    : [];
  return { verdict, ...f, passMark, problems, advice,
    differences: compare(i.written, { ...f, verdict }),
    says: verdict === "pass"
      ? "The sheet passes within the rules we hold."
      : `The sheet does not pass: ${problems.length} problem(s).` };
}

/** Scores a sheet. It never throws. */
export function marketingTasteScore(input: unknown):
  | { ok: true; result: MarketingTasteResult } | Refused {
  const p = Input.safeParse(input);
  if (!p.success) return marketingRefuse("invalid-input",
    "The input is not valid.");
  try {
    const r = run(p.data);
    return "ok" in r ? r : { ok: true, result: r };
  } catch {
    return marketingRefuse("invalid-input", "The sheet could not be read.");
  }
}
