// The creative director's rubric (LEDGER 4oh): beside the look aspects
// the floor judges against the references (4nt), the judge covers what a
// creative director would: the hook, the story, the brand, the copy, the
// proof and the restraint. A piece passes only when it beats the
// references, clears this rubric at 80 or more after deductions, and its
// pictures fit the business (4og). An aspect a kind of piece cannot have
// is not applicable, never zero; its weight goes to the others. The
// faults that can be counted are counted by code (marketing-cd-count.ts).
import {
  MARKETING_CD_FOCAL_MAX, MARKETING_CD_HEADLINE_FAIL, marketingCdBuzzwords,
  marketingCdInvented, marketingCdPassive, marketingCdWords,
} from "./marketing-cd-count";
import rubric from "../../../org/cd-rubric.json";

export const MARKETING_CD_ASPECTS = ["hook", "arc", "brand", "copy",
  "proof", "restraint"] as const;
export type MarketingCdAspect = typeof MARKETING_CD_ASPECTS[number];

/** The words the judge prompt quotes for each aspect. */
export const MARKETING_CD_DEFINITIONS = Object.fromEntries(
  MARKETING_CD_ASPECTS.map((a) => [a, (rubric.definitions as Record<string,
    string[]>)[a]!.join(" ")])) as Record<MarketingCdAspect, string>;

/** Out of 100, before any rescaling. */
export const MARKETING_CD_WEIGHTS = rubric.weights as Record<
  MarketingCdAspect, number>;

/** Points taken off the total: a template look is the judge's call,
 * the other three are counted by code. */
export const MARKETING_CD_DEDUCTIONS = rubric.deductions as {
  template: number; buzzword: number; focal: number; passive: number };
export type MarketingCdDeduction = keyof typeof MARKETING_CD_DEDUCTIONS;
export const MARKETING_CD_PASS = rubric.pass;
/** Verdicts made from this day carry the rubric; older ones are to be
 * judged again (LEDGER 4oh). */
export const MARKETING_CD_FROM = rubric.from;

/** Which aspects each kind of piece carries. Pages, ads and social
 * posts carry all; an app screen has no story arc and no proof; a
 * background effect has no words, so only the look-side aspects. */
export const MARKETING_CD_KINDS = rubric.kinds as Record<string,
  readonly MarketingCdAspect[]>;

/** The aspects a kind carries; [] where the rubric does not apply. */
export const marketingCdAspectsOf = (kind: string):
  readonly MarketingCdAspect[] => MARKETING_CD_KINDS[kind] ?? [];

/** What the rubric asks of a piece, once counted. `hasResult`: the
 * brief holds a real, sourced result; without one proof is not
 * applicable. `focal` is null where there is no capture to count. */
export type MarketingCdFaults = { template: boolean;
  headline: string; ctas: string[]; copy: string[]; brief: string[];
  focal: number | null; hasResult: boolean;
  signed?: readonly string[] };

/** The aspects scored for a piece: those its kind carries, less proof
 * where the brief has no real result. */
export const marketingCdScored = (kind: string, hasResult: boolean) =>
  marketingCdAspectsOf(kind).filter((a) => a !== "proof" || hasResult);

/** The weights over the aspects scored, rescaled to 100. */
export function marketingCdWeights(kind: string, hasResult: boolean):
  Partial<Record<MarketingCdAspect, number>> {
  const used = marketingCdScored(kind, hasResult);
  const sum = used.reduce((t, a) => t + MARKETING_CD_WEIGHTS[a], 0);
  return Object.fromEntries(used.map((a) => [a,
    Math.round(MARKETING_CD_WEIGHTS[a] * 10000 / sum) / 100]));
}

export type MarketingCdCounts = { headlineWords: number;
  buzzwords: string[]; passive: string[]; focal: number | null;
  invented: string[] };

/** The owner approved the signed concept's own headline: it alone may be
 * long, word for word (its Arabic: the text the Arabic gate passed). */
export const marketingCdSigned = (headline: string,
  signed: readonly string[] = []): boolean =>
  signed.some((s) => s.trim() === headline.trim());

/** Every countable fault, counted from the piece's own words. */
export const marketingCdCount = (f: MarketingCdFaults):
  MarketingCdCounts => ({ headlineWords: marketingCdWords(f.headline),
  buzzwords: marketingCdBuzzwords(f.headline),
  passive: marketingCdPassive(f.ctas), focal: f.focal,
  invented: marketingCdInvented([f.headline, ...f.ctas, ...f.copy],
    f.brief) });

export type MarketingCdRow = { aspect: MarketingCdAspect; score: number;
  weight: number; points: number };
export type MarketingCdTaken = { id: MarketingCdDeduction;
  points: number; why: string };
export type MarketingCdMath = { rows: MarketingCdRow[]; base: number;
  deductions: MarketingCdTaken[]; hardFails: string[]; total: number;
  pass: boolean };

/** 5bb: on a website 2 to 4 words is the aim and no word count alone
 * refuses a headline; printed and advert kinds keep their own limit. */
const WEBSITE_KINDS: readonly string[] = ["page", "card-page"];

const r2 = (n: number) => Math.round(n * 100) / 100;

/** The score math: each aspect's points (score of 10 times its rescaled
 * weight), the base, each deduction, the hard fails (off a website a
 * headline of eight words or more, a number the brief does not hold) and
 * the total.
 * Throws when a scored aspect has no score: never read as zero. */
export function marketingCdMath(kind: string, hasResult: boolean,
  scores: Partial<Record<MarketingCdAspect, number | null>>,
  c: MarketingCdCounts, template: boolean, signed = false):
  MarketingCdMath {
  const w = marketingCdWeights(kind, hasResult);
  const rows = marketingCdScored(kind, hasResult).map((aspect) => {
    const score = scores[aspect];
    if (typeof score !== "number") throw new Error(`rubric: ${aspect} `
      + "has no score and is applicable");
    const weight = w[aspect] as number;
    return { aspect, score, weight, points: r2(score / 10 * weight) };
  });
  const base = r2(rows.reduce((t, r) => t + r.points, 0));
  const D = MARKETING_CD_DEDUCTIONS;
  const deductions: MarketingCdTaken[] = [
    ...(template ? [{ id: "template" as const, points: D.template,
      why: "a template look" }] : []),
    ...(c.buzzwords.length > 0 ? [{ id: "buzzword" as const,
      points: D.buzzword, why: `buzzword headline: ${c.buzzwords.join(
        ", ")}` }] : []),
    ...(c.focal !== null && c.focal > MARKETING_CD_FOCAL_MAX ? [{
      id: "focal" as const, points: D.focal, why: `${c.focal} focal `
        + "points above the fold" }] : []),
    ...(c.passive.length > 0 ? [{ id: "passive" as const,
      points: D.passive, why: `passive call to action: ${c.passive.join(
        ", ")}` }] : [])];
  const hardFails = [
    ...(!signed && !WEBSITE_KINDS.includes(kind)
      && c.headlineWords >= MARKETING_CD_HEADLINE_FAIL ? [
      `headline of `
      + `${c.headlineWords} words (fails at ${MARKETING_CD_HEADLINE_FAIL}`
      + " or more)"] : []),
    ...c.invented.map((n) => `the number ${n} is not in the brief`)];
  const total = Math.max(0, r2(base - deductions.reduce(
    (t, d) => t + d.points, 0)));
  return { rows, base, deductions, hardFails, total,
    pass: total >= MARKETING_CD_PASS && hardFails.length === 0 };
}
