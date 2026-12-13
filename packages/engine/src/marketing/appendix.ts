// The appendix of a proposal: the full study, built from the signed
// assessments exactly as they were written. Nothing is rewritten and no
// agent writes it: the host reads the records and lays them out, and
// says which discipline has no signed assessment.
import {
  MARKETING_ASSESSMENT_MAKERS, type MarketingDiscipline,
} from "@payroll/contract";

type Rec = Record<string, unknown>;
type Doc = { envelope: Rec; body: Rec };

/** One finding, as the assessment wrote it. */
export type MarketingAppendixFinding = {
  id: string; finding: string; evidence: string; grade: string;
};

/** One discipline of the study. */
export type MarketingAppendixPart = {
  discipline: MarketingDiscipline; maker: string; version: number;
  signedBy: string; date: string;
  looked: { what: string; where: string; how: string }[];
  findings: MarketingAppendixFinding[];
  topThree: string[];
  notAssessed: { what: string; why: string }[];
};

/** The appendix: a part for each signed discipline, in the order of the
 * disciplines, and the ones with no signed assessment. */
export type MarketingAppendix = {
  parts: MarketingAppendixPart[];
  missing: MarketingDiscipline[];
};

const SIGNED = ["signed-off", "released"];
const rows = (v: unknown): Rec[] => Array.isArray(v) ? v as Rec[] : [];
const s = (v: unknown) => typeof v === "string" ? v : "";

function partOf(d: MarketingDiscipline, doc: Doc): MarketingAppendixPart {
  const e = doc.envelope;
  const sign = (e["signOff"] ?? {}) as Rec;
  return { discipline: d, maker: MARKETING_ASSESSMENT_MAKERS[d],
    version: Number(e["version"] ?? 0), signedBy: s(sign["by"]),
    date: s(sign["date"] ?? e["date"]),
    looked: rows(doc.body["looked"]).map((r) => ({ what: s(r["what"]),
      where: s(r["where"]), how: s(r["how"]) })),
    findings: rows(doc.body["findings"]).map((r) => ({ id: s(r["id"]),
      finding: s(r["finding"]), evidence: s(r["evidence"]),
      grade: s(r["grade"]) })),
    topThree: ((doc.body["topThree"] ?? []) as string[]).map(String),
    notAssessed: rows(doc.body["notAssessed"]).map((r) => ({
      what: s(r["what"]), why: s(r["why"]) })) };
}

/** Builds the appendix from the records: the newest signed version of
 * each assessment. */
export function marketingAppendix(docs: readonly Doc[]): MarketingAppendix {
  const parts: MarketingAppendixPart[] = [];
  const missing: MarketingDiscipline[] = [];
  for (const d of Object.keys(MARKETING_ASSESSMENT_MAKERS) as
    MarketingDiscipline[]) {
    const top = docs.filter((x) =>
      x.envelope["artifact"] === `assessment-${d}`
      && SIGNED.includes(String(x.envelope["status"])))
      .sort((a, b) => Number(b.envelope["version"])
        - Number(a.envelope["version"]))[0];
    if (top) parts.push(partOf(d, top)); else missing.push(d);
  }
  return { parts, missing };
}
