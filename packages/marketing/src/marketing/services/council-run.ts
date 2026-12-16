// The concept council (LEDGER 4lm steps 3 and 4). One entry point:
// `runMarketingCouncil(input, members, options)`. Round 1 each member
// brainstorms; round 2 each sees every note and drafts whole-page
// concepts; round 3 each cross-reviews, drafter hidden, and the code
// takes the five by backers within the contract's floors. The five
// then face the owner's five on the blind bench. The whole council is
// timed against a limit of five minutes it cannot raise; a run past
// it, or one that fails any gate, comes back as a refused record.
import {
  MarketingCouncilRecord, MARKETING_COUNCIL_BACKS,
  MARKETING_COUNCIL_MEMBERS_MIN, MARKETING_COUNCIL_PICKS,
  MARKETING_COUNCIL_TARGET_MS, MARKETING_COUNCIL_VENDORS_MIN,
  type MarketingCouncilBench, type MarketingCouncilDraft,
  type MarketingCouncilInput, type MarketingCouncilNote,
  type MarketingCouncilPick, type MarketingCouncilReview,
} from "@payroll/contract";
import { benchPrompt, benchResult, BENCH_SYSTEM, councilItems,
  readVerdict, referenceItems } from "./council-bench";
import { conceptProblems, councilConcepts } from "./council-concepts";
import { choose, draftProblems, tally } from "./council-gates";
import {
  brainstormPrompt, COUNCIL_SYSTEM, draftPrompt, readBacks,
  readConcepts, readNote, reviewPrompt,
} from "./council-prompts";
import {
  each, elapsed, overLimit, startRun, type CouncilRun,
} from "./council-round";
import type {
  MarketingCouncilMember, MarketingCouncilOptions,
} from "./council-types";

type Work = { notes: MarketingCouncilNote[];
  drafts: MarketingCouncilDraft[];
  dropped: { id: string; drafter: string; why: string }[];
  reviews: MarketingCouncilReview[]; picks: MarketingCouncilPick[];
  bench?: MarketingCouncilBench };

class Refused extends Error {}
const stop = (why: string): never => { throw new Refused(why); };

/** Stops the council when fewer than three members are still sitting
 * or the time is out. */
function quorum(r: CouncilRun, round: string): void {
  if (overLimit(r)) stop(`past the limit of ${r.limitMs} ms in ${round}`);
  const left = [...r.seats.values()].filter((s) =>
    s.failures.length === 0);
  if (left.length < MARKETING_COUNCIL_MEMBERS_MIN) {
    stop(`after ${round} only ${left.length} members are left, at least `
      + `${MARKETING_COUNCIL_MEMBERS_MIN} are needed`);
  }
  if (new Set(left.map((s) => s.vendor)).size
    < MARKETING_COUNCIL_VENDORS_MIN) {
    stop(`after ${round} the members left are of one vendor, at least `
      + `${MARKETING_COUNCIL_VENDORS_MIN} are needed`);
  }
}

async function brainstorm(r: CouncilRun, i: MarketingCouncilInput, w: Work) {
  const got = await each(r, "brainstorm", COUNCIL_SYSTEM,
    () => brainstormPrompt(i), (_m, t) => readNote(t));
  w.notes = got.map((g) => ({ member: g.member.id, ...g.value }));
  quorum(r, "round 1");
}

async function draft(r: CouncilRun, i: MarketingCouncilInput, w: Work) {
  const got = await each(r, "draft", COUNCIL_SYSTEM,
    () => draftPrompt(i, w.notes), (_m, t) => readConcepts(t));
  for (const { member, value } of got) {
    value.forEach((c, n) => {
      const id = `${member.id}-${n + 1}`;
      const why = draftProblems(c, i);
      if (why.length > 0) w.dropped.push({ id, drafter: member.id,
        why: why.join("; ").slice(0, 600) });
      else w.drafts.push({ ...c, id, drafter: member.id });
    });
  }
  quorum(r, "round 2");
  if (w.drafts.length < MARKETING_COUNCIL_PICKS) {
    stop(`only ${w.drafts.length} drafts held the fixed facts`);
  }
}

/** Neutral labels in an order chance chooses, so the order and the
 * names give no hint of who drafted what. */
