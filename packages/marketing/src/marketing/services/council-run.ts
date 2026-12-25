// The concept council (LEDGER 4lm steps 3 and 4). One entry point:
// `marketingRunCouncil(input, members, options)`. Round 1 each member
// brainstorms; round 2 each sees every note and drafts whole-page
// concepts; round 3 each cross-reviews, drafter hidden, and the code
// takes the five by backers within the contract's floors. The five
// then face the owner's five on the blind bench. The whole council is
// timed against a limit of five minutes it cannot raise; a run past
// it, or one that fails any gate, comes back as a refused record.
import {
  marketingBrandKept, MarketingCouncilRun,
  MARKETING_COUNCIL_BACKS, MARKETING_COUNCIL_FAILURES_MAX,
  MARKETING_COUNCIL_PACK,
  MARKETING_COUNCIL_DRAFTS_MAX, MARKETING_COUNCIL_MEMBERS_MIN,
  MARKETING_COUNCIL_PICKS,
  MARKETING_COUNCIL_TARGET_MS, MARKETING_COUNCIL_MODELS_MIN,
  type MarketingBrandKept, type MarketingCouncilBench,
  type MarketingCouncilDistinct,
  type MarketingCouncilDraft,
  type MarketingCouncilInput, type MarketingCouncilNote,
  type MarketingCouncilPick, type MarketingCouncilRefill,
  type MarketingCouncilReview, type MarketingCouncilTalk,
} from "@payroll/contract";
import { benchPrompt, benchResult, BENCH_SYSTEM, councilItems,
  readVerdict, referenceItems } from "./council-bench";
import { councilGates } from "./council-concepts";
import {
  DISTINCT_SYSTEM, distinctPrompt, judgeOf, marketingCouncilDecides,
  readPairs, SCOPE_SYSTEM,
} from "./council-distinct";
import { isFamily } from "./council-family";
import { marketingCouncilOrdered } from "./council-md";
import { councilPreflight } from "./council-preflight";
import { hasArabic } from "./council-arabic";
import { assignScreens, assignStatements } from "./council-assign";
import { slotProblems, tally } from "./council-gates";
import { marketingCouncilConfirm } from "./talks-c";
import { refilled } from "./council-refill";
import { fillFacts } from "./council-facts";
import {
  brainstormPrompt, COUNCIL_SYSTEM, coreId, draftPrompt, readBacks,
  readConcepts, readNote, reviewPrompt,
} from "./council-prompts";
import {
  budgetSpent, each, elapsed, Hold, startRun, type CouncilRun,
} from "./council-round";
import type {
  MarketingCouncilAnswer, MarketingCouncilMember,
  MarketingCouncilOptions,
} from "./council-types";
import { marketingToldCut } from "./told-cut";

type Work = { notes: MarketingCouncilNote[];
  distinct?: MarketingCouncilDistinct;
  drafts: MarketingCouncilDraft[];
  refills: MarketingCouncilRefill[];
  dropped: { id: string; drafter: string; why: string }[];
  reviews: MarketingCouncilReview[]; picks: MarketingCouncilPick[];
  bench?: MarketingCouncilBench; talks?: MarketingCouncilTalk[];
  ordered?: MarketingCouncilRun["ordered"];
};

class Refused extends Error {}
/** A seat that will not confirm: the order is held, not refused. */
class Unconfirmed extends Error {}

/** The brand every concept keeps (LEDGER 4lu). A brand source that
 * gives none yet (no confirmation, no approved logo) stops the council. */
function brandOf(i: MarketingCouncilInput): MarketingBrandKept {
  const j = i.logoJob;
  const logo = j === undefined ? undefined : { delivered: j.delivered,
    approved: j.approved, ...(j.file === undefined ? {} : { file: j.file }),
    ...(j.colours === undefined ? {} : { colours: j.colours }) };
  return marketingBrandKept(i.brandSource, logo) as MarketingBrandKept;
}
function stop(why: string): never {
  throw new Refused(why);
}

