// The refill round (LEDGER 4lc): when the judge's bans leave fewer than
// five drafts, the council asks as few seats as it can for replacements
// instead of refusing. The same fixed facts as round 2 apply, and the
// deal keeps "no screen in more than two of the five". At most two
// rounds; refills go after the backed drafts, for they had no review.
import {
  MARKETING_COUNCIL_PICKS, MARKETING_COUNCIL_REFILLS_MAX,
  MARKETING_SCREEN_MAX, type MarketingBrandKept, type MarketingCouncilDraft,
  type MarketingCouncilInput, type MarketingCouncilNote,
  type MarketingCouncilRefill, type MarketingCouncilReview,
  type MarketingCouncilRun,
} from "@payroll/contract";
import { choose, slotProblems, type Ranked } from "./council-gates";
import { fillFacts } from "./council-facts";
import {
  COUNCIL_SYSTEM, draftPrompt, readRefill, readVerdicts, refillReviewPrompt,
} from "./council-prompts";
import { each, type CouncilRun } from "./council-round";

/** The part of the run's work a refill reads and adds to. */
export type Held = { notes: MarketingCouncilNote[];
  drafts: MarketingCouncilDraft[];
  dropped: { id: string; drafter: string; why: string }[];
  refills: MarketingCouncilRefill[];
  reviews: MarketingCouncilReview[];
  ordered?: MarketingCouncilRun["ordered"];
  distinct?: MarketingCouncilRun["distinct"] };

export type Refilling = { r: CouncilRun; i: MarketingCouncilInput;
  kept: MarketingBrandKept; w: Held;
  /** Stops the council when too few members are left or time is out. */
  check: (round: string) => void };

const shuffled = <T>(xs: readonly T[], rng: () => number): T[] =>
  xs.map((x) => ({ x, k: rng() })).sort((a, b) => a.k - b.k)
    .map((o) => o.x);

/** What the seats are told not to reuse: the judge's words and the
 * central idea and hero of every banned draft. */
export function avoidText(w: Held, banned: ReadonlySet<string>,
  all: readonly Ranked[]): string {
  const said = (w.distinct?.rounds ?? []).flatMap((x) => [x.why,
    ...(x.scope ?? []).filter((s) => !s.holds).map((s) => s.why)])
    .filter((t) => t !== "" && t !== "none");
  const gone = all.filter((x) => banned.has(x.draft.id)).map((x) =>
    `- idea: ${x.draft.centralIdea} (hero: ${x.draft.heroTreatment})`);
  return ([...said.map((t) => `judge: ${t}`), ...gone].join("\n")
    || "none banned: the backed drafts repeat each other on the text gate")
    .slice(0, 1500);
}

/** One statement and one screen pool for each slot. A statement is
 * free when none of the surviving five carries it; a screen is free
 * while fewer than the maximum of the five show it, and no screen is
 * dealt to two slots. */
function deal(c: Refilling, five: readonly Ranked[], missing: number) {
  const taken = new Set(five.map((x) => x.draft.statement));
  const free = c.i.statements.map((s) => s.id).filter((s) => !taken.has(s));
  const statements = shuffled(free, c.r.rng).slice(0, missing);
  const used = (s: string) => five.filter((x) => x.draft.screenIds
    .includes(s)).length;
  const open = shuffled(c.i.screens.filter((s) => used(s)
    < MARKETING_SCREEN_MAX), c.r.rng);
  const size = Math.min(6, Math.floor(open.length
    / Math.max(1, statements.length)));
  const pools = statements.map((_, n) =>
    open.slice(n * size, (n + 1) * size));
  return { statements, pools };
}

/** The new drafts that hold the fixed facts of their slots; the rest
 * are dropped with the reason. */
function gated(c: Refilling, got: { member: { id: string };
  value: Parameters<typeof slotProblems>[0][] }[],
  slots: Map<string, number[]>, statements: string[], pools: string[][],
  kept: MarketingBrandKept, idOf: (seat: string, n: number) => string):
  Ranked[] {
  const fresh: Ranked[] = [];
  for (const { member, value } of got) {
    value.forEach((d, n) => {
      const at = slots.get(member.id)?.[n];
      const id = idOf(member.id, n);
      const why = slotProblems(d, c.i, kept, at === undefined ? undefined
        : statements[at], at === undefined ? [] : pools[at] ?? []);
      if (why.length > 0) c.w.dropped.push({ id, drafter: member.id,
        why: why.join("; ").slice(0, 600) });
      else fresh.push({ draft: { ...d, id, drafter: member.id },
        backers: [], score: 0 });
    });
  }
  return fresh;
}

/** The drafts the managing director ordered: each from its maker, told
 * what must change, reviewed by the others like a refill. */
