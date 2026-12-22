// The body shared by the nine assessments of a new client, made from
// outside before any access is given, and the no-promise rule (the
// agency promises no result of its own; see marketing-promises).
import { z } from "zod";
import { text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingPromises } from "./marketing-promises";
import { MarketingCoverageRow, MarketingUnlock } from "./marketing-site-survey";
import { marketingArtifact } from "./marketing-envelope";
import type { MarketingArtifactId } from "./marketing-org";
import { boundedText } from "./marketing-bounds";

export { marketingPromises };

/** A text that promises no result. */
export const marketingNoPromise = (max: number) =>
  marketingProse(max).refine((s) => !marketingPromises(s),
    { message: "a result is never promised" });

/** How a thing was looked at. `glance` is one page load of a profile
 * the business itself links (LEDGER 4ec): what a visitor sees, not
 * insights. */
export const MARKETING_LOOKED_HOW = ["seen", "read", "given", "measured",
  "glance"] as const;

/** What one glance showed: only what the page itself shows. */
const Glance = z.strictObject({
  /** Marks the row as one look, not insights. */
  oneLook: z.literal(true),
  bio: text(1, 300).optional(),
  verified: z.boolean().optional(),
  /** The follower count as the page shows it, not a collected figure. */
  followersShown: text(1, 40).optional(),
  lastPostDate: text(1, 40).optional(),
  languages: z.array(text(1, 40)).min(1).max(4).optional(),
  /** A sign-in wall met: recorded, not worked around. */
  signInWall: z.boolean().optional(),
});

const Looked = z.strictObject({
  what: text(1, 160),
  where: text(1, 300),
  how: z.enum(MARKETING_LOOKED_HOW),
  when: text(1, 60),
  glance: Glance.optional(),
});

const INSIGHTS = /\b(reach|impressions?|engagement rate|insights?)\b/i;

const glanceIssue = (l: z.infer<typeof Looked>) => {
  const g = l.glance;
  if (l.how !== "glance") {
    return g === undefined ? null : { path: ["glance"] as string[],
      message: "glance detail belongs to a glance row" };
  }
  if (g === undefined) {
    return { path: ["glance"], message: "a glance row says what was seen" };
  }
  const saw = g.bio ?? g.followersShown ?? g.lastPostDate ?? g.languages
    ?? g.verified ?? (g.signInWall ? true : undefined);
  if (saw === undefined) {
    return { path: ["glance"],
      message: "a glance saw something, or met a sign-in wall" };
  }
  return g.bio !== undefined && INSIGHTS.test(g.bio)
    ? { path: ["glance", "bio"],
      message: "one look gives no reach or insights" } : null;
};

const Finding = z.strictObject({
  id: boundedText(1, 40, "id"),
  finding: marketingProse(400),
  evidence: marketingProse(500),
  restsOn: text(1, 160).optional(),
  /** An observed finding may cite a quoted line instead of a `looked`
   * row: the line, held in `evidence`, and where it was read. */
  quote: text(1, 300).optional(),
  quotedFrom: text(1, 300).optional(),
  grade: z.enum(["observed", "inferred", "assumed"]),
  weight: z.enum(["high", "medium", "low"]),
});

const Opportunity = z.strictObject({
  id: boundedText(1, 40, "id"),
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
  /** The platform or area, where it is a platform that cannot be read. */
  area: text(1, 80).optional(),
  /** What unlocks it: the sources allowed (marketing-site-survey). */
  unlockedBy: z.array(MarketingUnlock).min(1).max(4).optional(),
  /** Who can give what is missing; named for a platform area. */
  whoCanGive: text(1, 200).optional(),
  /** The whole assessment is not made yet: three findings are not
   * wanted of it. */
  whole: z.boolean().optional(),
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
  findings: marketingTable(Finding),
  opportunities: marketingTable(Opportunity, { min: 1 }),
  notAssessed: marketingTable(NotAssessed, { min: 1 }),
  doNot: marketingTable(Against),
  topThree: z.array(text(1, 40)).min(1).max(3),
  /** "Read N of M pages" for each kind of page: the host's own numbers
   * (LEDGER 4bl). Absent only where the host holds no survey. */
  coverage: marketingTable(MarketingCoverageRow, { max: 7 }).optional(),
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
    const gi = glanceIssue(l);
    if (gi !== null) bad(["looked", i, ...gi.path], gi.message);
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
    if (f.grade !== "observed" || rests(f)) return;
    const q = f.quote;
    if (q === undefined) {
      bad(["findings", i, "restsOn"],
        "an observed finding rests on a row of looked or a quoted line");
    } else if (!f.evidence.includes(q)) {
      bad(["findings", i, "quote"], "the evidence holds the quoted line");
    } else if (f.quotedFrom !== "intake"
      && !/^https?:\/\//.test(f.quotedFrom ?? "")) {
      bad(["findings", i, "quotedFrom"],
        "a quoted line says where it was read: an address or intake");
    }
  });
  b.notAssessed.forEach((n, i) => {
    if (n.area !== undefined && n.whoCanGive === undefined) {
      bad(["notAssessed", i, "whoCanGive"],
        "a platform not assessed says who can give what is missing");
    }
    if (n.whole && n.unlockedBy === undefined) {
      bad(["notAssessed", i, "unlockedBy"],
        "an area not assessed names what unlocks it");
    }
  });
  if (b.findings.length < 3 && !b.notAssessed.some((n) => n.whole)) {
    bad(["findings"], "three findings, or the area is not assessed");
  }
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
  "Looked at": "looked",
  "Findings": "findings",
  "Opportunities": "opportunities",
  "Not assessed": "notAssessed",
  "Do not": "doNot",
  "Top three": "topThree",
  "Coverage": "coverage",
} as const;

/** Assessment body keys that hold header facts: none. */
export const MARKETING_ASSESSMENT_HEADER = [] as const;

/** One assessment's whole-document schema for the artifact `id`. */
export const marketingAssessment = <Id extends MarketingArtifactId>(
  id: Id) => marketingArtifact(id, MarketingAssessmentBody);
