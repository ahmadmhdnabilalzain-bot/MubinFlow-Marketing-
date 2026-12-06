// The body shared by the nine assessments of a new client, made from
// outside before any access is given, and the no-promise rule.
import { z } from "zod";
import { text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import type { MarketingArtifactId } from "./marketing-org";

const PROMISE = [
  /\bguarantee[sd]?\b/i, /\bpromis(e|es|ed|ing)\b/i,
  /\bwill (double|triple|increase|grow|rank|reach|boost|multiply)\b/i,
  /\b\d+(\.\d+)?\s?%\s+(more|increase|growth|uplift|lift|higher)\b/i,
  /\bensure[sd]? (results|growth|sales|rankings?)\b/i,
];

/** Whether a sentence promises a result. */
export const marketingPromises = (s: string): boolean =>
  PROMISE.some((r) => r.test(s));

/** A text that promises no result. */
export const marketingNoPromise = (max: number) =>
  marketingProse(max).refine((s) => !marketingPromises(s),
    { message: "a result is never promised" });

const Looked = z.strictObject({
  what: text(1, 160),
  where: text(1, 300),
  how: z.enum(["seen", "read", "given"]),
  when: text(1, 60),
});

const Finding = z.strictObject({
  id: text(1, 40),
  finding: marketingProse(400),
  evidence: marketingProse(500),
  restsOn: text(1, 160).optional(),
  grade: z.enum(["observed", "inferred", "assumed"]),
  weight: z.enum(["high", "medium", "low"]),
});

const Opportunity = z.strictObject({
  id: text(1, 40),
  action: marketingProse(400),
  because: z.array(text(1, 40)).min(1),
  effect: marketingNoPromise(400),
  effort: z.enum(["small", "medium", "large"]),
  needs: marketingProse(300),
  canStart: z.enum(["now", "after-connection", "needs-client"]),
});

const NotAssessed = z.strictObject({
  what: text(1, 200),
  why: marketingProse(300),
  wouldLetItBe: marketingProse(300),
});

const Against = z.strictObject({
  what: text(1, 200),
  why: marketingProse(400),
});

const dup = (ids: string[]) =>
  ids.findIndex((x, i) => ids.indexOf(x) !== i);

/** The body of one assessment, one key per template section. */
export const MarketingAssessmentBody = marketingSection({
  looked: marketingTable(Looked, { min: 1 }),
  findings: marketingTable(Finding, { min: 3 }),
  opportunities: marketingTable(Opportunity, { min: 1 }),
  notAssessed: marketingTable(NotAssessed, { min: 1 }),
  doNot: marketingTable(Against),
  topThree: z.array(text(1, 40)).min(1).max(3),
}).superRefine((b, ctx) => {
  const bad = (path: (string | number)[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  const fids = b.findings.map((f) => f.id);
  const d = dup(fids);
  if (d >= 0) bad(["findings", d, "id"], "a finding id is used once");
  const oids = b.opportunities.map((o) => o.id);
  const e = dup(oids);
  if (e >= 0) bad(["opportunities", e, "id"], "an opportunity id is used once");
  b.looked.forEach((l, i) => {
    const addr = /^https?:\/\//.test(l.where);
    if (l.how === "given" && l.where !== "intake") {
      bad(["looked", i, "where"], "what was given is at \"intake\"");
    }
    if (l.how !== "given" && !addr) {
      bad(["looked", i, "where"], `${l.how} needs an address`);
    }
  });
  const rests = (f: (typeof b.findings)[number]) => b.looked.some((l) =>
    f.restsOn === l.what
    || f.evidence.toLowerCase().includes(l.what.toLowerCase()));
  b.findings.forEach((f, i) => {
    if (f.grade === "observed" && !rests(f)) {
      bad(["findings", i, "restsOn"],
        "an observed finding rests on a row of looked");
    }
  });
  b.opportunities.forEach((o, i) => o.because.forEach((id, j) => {
    if (!fids.includes(id)) {
      bad(["opportunities", i, "because", j], `${id} is not a finding`);
    }
  }));
  b.topThree.forEach((id, i) => {
    if (!oids.includes(id)) {
      bad(["topThree", i], `${id} is not an opportunity`);
    }
  });
  const t = dup(b.topThree);
  if (t >= 0) bad(["topThree", t], "an opportunity is named once");
});
export type MarketingAssessmentBody = z.infer<typeof MarketingAssessmentBody>;

/** Template heading -> body key, the same for all nine. */
export const MARKETING_ASSESSMENT_SECTIONS = {
  "What was looked at": "looked",
  "Findings": "findings",
  "Opportunities": "opportunities",
  "Not assessed": "notAssessed",
  "What we advise against": "doNot",
  "Top three": "topThree",
} as const;

/** Assessment body keys that hold header facts: none. */
export const MARKETING_ASSESSMENT_HEADER = [] as const;

/** One assessment's whole-document schema for the artifact `id`. */
export const marketingAssessment = <Id extends MarketingArtifactId>(
  id: Id) => marketingArtifact(id, MarketingAssessmentBody);