export async function orderedDrafts(c: Refilling,
  orders: { maker: string; change: string }[], kept: Ranked[]):
  Promise<Ranked[]> {
  const { r, i, w } = c;
  const { statements, pools } = deal(c, kept, orders.length);
  const slots = new Map<string, number[]>();
  statements.forEach((_, n) => {
    const id = orders[n]!.maker;
    slots.set(id, [...(slots.get(id) ?? []), n]);
  });
  const got = await each(r, "draft", COUNCIL_SYSTEM, (m) => {
    const mine = slots.get(m.id) ?? [];
    return draftPrompt(i, c.kept, w.notes, m.readsPacks === true,
      mine.map((n) => statements[n] as string),
      mine.map((n) => pools[n] ?? []), undefined,
      mine.map((n) => `- ${orders[n]!.change}`).join("\n"));
  }, (m, a) => readRefill(a.text, (d) => fillFacts(d, i, c.kept),
    slots.get(m.id)!.length), [...slots.keys()]);
  const fresh = gated(c, got, slots, statements, pools, c.kept,
    (m, n) => `${m}-md-${n + 1}`);
  await reviewed(c, fresh, 0);
  fresh.forEach((x) => w.drafts.push(x.draft));
  return fresh;
}

/** One refill round: asks the seats, keeps the drafts that hold the
 * fixed facts, records the round. False when nothing could be asked. */
async function refill(c: Refilling, all: Ranked[], banned: Set<string>,
  five: Ranked[]): Promise<boolean> {
  const { r, i, kept, w } = c;
  const { statements, pools } = deal(c, five, MARKETING_COUNCIL_PICKS
    - five.length);
  const sitting = r.members.filter((m) => r.seats.get(m.id)?.failures
    .length === 0);
  if (statements.length === 0 || sitting.length === 0) return false;
  const slots = new Map<string, number[]>();
  statements.forEach((_, n) => {
    const id = (sitting[n % sitting.length] as { id: string }).id;
    slots.set(id, [...(slots.get(id) ?? []), n]);
  });
  const round = w.refills.length + 1;
  const avoid = avoidText(w, banned, all);
  const got = await each(r, "draft", COUNCIL_SYSTEM, (m) => {
    const mine = slots.get(m.id) ?? [];
    return draftPrompt(i, kept, w.notes, m.readsPacks === true,
      mine.map((n) => statements[n] as string),
      mine.map((n) => pools[n] ?? []), avoid);
  }, (_m, a) => readRefill(a.text, (c) => fillFacts(c, i, kept)),
    [...slots.keys()]);
  const fresh = gated(c, got, slots, statements, pools, kept,
    (m, n) => `${m}-r${round}-${n + 1}`);
  c.check(`refill round ${round}`);
  const backed = await reviewed(c, fresh, round);
  backed.forEach((x) => w.drafts.push(x.draft));
  all.push(...backed);
  refillsLast(all, new Set(w.refills.flatMap((f) => f.drafts)
    .concat(backed.map((x) => x.draft.id))));
  w.refills.push({ round, asked: [...slots.keys()],
    drafts: backed.map((x) => x.draft.id), avoid });
  return true;
}

/** Puts the refills after the drafts of the main review, the most
 * backed first; the order of the rest is kept. */
function refillsLast(all: Ranked[], refills: ReadonlySet<string>): void {
  const is = (x: Ranked) => refills.has(x.draft.id);
  all.splice(0, all.length, ...all.filter((x) => !is(x)),
    ...all.filter(is).sort((a, b) => b.backers.length - a.backers.length));
}

/** The refill drafts, reviewed by the seats that did not draft them:
 * each is backed or rejected with a line why. A draft nobody backs is
 * dropped. Returns the backed ones, with their backers. */
async function reviewed(c: Refilling, fresh: Ranked[], round: number):
  Promise<Ranked[]> {
  const { r, i, w } = c;
  if (fresh.length === 0) return [];
  const shown = shuffled(fresh, r.rng).map((x, n) =>
    ({ label: `R${n + 1}`, entry: x, draft: x.draft }));
  const by = new Map(shown.map((s) => [s.label, s.entry]));
  const others = (id: string) => shown.filter((s) => s.draft.drafter !== id);
  const got = await each(r, "review", COUNCIL_SYSTEM, (m) =>
    refillReviewPrompt(i, c.kept, others(m.id), m.readsPacks === true),
  (m, a) => readVerdicts(a.text, others(m.id).map((s) => s.label)),
  r.members.filter((m) => others(m.id).length > 0).map((m) => m.id));
  for (const { member, value } of got) {
    const backs = value.filter((v) => v.backs);
    backs.forEach((v) => {
      const e = by.get(v.label) as Ranked;
      e.backers.push(member.id);
      e.score += 1;
    });
    w.reviews.push({ member: member.id, backs: backs.map((v) =>
      (by.get(v.label) as Ranked).draft.id), comment: value.map((v) =>
      `${v.label}: ${v.why}`).join("; ").slice(0, 1500) });
  }
  c.check(`refill review ${round}`);
  fresh.filter((x) => x.backers.length === 0).forEach((x) =>
    w.dropped.push({ id: x.draft.id, drafter: x.draft.drafter,
      why: "no seat backed it in the refill review" }));
  return fresh.filter((x) => x.backers.length > 0);
}

/** The five from the unbanned drafts, refilling (at most twice) while
 * the bans leave fewer than five. `all` is the ranked list; refills
 * are added to its end, in drafter order. */
export async function refilled(c: Refilling, all: Ranked[],
  banned: Set<string>): Promise<Ranked[]> {
  const pick = () => choose(all.filter((x) => !banned.has(x.draft.id)));
  let five = pick();
  while (five.length < MARKETING_COUNCIL_PICKS
    && c.w.refills.length < MARKETING_COUNCIL_REFILLS_MAX
    && await refill(c, all, banned, five)) five = pick();
  return five;
}