/** Stops the council when fewer than three members are still sitting. */
function quorum(r: CouncilRun, round: string): void {
  const left = [...r.seats.values()].filter((s) =>
    s.failures.length === 0);
  // seats that broke are a technical stop; too few called is a refusal
  const out = (why: string): never => {
    if (left.length < r.seats.size) throw new Hold(why);
    return stop(why);
  };
  if (left.length < MARKETING_COUNCIL_MEMBERS_MIN) {
    out(`after ${round} only ${left.length} members are left, at least `
      + `${MARKETING_COUNCIL_MEMBERS_MIN} are needed`);
  }
  if (new Set(left.map((s) => s.model)).size
    < MARKETING_COUNCIL_MODELS_MIN) {
    out(`after ${round} the members left are of one model, at least `
      + `${MARKETING_COUNCIL_MODELS_MIN} are needed`);
  }
}

/** A round-1 note, if its member carries the core: it says the core's
 * id back and, when it reaches packs by itself, has read the guide. */
function carried(r: CouncilRun, i: MarketingCouncilInput,
  m: MarketingCouncilMember, a: MarketingCouncilAnswer) {
  const note = readNote(a.text);
  if (note.core !== coreId(i)) {
    throw new Error("the answer does not carry the website knowledge core");
  }
  const files = [...(r.read.get(m.id) ?? [])];
  if (m.readsPacks === true) {
    if (!files.some((f) => f.startsWith(`${MARKETING_COUNCIL_PACK}/`))) {
      throw new Error(`read no file of the ${MARKETING_COUNCIL_PACK} pack`);
    }
    const bare = (f: string) => f.replace(/^skills\//, "");
    const lacks = i.core.files.filter((f) => !files.includes(bare(f)));
    if (lacks.length > 0) {
      throw new Error(`did not read the core's whole files: ${lacks
        .join(", ")}`);
    }
  }
  r.acked.set(m.id, i.core.hash);
  return note;
}

async function brainstorm(r: CouncilRun, i: MarketingCouncilInput,
  kept: MarketingBrandKept, w: Work) {
  const got = await each(r, "brainstorm", COUNCIL_SYSTEM,
    (m) => brainstormPrompt(i, kept, m.readsPacks === true),
    (m, a) => carried(r, i, m, a));
  w.notes = got.map(({ member, value: { core: _c, ...n } }) =>
    ({ member: member.id, ...n }));
  quorum(r, "round 1");
}

async function draft(r: CouncilRun, i: MarketingCouncilInput,
  kept: MarketingBrandKept, w: Work) {
  const sitting = r.members.filter((m) => r.seats.get(m.id)?.failures
    .length === 0).map((m) => m.id);
  let dealt: Map<string, string[]>;
  let rooms: Map<string, string[][]>;
  try {
    dealt = assignStatements(i, sitting, MARKETING_COUNCIL_DRAFTS_MAX,
      r.rng);
    rooms = assignScreens(i, sitting, MARKETING_COUNCIL_DRAFTS_MAX, r.rng);
  } catch (e) {
    return stop(e instanceof Error ? e.message : "no statements dealt");
  }
  const got = await each(r, "draft", COUNCIL_SYSTEM,
    (m) => draftPrompt(i, kept, w.notes, m.readsPacks === true,
      dealt.get(m.id) ?? [], rooms.get(m.id) ?? []),
    (_m, a) => readConcepts(a.text, (c) => fillFacts(c, i, kept)));
  for (const { member, value } of got) {
    value.forEach((c, n) => {
      const id = `${member.id}-${n + 1}`;
      const why = slotProblems(c, i, kept, dealt.get(member.id)?.[n],
        rooms.get(member.id)?.[n] ?? []);
      if (why.length > 0) w.dropped.push({ id, drafter: member.id,
        why: marketingToldCut(why.join("; "), 600) });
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

/** The judge's rounds before the managing director is called in. */
const DISTINCT_ROUNDS = 3;

/** The five by the text gate, then cleared by the judge of
 * distinctness: a named pair drops its lower-ranked concept and the
 * five are taken again; after three rounds the managing director
 * decides. When the bans leave fewer than five, a refill round asks
 * for replacements (council-refill). */
async function distinctFive(r: CouncilRun, i: MarketingCouncilInput,
  kept: MarketingBrandKept, ranked: ReturnType<typeof tally>, w: Work,
  named?: string, ownerJudged = false) {
  const kin = isFamily(i) ? i.family : undefined;
  if (ownerJudged) return refilled({ r, i, kept, w, check: (x) =>
    quorum(r, x) }, ranked, new Set<string>());
  const judge = judgeOf(r.members, named);
  if (!judge) stop("there is no member to judge distinctness");
  const banned = new Set<string>();
  const rounds: NonNullable<Work["distinct"]>["rounds"] = [];
  for (let n = 0; n < DISTINCT_ROUNDS; n += 1) {
    const five = await refilled({ r, i, kept, w, check: (x) =>
      quorum(r, x) }, ranked, banned);
    if (five.length < MARKETING_COUNCIL_PICKS) {
      if (n === 0) return marketingCouncilOrdered({ r, i, kept, w,
        check: (x) => quorum(r, x) }, judge.id, rounds,
      tally(w.drafts, w.reviews));
      break;
    }
    const ids = five.map((f) => f.draft.id);
    const got = await each(r, "distinct", kin === undefined
      ? DISTINCT_SYSTEM : `${DISTINCT_SYSTEM} ${SCOPE_SYSTEM}`,
    () => distinctPrompt(five.map((f) => f.draft), kin),
    (_m, a) => readPairs(a.text, five.length, kin !== undefined), judge.id);
    const said = got[0]?.value;
    if (!said) stop("the judge of distinctness gave no verdict");
    const scope = said.scope?.map((x) => ({ pick: ids[x.n - 1] as string,
      holds: x.holds, why: marketingToldCut(x.why, 300) || "none" }));
    rounds.push({ picks: ids, why: said.why || "none",
      pairs: said.pairs.map(([a, b]) => [ids[a] as string,
        ids[b] as string]),
      ...(scope === undefined ? {} : { scope }) });
    w.distinct = { judge: judge.id, rounds };
    const off = scope?.filter((x) => !x.holds) ?? [];
    if (said.pairs.length === 0 && off.length === 0) return five;
    said.pairs.forEach(([, b]) => banned.add(ids[b] as string));
    off.forEach((x) => banned.add(x.pick));
  }
  const of = (ids: string[]) =>
    ids.map((id) => ranked.find((x) => x.draft.id === id)!);
  const decided = await marketingCouncilDecides(r, judge.id, ranked, rounds,
    (ids) => councilGates(of(ids), kept));
  w.distinct = { judge: judge.id, rounds, decided };
  return of(decided.picks);
}

async function review(r: CouncilRun, i: MarketingCouncilInput,
  kept: MarketingBrandKept, w: Work, o: MarketingCouncilOptions) {
  const shown = labelled(r, w.drafts);
  const labels = new Map(shown.map((s) => [s.label, s.draft.id]));
  const count = Math.min(MARKETING_COUNCIL_BACKS, shown.length);
  const got = await each(r, "review", COUNCIL_SYSTEM,
    (m) => reviewPrompt(i, kept, shown, count, m.readsPacks === true),
    (_m, a) => {
      const b = readBacks(a.text);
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
  const five = await distinctFive(r, i, kept, ranked, w, o.judge,
    o.ownerJudged === true);
  w.picks = five.map((f) => ({ draft: f.draft, backers: f.backers }));
  const bad = councilGates(five, kept);
  if (bad.length > 0) stop(`the concept contract refuses: ${bad[0]}`);
}

async function judge(r: CouncilRun, i: MarketingCouncilInput, w: Work) {
  const ours = councilItems(w.picks);
  const theirs = referenceItems(i.benchReference);
  const flips = new Map(r.members.map((m) => [m.id, r.rng() < 0.5]));
  const got = await each(r, "bench", BENCH_SYSTEM, (m) =>
    benchPrompt(ours, theirs, flips.get(m.id) === true),
  (m, a) => ({ member: m.id,
    ...readVerdict(a.text, flips.get(m.id) === true) }));
  if (got.length === 0) stop("no member gave a verdict on the bench");
  w.bench = benchResult(got.map((g) => g.value));
  quorum(r, "the bench");
  if (w.bench.result === "lost") stop("the five lost the blind bench "
    + "to the owner's five");
}

function seatsOf(r: CouncilRun, w: Work) {
  return [...r.seats.values()].map((s) => ({ ...s, ms: Math.round(s.ms),
    core: { hash: r.acked.get(s.id) ?? "", filesRead: [...(r.read.get(s.id)
      ?? [])], readsPacks: r.members.find((m) => m.id === s.id)
      ?.readsPacks === true },
    cited: [...new Set(w.drafts.filter((d) => d.drafter === s.id)
      .flatMap((d) => d.cites))] }));
}

function record(r: CouncilRun, i: MarketingCouncilInput, w: Work,
  why?: string, ownerJudged = false, heldFor?: "technical" | "seat") {
  const ms = Math.round(elapsed(r));
  const seats = seatsOf(r, w);
  const { refills, talks = [], ...rest } = w;
  return MarketingCouncilRun.parse({ job: i.job, coreHash: i.core.hash,
    status: why === undefined ? "accepted"
      : heldFor === undefined ? "refused" : "held",
    ...(heldFor === undefined ? {} : { heldFor }),
    ...(why === undefined ? {} : { refusedWhy: marketingToldCut(why, 600) }),
    seats, ...rest, talks, ...(ownerJudged ? { ownerJudged } : {}),
    ...(refills.length === 0 ? {} : { refills }),
    ...(r.repairs.length === 0 ? {} : { repairs: r.repairs }),
    ...(r.slips === 0 ? {} : { failureBudget: { limit:
      MARKETING_COUNCIL_FAILURES_MAX, used: r.slips,
      held: budgetSpent(r) } }),
    elapsedMs: ms, targetMs: MARKETING_COUNCIL_TARGET_MS,
    withinTarget: ms <= MARKETING_COUNCIL_TARGET_MS,
    phaseMs: Object.fromEntries(Object.entries(r.phaseMs).map(
      ([k, v]) => [k, Math.round(v)])),
    costUsd: seats.reduce((a, s) => a + s.costUsd, 0) });
}

/** Runs the council. Always returns a record: `accepted` with the
 * five, or `refused` with the reason (a member
 * lost, a gate broken, the bench lost). */
export async function marketingRunCouncil(input: MarketingCouncilInput,
  members: MarketingCouncilMember[], options: MarketingCouncilOptions = {}):
  Promise<MarketingCouncilRun> {
  const r = startRun(members, options);
  r.arabic = hasArabic(JSON.stringify(input));
  const w: Work = { notes: [], drafts: [], refills: [], dropped: [],
    reviews: [], picks: [] };
  try {
    const [first] = councilPreflight(input, members);
    if (first !== undefined) stop(first);
    quorum(r, "the call to sit");
    const kept = brandOf(input);
    await brainstorm(r, input, kept, w);
    await draft(r, input, kept, w);
    await review(r, input, kept, w, options);
    if (options.ownerJudged !== true) await judge(r, input, w);
    w.talks = await marketingCouncilConfirm(r, input.job, w,
      options.judge);
    const open = w.talks.filter((t) => t.state !== "confirmed");
    if (open.length > 0) {
      throw new Unconfirmed(`not confirmed by ${open.map((t) => t.seat)
        .join(", ")}: asked twice, the order is held for a person`);
    }
    quorum(r, "the confirmation");
    return record(r, input, w, undefined, options.ownerJudged === true);
  } catch (e) {
    if (e instanceof Refused) return record(r, input, w, e.message);
    if (e instanceof Hold || e instanceof Unconfirmed) {
      return record(r, input, w, e.message, false,
        e instanceof Hold ? "technical" : "seat");
    }
    throw e;
  }
}
