// `rightsGate`: the pre-flight's question, "is every asset and creator
// this post uses covered for its platform, country, medium and date?".
// It says "within the rules we hold", never "compliant". Facts: see
// rights-check.ts.
import { z } from "zod";
import { IsoDate, MarketingPlatformId, RightsMedium, RightsRecord }
  from "@payroll/contract";
import { gulfDayNumber } from "./gulf-calendar-dates";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { rightsCheckRecord, rightsCovers } from "./rights-check";
import type { RightsUse } from "./rights-check";

/** One finding of the gate, with the subject it is about. */
export type RightsFinding = { code: string;
  severity: "error" | "warning"; subjectId: string; message: string };

export type RightsGateAnswer =
  | { ok: true; within: boolean; findings: RightsFinding[] }
  | MarketingRefusal<"invalid-request">;

const Use = z.object({
  platform: MarketingPlatformId,
  country: z.string().regex(/^[A-Z]{2}$/),
  medium: RightsMedium,
  date: IsoDate,
  until: IsoDate.optional(),
  /** Every asset id and creator id the post uses. */
  subjectIds: z.array(z.string().min(1)).min(1),
});
export type RightsGateUse = z.infer<typeof Use>;

/** Is a creator permit's scheme right for the country? A Saudi post
 * needs Mawthooq, a UAE post the advertiser permit. */
const SCHEME_OF: Record<string, string> = {
  AE: "uae-advertiser-permit", SA: "saudi-mawthooq" };

function judge(id: string, records: RightsRecord[],
  use: RightsUse): RightsFinding[] {
  const mine = records.filter((r) => r.subjectId === id);
  const f = (code: string, severity: RightsFinding["severity"],
    message: string): RightsFinding => ({ code, severity, subjectId: id,
    message });
  if (!mine.length) {
    return [f("no-record", "error", `${id} has no rights record`)];
  }
  const good = mine.filter((r) => rightsCovers(r, use));
  if (good.length) {
    return good.flatMap((r) => rightsCheckRecord(r, use))
      .filter((x) => x.severity === "warning")
      .map((x) => f(x.code, "warning", x.message));
  }
  return mine.flatMap((r) => rightsCheckRecord(r, use))
    .map((x) => f(x.code, x.severity, x.message));
}

/** Permit scheme fault: a creator permit of the wrong scheme for the
 * country does not stand for it. */
function schemeFaults(id: string, records: RightsRecord[],
  country: string): RightsFinding[] {
  const want = SCHEME_OF[country];
  const permits = records.filter((r) => r.subjectId === id
    && r.kind === "creator-permit");
  if (!want || !permits.length || permits.some((r) => r.scheme === want)) {
    return [];
  }
  return [{ code: "scheme-out", severity: "error", subjectId: id,
    message: `${id} holds no ${want} for ${country}` }];
}

/** The gate. Records are parsed; a bad record or use is refused. */
export function rightsGate(recordsIn: unknown, useIn: unknown):
  RightsGateAnswer {
  const rs = z.array(RightsRecord).safeParse(recordsIn);
  if (!rs.success) {
    return marketingRefuse("invalid-request" as const,
      `a rights record is not valid: ${rs.error.issues[0]?.message}`);
  }
  const u = Use.safeParse(useIn);
  if (!u.success) {
    return marketingRefuse("invalid-request" as const,
      `the use is not valid: ${u.error.issues[0]?.message}`);
  }
  const use = u.data;
  if (use.until && gulfDayNumber(use.until)! < gulfDayNumber(use.date)!) {
    return marketingRefuse("invalid-request" as const,
      "the use ends before it begins");
  }
  const findings = use.subjectIds.flatMap((id) => [
    ...schemeFaults(id, rs.data, use.country),
    ...judge(id, rs.data, use)]);
  return { ok: true, findings,
    within: !findings.some((x) => x.severity === "error") };
}
