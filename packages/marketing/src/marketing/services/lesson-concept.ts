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
import { marketingShownByDocument } from "./shown-options";
import { marketingToldCut } from "./told-cut";

const ART = "website-concept";
const WRITER = "creative-director";

/** Why a concept failed: one the client or owner dropped is taste; one
 * the creative director returned is the brief. A sector rule is no ground
 * at the idea stage (LEDGER 4ll). */
const groundOf = (c: MarketingWrittenConcept) =>
  c.status === "dropped" ? "taste" as const : "brief" as const;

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

/** The owner drops concepts after seeing the five (LEDGER 4ld, 4lb):
 * each named concept stays in the record as `dropped`, with the owner's
 * reason, and the owner's comment is recorded so the lesson carries it.
 * `shown` is every concept the owner was shown, to be kept as a showing
 * (LEDGER 4nz). Nothing is deleted. A concept that is not in the list is
 * an error. */
export function marketingOwnerDrop(
  list: readonly MarketingWrittenConcept[],
  comments: readonly MarketingConceptComment[],
  ids: readonly string[], reason: string, order: string) {
  const missing = ids.filter((id) => !list.some((c) => c.id === id));
  if (missing.length > 0) {
    throw new Error(`not concepts of this job: ${missing.join(", ")}`);
  }
  if (reason.trim() === "") throw new Error("the owner's reason is needed");
  if (reason.length > 300) {
    throw new Error("the reason is 300 characters or less: shorten it");
  }
  const why = reason;
  const before = marketingShownByDocument("website-concept",
    { landingConcepts: list }, order);
  return {
    shown: before,
    list: list.map((c) => ids.includes(c.id)
      ? { ...c, status: "dropped" as const, rejectedWhy: why } : c),
    comments: [...comments, ...ids.map((id) => ({ concept: id,
      by: "owner" as const, point: why, status: "done" as const,
      answer: "Dropped; the concept stays in the record." }))],
  };
}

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

/** A picture the client turns down on a client job (LEDGER 4ld) becomes a
 * lesson candidate for the picture maker, as a client amend proposed by
 * the account manager: the reason is kept only as quoted evidence. */
export function marketingPictureLessons(store: MarketingLessonStore,
  client: string, turnedDown: readonly { concept: string; why: string }[],
  at: string): MarketingLesson[] {
  const out: MarketingLesson[] = [];
  const art = "website-concept-pictures";
  for (const t of turnedDown) {
    const key = marketingLessonKey({ roles: ["generation-specialist"],
      artifacts: [art], ground: "taste" });
    const quote = marketingToldCut(`${t.concept}: ${t.why}`, 300);
    const open = store.open(client, key);
    if (open) {
      const r = store.replace({ ...open, quotes: [...(open.quotes ?? []),
        quote].slice(-10), also: [...(open.also ?? []),
        `${art}-${t.concept}`].slice(-20) });
      if (r.ok) out.push(r.lesson);
      continue;
    }
    const rule = marketingTemplateRule("taste", art);
    const evidence = `${art}-${t.concept}`;
    const w = store.put({ id: marketingKeyedId("lesson", client,
      "client-amend", evidence, rule), client, scope: "client",
    roles: ["generation-specialist"], artifacts: [art],
    trigger: "client-amend", ground: "taste", rule, evidence,
    quotes: [quote], status: "proposed", proposedBy: "account-manager",
    createdAt: at, hits: 0, repeats: 0, held: 0 });
    if (w.ok) out.push(w.lesson);
  }
  return out;
}
