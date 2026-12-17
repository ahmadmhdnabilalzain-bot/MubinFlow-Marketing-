// The refill round (LEDGER 4lc): when the judge's bans leave fewer than
// five drafts, the council asks as few seats as it can for replacements
// instead of refusing. The same fixed facts as round 2 apply, and the
// deal keeps "no screen in more than two of the five". At most two
// rounds; refills go after the backed drafts, for they had no review.
import {
  MARKETING_COUNCIL_PICKS, MARKETING_COUNCIL_REFILLS_MAX,
  MARKETING_SCREEN_MAX, type MarketingBrandKept, type MarketingCouncilDraft,
  type MarketingCouncilInput, type MarketingCouncilNote,
  type MarketingCouncilRefill,
} from "@payroll/contract";
import { choose, slotProblems, type Ranked } from "./council-gates";
import { COUNCIL_SYSTEM, draftPrompt, readRefill } from "./council-prompts";
import { each, type CouncilRun } from "./council-round";

/** The part of the run's work a refill reads and adds to. */
export type Held = { notes: MarketingCouncilNote[];
  drafts: MarketingCouncilDraft[];
  dropped: { id: string; drafter: string; why: string }[];
  refills: MarketingCouncilRefill[];
  distinct?: { rounds: { why: string;
    scope?: { holds: boolean; why: string }[] | undefined }[] } | undefined };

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
  }, (_m, a) => readRefill(a.text), [...slots.keys()]);
  const held: string[] = [];
  for (const { member, value } of got) {
    const mine = slots.get(member.id) ?? [];
    value.forEach((d, n) => {
      const id = `${member.id}-r${round}-${n + 1}`;
      const at = mine[n];
      const why = slotProblems(d, i, kept, at === undefined ? undefined
        : statements[at], at === undefined ? [] : pools[at] ?? []);
      if (why.length > 0) w.dropped.push({ id, drafter: member.id,
        why: why.join("; ").slice(0, 600) });
      else {
        const draft = { ...d, id, drafter: member.id };
        w.drafts.push(draft);
        all.push({ draft, backers: [], score: 0 });
        held.push(id);
      }
    });
  }
  w.refills.push({ round, asked: [...slots.keys()], drafts: held, avoid });
  c.check(`refill round ${round}`);
  return true;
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