function labelled(r: CouncilRun, drafts: MarketingCouncilDraft[]) {
  const order = drafts.map((d) => ({ d, k: r.rng() }))
    .sort((a, b) => a.k - b.k).map((x) => x.d);
  return order.map((draft, n) => ({ label: `D${n + 1}`, draft }));
}

async function review(r: CouncilRun, i: MarketingCouncilInput, w: Work) {
  const shown = labelled(r, w.drafts);
  const labels = new Map(shown.map((s) => [s.label, s.draft.id]));
  const count = Math.min(MARKETING_COUNCIL_BACKS, shown.length);
  const got = await each(r, "review", COUNCIL_SYSTEM,
    () => reviewPrompt(shown, count), (_m, t) => {
      const b = readBacks(t);
      if (b.backs.some((l) => !labels.has(l))
        || new Set(b.backs).size !== count || b.backs.length !== count) {
        throw new Error(`backs are not ${count} different drafts shown`);
      }
      return b;
    });
  w.reviews = got.map((g) => ({ member: g.member.id,
    comment: g.value.comment, backs: g.value.backs.map((l) =>
      labels.get(l) as string) }));
  quorum(r, "round 3");
  const ranked = tally(w.drafts, w.reviews)
    .filter((x) => x.backers.length > 0);
  const five = choose(ranked, i.software);
  if (five.length < MARKETING_COUNCIL_PICKS) stop("the backed drafts "
    + "cannot make five that meet the floors");
  w.picks = five.map((f) => ({ draft: f.draft, backers: f.backers }));
  const bad = conceptProblems(councilConcepts(w.picks), i.software);
  if (bad.length > 0) stop(`the concept contract refuses: ${bad[0]}`);
}

async function judge(r: CouncilRun, i: MarketingCouncilInput, w: Work) {
  const ours = councilItems(w.picks);
  const theirs = referenceItems(i.benchReference);
  const flips = new Map(r.members.map((m) => [m.id, r.rng() < 0.5]));
  const got = await each(r, "bench", BENCH_SYSTEM, (m) =>
    benchPrompt(ours, theirs, flips.get(m.id) === true),
  (m, t) => ({ member: m.id,
    ...readVerdict(t, flips.get(m.id) === true) }));
  if (got.length === 0) stop("no member gave a verdict on the bench");
  w.bench = benchResult(got.map((g) => g.value));
  quorum(r, "the bench");
  if (w.bench.result === "lost") stop("the five lost the blind bench "
    + "to the owner's five");
}

function record(r: CouncilRun, job: string, w: Work, why?: string) {
  const ms = Math.round(elapsed(r));
  const seats = [...r.seats.values()].map((s) => ({ ...s,
    ms: Math.round(s.ms) }));
  return MarketingCouncilRecord.parse({ job,
    status: why === undefined ? "accepted" : "refused",
    ...(why === undefined ? {} : { refusedWhy: why.slice(0, 600) }),
    seats, ...w, elapsedMs: ms, targetMs: MARKETING_COUNCIL_TARGET_MS,
    limitMs: r.limitMs, withinTarget: ms <= MARKETING_COUNCIL_TARGET_MS,
    phaseMs: Object.fromEntries(Object.entries(r.phaseMs).map(
      ([k, v]) => [k, Math.round(v)])),
    costUsd: seats.reduce((a, s) => a + s.costUsd, 0) });
}

/** Runs the council. Always returns a record: `accepted` with the
 * five, or `refused` with the reason (past five minutes, a member
 * lost, a gate broken, the bench lost). */
export async function runMarketingCouncil(input: MarketingCouncilInput,
  members: MarketingCouncilMember[], options: MarketingCouncilOptions = {}):
  Promise<MarketingCouncilRecord> {
  const r = startRun(members, options);
  const timer = setTimeout(() => r.ctl.abort(), r.limitMs);
  const w: Work = { notes: [], drafts: [], dropped: [], reviews: [],
    picks: [] };
  try {
    quorum(r, "the call to sit");
    await brainstorm(r, input, w);
    await draft(r, input, w);
    await review(r, input, w);
    await judge(r, input, w);
    return record(r, input.job, w);
  } catch (e) {
    if (e instanceof Refused) return record(r, input.job, w, e.message);
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
