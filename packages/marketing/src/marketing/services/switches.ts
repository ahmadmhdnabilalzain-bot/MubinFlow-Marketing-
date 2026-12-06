// The switches: the review switch, pause and resume, and the two
// settings of the client. Each is a change by the person the policy
// names, kept with an audit entry, in one transaction with the
// standing releases it moves.
import {
  marketingLevelOf, type MarketingSigner, type MarketingSwitch,
} from "@payroll/contract";
import { marketingOk, type MarketingStoreOps } from "../ports";
import {
  marketingDoor, marketingKeyedId, marketingRefuseInternal,
  marketingSafely,
} from "./common";
import type { MarketingPlanOptions } from "./plan-stated";
import { marketingLevelChange } from "./switches-level";
import {
  MarketingPauseIn, MarketingResumeIn, MarketingReviewIn,
} from "./switches-input";
import { marketingSettingsApi } from "./switches-settings";
import { marketingAuditSigner, marketingSeat } from "./queue-seat";
import {
  marketingActRefuse, type MarketingActAnswer, type MarketingActPorts,
} from "./queue-types";

type Ports = MarketingActPorts;
type Said = MarketingActAnswer<{ level: 0 | 1 | 2; already: boolean }>;
const OWNER = ["client-owner"] as const;
const EITHER = ["client-owner", "operator"] as const;

/** Makes the switches. */
export function marketingSwitches(ports: Ports,
  options: MarketingPlanOptions = {}) {
  const guard = <R extends { ok: boolean }>(f: (i: unknown) => Promise<R>) =>
    (i: unknown) => marketingSafely(() => f(i), marketingRefuseInternal);
  return {
    /** The client owner turns review on (level 1) or off (level 2). */
    setReview: guard((i) => setReview(ports, options, i)),
    /** The client owner or the operator pauses the work: level 0. */
    pause: guard((i) => pause(ports, options, i)),
    /** Ends the pauses of the signed-in kind of person. */
    resume: guard((i) => resume(ports, options, i)),
    ...marketingSettingsApi(ports, options, guard),
  };
}

/** The switches. */
export type MarketingSwitches = ReturnType<typeof marketingSwitches>;

/** What a change of the switch record needs. */
type Change = { client: string; signer: MarketingSigner; now: string;
  today: string; edit: (sw: MarketingSwitch) => Partial<MarketingSwitch> |
  null };

// contract: missing. The switch record names only the client owner as
// the one who changed it, while the operator may pause and resume: an
// operator's change leaves the owner's name in `changedBy` and is told
// by the pause itself (`by`) and by the audit entry.
const changer = (sw: MarketingSwitch, who: MarketingSigner) =>
  who.role === "client-owner" ? who : sw.changedBy;

async function change(s: MarketingStoreOps, o: MarketingPlanOptions,
  c: Change): Promise<Said> {
  const got = await s.get(c.client, "switch", c.client);
  if (!got.ok) return marketingActRefuse("no-switch", "no switch is kept");
  const part = c.edit(got.record);
  if (part === null) return marketingOk({ level: got.record.level,
    already: true });
  const next = { ...got.record, ...part };
  const level = marketingLevelOf(next);
  const moved = await marketingLevelChange(s, { client: c.client,
    from: got.record.level, to: level, today: c.today,
    planApproved: next.planApproved }, o);
  if (!moved.ok) return moved;
  const w = await s.replace(c.client, "switch", { ...next, level,
    changedBy: changer(got.record, c.signer), changedAt: c.now },
  got.version);
  return w.ok ? marketingOk({ level, already: false })
    : marketingActRefuse("store-failed", w.message);
}

async function run(p: Ports, o: MarketingPlanOptions, client: string,
  session: string,
  roles: readonly ("client-owner" | "operator")[], kind: string,
  edit: Change["edit"]): Promise<Said> {
  const seat = await marketingSeat(p, session, client, roles);
  const day = await p.clock.localDate();
  if (!seat.ok) return seat;
  if (!day.ok) return marketingActRefuse("no-clock", day.message);
  const tx = await p.store.transaction(client, (s) => change(s, o,
    { client, signer: seat.signer, now: seat.now, today: day.date, edit }));
  if (!tx.ok) return tx as never;
  const level = (tx as unknown as { level: 0 | 1 | 2 }).level;
  const already = (tx as unknown as { already: boolean }).already;
  if (already) return marketingOk({ level, already });
  const a = await marketingAuditSigner(p, client, seat.signer, seat.now,
    "switch", [marketingKeyedId("switch", client)],
    marketingKeyedId("audit-switch", client, kind, seat.signer.userId,
      seat.now));
  return a.ok ? marketingOk({ level, already }) : a;
}

async function setReview(p: Ports, o: MarketingPlanOptions,
  input: unknown): Promise<Said> {
  const d = marketingDoor(MarketingReviewIn, input);
  if (!d.ok) return d;
  const i = d.value;
  return run(p, o, i.client, i.session, OWNER, `review-${i.review}`,
    (sw) => sw.review === i.review ? null : { review: i.review });
}

async function pause(p: Ports, o: MarketingPlanOptions,
  input: unknown): Promise<Said> {
  const d = marketingDoor(MarketingPauseIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, EITHER);
  if (!seat.ok) return seat;
  return run(p, o, i.client, i.session, EITHER, "pause", (sw) => {
    const mine = sw.pauses.some((x) => !x.endedAt
      && x.by.userId === seat.signer.userId);
    return mine ? null : { pauses: [...sw.pauses, { by: seat.signer,
      at: seat.now, reason: i.reason }] };
  });
}

async function resume(p: Ports, o: MarketingPlanOptions,
  input: unknown): Promise<Said> {
  const d = marketingDoor(MarketingResumeIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, EITHER);
  if (!seat.ok) return seat;
  let why: ReturnType<typeof marketingActRefuse> | null = null;
  const r = await run(p, o, i.client, i.session, EITHER, "resume", (sw) => {
    const open = sw.pauses.filter((x) => !x.endedAt);
    const mine = open.filter((x) => x.by.role === seat.signer.role);
    if (mine.length === 0) {
      why = open.length === 0
        ? marketingActRefuse("nothing-to-end", "no pause is open")
        : marketingActRefuse("pause-held-by-operator", open[0]!.by.role
          === "operator" ? "the operator holds the pause"
          : "the client holds the pause");
      return null;
    }
    return { pauses: sw.pauses.map((x) => !x.endedAt
      && x.by.role === seat.signer.role ? { ...x, endedAt: seat.now }
      : x) };
  });
  return why ?? r;
}
