// Share of voice: each brand's share of the mentions counted, with
// the base on every figure (reading-results.md section 2, read
// 2026-12-10). A rival whose query was not tested makes the share
// meaningless, so it is refused. Originals and reposts are counted
// apart; a move clears the noise line only above 3 points, unless
// the base exceeds 3000 mentions.
import { z } from "zod";
import { type Base, BaseSchema, PASS_LINES, figure, type Figure }
  from "./base";
import { round } from "./stats";

export const BrandCountSchema = z.object({
  brand: z.string().min(1),
  /** Original posts only; reposts are listed apart. */
  originals: z.number().int().nonnegative(),
  reposts: z.number().int().nonnegative(),
  /** True only when the brand's query passed `testQuery`. */
  queryTested: z.boolean(),
});
export type BrandCount = z.infer<typeof BrandCountSchema>;

export type VoiceRow = { brand: string; share: Figure; reposts: number };
export type ShareOfVoice = { ok: boolean; rows: VoiceRow[];
  reasons: string[] };

const BASE_WORDS = "base is incomplete: name the query version, the "
  + "period and the tool";

/** Shares over originals; the base `n` is the total counted. */
export function shareOfVoice(counts: readonly BrandCount[], base: Base):
  ShareOfVoice {
  const fail = (why: string): ShareOfVoice => ({ ok: false, rows: [],
    reasons: [why] });
  if (!BaseSchema.safeParse(base).success) return fail(BASE_WORDS);
  const parsed = z.array(BrandCountSchema).safeParse(counts);
  if (!parsed.success || parsed.data.length < 2) {
    return fail("share of voice needs two or more brands with counts");
  }
  const untested = parsed.data.filter((c) => !c.queryTested);
  if (untested.length) {
    return fail("untested query for "
      + untested.map((c) => c.brand).join(", ")
      + ": test each rival's query to the same standard first");
  }
  const total = parsed.data.reduce((a, c) => a + c.originals, 0);
  if (total === 0) return fail("no mentions counted: no share to show");
  const b = { ...base, n: total };
  const rows = parsed.data.map((c) => ({ brand: c.brand,
    share: figure(round(c.originals / total), b), reposts: c.reposts }));
  return { ok: true, rows, reasons: [] };
}

export type Move = { brand: string; points: number;
  verdict: "moved" | "noise" };

/** Compares two periods; refuses when the query version or the tool
 * differs, since shares are not comparable across them. */
export function compareVoice(before: ShareOfVoice, after: ShareOfVoice):
  { moves: Move[]; reasons: string[] } {
  const b0 = before.rows[0]?.share.base;
  const a0 = after.rows[0]?.share.base;
  if (!before.ok || !after.ok || !b0 || !a0) {
    return { moves: [], reasons: ["a period has no valid share"] };
  }
  if (b0.queryVersion !== a0.queryVersion || b0.source !== a0.source) {
    return { moves: [], reasons: ["query version or tool differs between "
      + "the periods: shares are not comparable"] };
  }
  const big = Math.min(b0.n, a0.n) > PASS_LINES.noiseBase;
  const moves = after.rows.map((r) => {
    const was = before.rows.find((x) => x.brand === r.brand);
    const points = round((r.share.value - (was?.share.value ?? 0)) * 100, 1);
    const small = Math.abs(points) < PASS_LINES.noiseShare * 100;
    return { brand: r.brand, points,
      verdict: small && !big ? "noise" as const : "moved" as const };
  });
  return { moves, reasons: [] };
}
