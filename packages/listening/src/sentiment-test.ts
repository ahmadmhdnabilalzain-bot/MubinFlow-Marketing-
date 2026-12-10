// Sentiment test: 200 posts, two labellers, kappa gate, settled
// reference labels against the tool's labels, a confusion table,
// per-class precision and recall, macro-F1, strata, the Wilson
// interval and a verdict at the pack's line (sentiment-test-design.md,
// labelling-guide.md, sentiment-pass-line.md; read 2026-12-10).
// The pass line is the pack's judgement, held in `PASS_LINES`.
import { z } from "zod";
import { type Base, BaseSchema, PASS_LINES, figure, type Figure }
  from "./base";
import { cohenKappa, round, wilson, type Interval } from "./stats";

export const TEST_SIZE = 200;
export const CLASSES = ["positive", "negative", "neutral"] as const;
export type Cls = (typeof CLASSES)[number];
const LabelSchema = z.enum([...CLASSES, "unclear"]);

export const SentimentPostSchema = z.object({
  id: z.string().min(1),
  labellerA: LabelSchema,
  labellerB: LabelSchema,
  /** The settled label after discussion; a third reader if tied. */
  reference: LabelSchema,
  /** The tool's label; null when the tool gave none. */
  tool: LabelSchema.nullable(),
  /** dialect, msa, arabizi, english, short, sarcastic ... */
  stratum: z.string().min(1),
});
export type SentimentPost = z.infer<typeof SentimentPostSchema>;

export type ClassRow = { precision: number | null; recall: number | null;
  f1: number | null; support: number };
export type StratumRow = { n: number; accuracy: number };
export type Verdict = "pass" | "conditional" | "fail" | "refused";

export type SentimentTest = {
  verdict: Verdict;
  kappa: number | null;
  accuracy: Figure | null;
  interval: Interval | null;
  macroF1: number | null;
  /** Rows are reference, columns are tool, order positive, negative,
   * neutral. */
  confusion: number[][];
  perClass: Record<Cls, ClassRow>;
  strata: Record<string, StratumRow>;
  /** Posts outside the table, each counted on its own line. */
  unclearReference: number;
  toolGaveNoLabel: number;
  reasons: string[];
};

const empty = (why: string): SentimentTest => ({ verdict: "refused",
  kappa: null, accuracy: null, interval: null, macroF1: null,
  confusion: [], perClass: {} as Record<Cls, ClassRow>, strata: {},
  unclearReference: 0, toolGaveNoLabel: 0, reasons: [why] });

const f1 = (p: number | null, r: number | null): number | null =>
  p === null || r === null ? null : p + r === 0 ? 0 : (2 * p * r) / (p + r);

function classRows(m: number[][]): Record<Cls, ClassRow> {
  const out = {} as Record<Cls, ClassRow>;
  CLASSES.forEach((c, i) => {
    const row = (m[i] ?? []).reduce((a, b) => a + b, 0);
    const col = m.reduce((a, r) => a + (r[i] ?? 0), 0);
    const hit = m[i]?.[i] ?? 0;
    const p = col ? hit / col : null;
    const r = row ? hit / row : null;
    const f = f1(p, r);
    out[c] = { precision: p === null ? null : round(p),
      recall: r === null ? null : round(r),
      f1: f === null ? null : round(f), support: row };
  });
  return out;
}

function strata(list: SentimentPost[]): Record<string, StratumRow> {
  const t = new Map<string, { n: number; ok: number }>();
  for (const p of list) {
    if (p.reference === "unclear" || p.tool === null
      || p.tool === "unclear") continue;
    const s = t.get(p.stratum) ?? { n: 0, ok: 0 };
    s.n++;
    if (p.tool === p.reference) s.ok++;
    t.set(p.stratum, s);
  }
  const out: Record<string, StratumRow> = {};
  for (const [k, v] of t) out[k] = { n: v.n, accuracy: round(v.ok / v.n) };
  return out;
}

function verdictOf(acc: number, macro: number, neg: number | null,
  weak: string[], reasons: string[]): Verdict {
  const L = PASS_LINES;
  const negR = neg ?? 0;
  if (acc < L.conditionalAccuracy || negR < L.failNegativeRecall) {
    reasons.push("accuracy under 0.65 or negative recall under 0.50: "
      + "publish no sentiment split");
    return "fail";
  }
  if (acc >= L.accuracy && macro >= L.macroF1 && negR >= L.negativeRecall
    && weak.length === 0) return "pass";
  reasons.push("use only to find negative posts to read by hand; no "
    + "split in a client report without 'read by hand' beside it");
  if (weak.length) reasons.push(`weak strata: ${weak.join(", ")}`);
  return "conditional";
}

function score(list: SentimentPost[], base: Base, kappa: number):
  SentimentTest {
  const confusion = CLASSES.map(() => CLASSES.map(() => 0));
  let unclear = 0, noLabel = 0, ok = 0, inTable = 0;
  for (const p of list) {
    if (p.reference === "unclear") { unclear++; continue; }
    if (p.tool === null || p.tool === "unclear") { noLabel++; continue; }
    const i = CLASSES.indexOf(p.reference), j = CLASSES.indexOf(p.tool);
    const row = confusion[i] as number[];
    row[j] = (row[j] ?? 0) + 1;
    inTable++;
    if (i === j) ok++;
  }
  const perClass = classRows(confusion);
  const f = CLASSES.map((c) => perClass[c].f1 ?? 0);
  const macro = f.reduce((a, b) => a + b, 0) / f.length;
  const acc = inTable ? ok / inTable : 0;
  const st = strata(list);
  const weak = Object.entries(st).filter(([, v]) =>
    v.n >= PASS_LINES.strataMinPosts && v.accuracy < PASS_LINES.strataFloor)
    .map(([k]) => k);
  const reasons: string[] = [];
  const iv = wilson(ok, inTable);
  const verdict = verdictOf(acc, macro, perClass.negative.recall, weak,
    reasons);
  return { verdict, kappa: round(kappa, 3),
    accuracy: figure(round(acc), { ...base, n: inTable }),
    interval: { low: round(iv.low), high: round(iv.high) },
    macroF1: round(macro), confusion, perClass, strata: st,
    unclearReference: unclear, toolGaveNoLabel: noLabel, reasons };
}

/** Scores a tool on the 200-post test. */
export function testSentiment(posts: readonly SentimentPost[],
  base: Base): SentimentTest {
  if (!BaseSchema.safeParse(base).success) {
    return empty("base is incomplete: name the query version, the "
      + "period and the tool");
  }
  const parsed = z.array(SentimentPostSchema).safeParse(posts);
  if (!parsed.success) return empty("a post is missing a label, "
    + "an id or a stratum");
  const list = parsed.data;
  if (list.length !== TEST_SIZE) {
    return empty(`the test needs exactly ${TEST_SIZE} posts; `
      + `got ${list.length}`);
  }
  const kappa = cohenKappa(list.map((p) => p.labellerA),
    list.map((p) => p.labellerB));
  if (kappa < PASS_LINES.kappa) {
    const r = empty(`kappa ${round(kappa, 3)} is under 0.60: tighten `
      + "the labelling guide and relabel the disagreements");
    return { ...r, kappa: round(kappa, 3) };
  }
  return score(list, base, kappa);
}
