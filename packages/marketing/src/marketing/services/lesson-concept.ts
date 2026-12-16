// Rejected and returned landing concepts feed the lessons loop that
// already exists (LEDGER 4dt, 4lb); this is no second loop. A concept the
// creative director rejects, or returns with a comment, becomes a lesson
// candidate under the existing store: proposed, then decided by the named
// role through `lesson_decide`. A concept the client drops after seeing the
// five (LEDGER 4ld) feeds it as a client amend, proposed by the account
// manager. The candidate's rule is the fixed
// template of its ground; the concept, the director's comments and why it
// failed are kept only as quoted evidence. A client's lessons are shown
// only to that client's tasks; the store and the matcher keep it so.
import type {
  MarketingConceptComment, MarketingLesson, MarketingWrittenConcept,
} from "@payroll/contract";
import { marketingKeyedId } from "./common";
import { marketingTemplateRule } from "./lesson-match";
import { marketingLessonKey, type MarketingLessonStore }
  from "./lesson-store";

const ART = "website-concept";
const WRITER = "creative-director";

/** Why a concept failed: a failed sector check is a rule, a lack of fit
 * is the brief. */
const groundOf = (c: MarketingWrittenConcept) =>
  c.status === "dropped" ? "taste" as const
    : c.sectorCheck.passed ? "brief" as const : "rule" as const;

const quotesOf = (c: MarketingWrittenConcept,
  comments: readonly MarketingConceptComment[]) => [
  `${c.id}: ${c.status}${c.rejectedWhy ? ` - ${c.rejectedWhy}` : ""}`,
  ...comments.filter((m) => m.concept === c.id).map((m) =>
    `${c.id} point (${m.status}): ${m.point}${m.answer
      ? ` -> ${m.answer}` : ""}`),
].map((q) => q.slice(0, 300)).slice(0, 10);

/** The concepts that teach something: rejected, dropped by the client, or
 * approved only after a comment was answered (what changed, and why it
 * passed). */
export const marketingLessonConcepts = (
  list: readonly MarketingWrittenConcept[],
  comments: readonly MarketingConceptComment[]) => list.filter((c) =>
  c.status !== "approved"
  || comments.some((m) => m.concept === c.id && m.status !== "open"));

/** Files a lesson candidate for each concept that teaches something, or
 * adds to the open one under the same key. Returns the lessons proposed
 * or extended. Nothing is deleted: a rejected concept stays in the job
 * record, and a candidate only waits for a decider. */
export function marketingConceptLessons(store: MarketingLessonStore,
  client: string, list: readonly MarketingWrittenConcept[],
  comments: readonly MarketingConceptComment[], at: string):
  MarketingLesson[] {
  const out: MarketingLesson[] = [];
  for (const c of marketingLessonConcepts(list, comments)) {
    const ground = groundOf(c);
    const key = marketingLessonKey({ roles: [WRITER], artifacts: [ART],
      ground });
    const quotes = quotesOf(c, comments);
    const open = store.open(client, key);
    if (open) {
      const merged = [...(open.quotes ?? []), ...quotes].slice(-10);
      const r = store.replace({ ...open, quotes: merged,
        also: [...(open.also ?? []), `${ART}-${c.id}`].slice(-20) });
      if (r.ok) out.push(r.lesson);
      continue;
    }
    const dropped = c.status === "dropped";
    const rule = marketingTemplateRule(ground, ART);
    const evidence = `${ART}-${c.id}`;
    const w = store.put({ id: marketingKeyedId("lesson", client, "return",
      evidence, rule), client, scope: "client", roles: [WRITER],
    artifacts: [ART], trigger: dropped ? "client-amend" : "return", ground,
    rule, evidence, quotes, status: "proposed",
    proposedBy: dropped ? "account-manager" : WRITER, createdAt: at, hits: 0,
    repeats: 0, held: 0 });
    if (w.ok) out.push(w.lesson);
  }
  return out;
}

/** The lesson ids a concept task was shown and the concept does not
 * cite: the concept record must cite each lesson it was shown. */
export const marketingUncitedLessons = (shown: readonly string[],
  cited: readonly string[]) => shown.filter((id) =>
  !cited.some((c) => id.startsWith(c) || c.startsWith(id.slice(0, 8))));

/** Rejected concepts of the earlier version that the later one lost: a
 * rejected concept is never deleted from the job record. */
export const marketingLostRejections = (
  before: readonly MarketingWrittenConcept[],
  after: readonly MarketingWrittenConcept[]) => before
  .filter((c) => c.status === "rejected")
  .filter((c) => !after.some((a) => a.id === c.id && a.status
    === "rejected")).map((c) => c.id);
