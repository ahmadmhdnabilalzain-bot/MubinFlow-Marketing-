// A rubric verdict as the tool builds it: every figure from the code.
import {
  MARKETING_CD_ASPECTS, marketingCdAspectsOf, marketingCdCount,
  marketingCdFaultsOf, marketingCdMath,
} from "../src";

export const ALL = [...MARKETING_CD_ASPECTS];
export const piece = (o: object = {}) => ({ headline: "Fresh tea, brewed slow",
  ctas: ["Book a table"], copy: ["Open daily from 8."],
  facts: ["Open daily from 8 to 22."], results: [] as string[],
  focal: null, ...o });
export const sc = (n: number): Record<string, number | null> =>
  Object.fromEntries(ALL.map((a) => [a, n]));

/** A verdict as the tool builds it: every figure from the code. */
export function verdict(o: { kind?: string; piece?: object; score?: number;
  template?: boolean; tweak?: (v: Record<string, any>) => void } = {}) {
  const kind = o.kind ?? "post";
  const p = piece(o.piece);
  const f = marketingCdFaultsOf(p as never, o.template ?? false);
  const used = marketingCdAspectsOf(kind);
  const scores = Object.fromEntries(used.map((a) => [a,
    a === "proof" && !f.hasResult ? null : o.score ?? 9]));
  const counts = marketingCdCount(f);
  const math = marketingCdMath(kind, f.hasResult, scores, counts,
    f.template);
  const v: Record<string, any> = { kind, lang: "en", judge: "seat", runs: 3,
    costUsd: 1, piece: p, template: { yes: f.template, reason: "r" },
    critique: used.map((a) => ({ aspect: a, score: scores[a],
      visual: "a teapot photo, big serif headline",
      copy: "the headline and the booking line", critique: "c" })),
    counts, math, notes: { concept: "c", copy: "c", art: "c" },
    pass: math.pass };
  o.tweak?.(v);
  return v;
}

