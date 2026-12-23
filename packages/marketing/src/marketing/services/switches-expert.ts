// "Let the expert decide": the client owner chooses it once, for a
// period, and can end it at any time; the host asks it to cover a plan
// or a piece. The engine judges; each choice, end and use is kept with
// an audit entry. The choice and its uses are kept in the collections
// `expert-choice` and `expert-use` (see the store note in the report).
import {
  MarketingExpertChoice, MarketingExpertUse, MARKETING_EXPERT_MAX_DAYS,
  MarketingClientId, IsoDate,
} from "@payroll/contract";
import type { MarketingRef } from "@payroll/contract";
import { marketingExpertCover } from "@payroll/engine/marketing";
import type { MarketingExpertInput } from "@payroll/engine/marketing";
import { z } from "zod";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingDoor, marketingKeyedId, marketingNow } from "./common";
import { marketingAuditSigner, marketingSeat, marketingTx }
  from "./queue-seat";
import {
  marketingActRefuse, type MarketingActAnswer, type MarketingActPorts,
} from "./queue-types";

type Ports = MarketingActPorts;
type Guard = <R extends { ok: boolean }>(f: (i: unknown) => Promise<R>) =>
  (i: unknown) => Promise<R | MarketingActAnswer<never>>;
type Said = MarketingActAnswer<{ already: boolean; choice?: string }>;
type Rec = { record: Record<string, unknown>; version: number };

/** The store as these records need it: two collections of their own. */
export interface MarketingExpertOps {
  list(client: string, collection: "expert-choice" | "expert-use",
    filter?: (r: any) => boolean): Promise<{ ok: true; records: Rec[] }
    | { ok: false; message: string }>;
  create(client: string, collection: "expert-choice" | "expert-use",
    record: unknown): Promise<{ ok: true } | { ok: false; code: string;
    message: string }>;
  replace(client: string, collection: "expert-choice", record: unknown,
    version: number): Promise<{ ok: true } | { ok: false; message: string }>;
}
const ops = (s: MarketingStoreOps) => s as unknown as MarketingExpertOps;
const session = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);
const ChooseIn = z.strictObject({ session, client: MarketingClientId,
  end: IsoDate });
const EndIn = z.strictObject({ session, client: MarketingClientId });

/** The choice and its end, as methods. */
export function marketingExpertApi(p: Ports, guard: Guard) {
  return {
    /** The client owner lets the expert decide until a date. */
    chooseExpert: guard((i) => choose(p, i)),
    /** The client owner ends it, at any time. */
    endExpert: guard((i) => finish(p, i)),
  };
}

const day = (t: string) => t.slice(0, 10);

async function openChoice(s: MarketingExpertOps, client: string) {
  const l = await s.list(client, "expert-choice",
    (r) => r.status === "active");
  return l.ok ? l.records : null;
}

/** The choice that runs on `today`: the latest chosen of those not
 * lapsed. A lapsed choice stays "active" in its record. */
export function marketingLiveChoice(open: readonly Rec[],
  today: string): Rec | undefined {
  const at = (r: Rec) => String(r.record["chosenAt"]);
  return open.filter((r) => String(r.record["end"]) >= today)
    .sort((a, b) => at(b).localeCompare(at(a)))[0];
}

async function chooseStep(s: MarketingExpertOps, client: string,
  chosen: { by: { name: string; role: string }; at: string; end: string }):
  Promise<MarketingActAnswer<{ already: boolean; choice: string }>> {
  const open = await openChoice(s, client);
  if (open === null) return marketingActRefuse("facts-missing", "unreadable");
  const live = marketingLiveChoice(open, day(chosen.at));
  if (live) return marketingOk({ already: true,
    choice: live.record.id as string });
  const all = await s.list(client, "expert-choice");
  const id = marketingKeyedId("expert-choice", client, chosen.at,
    String(all.ok ? all.records.length : 0));
  const rec = MarketingExpertChoice.safeParse({ id, client,
    chosenBy: chosen.by, chosenAt: chosen.at, start: day(chosen.at),
    end: chosen.end, status: "active" });
  if (!rec.success) {
    return marketingActRefuse("bad-input", `a choice runs up to `
      + `${MARKETING_EXPERT_MAX_DAYS} days, from today`);
  }
  const w = await s.create(client, "expert-choice", rec.data);
  return w.ok ? marketingOk({ already: false, choice: id })
    : marketingActRefuse("store-failed", w.message);
}

async function choose(p: Ports, input: unknown): Promise<Said> {
  const d = marketingDoor(ChooseIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, ["client-owner"]);
  if (!seat.ok) return seat;
  const tx = await marketingTx(p.store, i.client, (s) => chooseStep(ops(s),
    i.client, { by: { name: seat.signer.name, role: seat.signer.role },
      at: seat.now, end: i.end }));
  if (!tx.ok) return tx as never;
  const t = tx as unknown as { already: boolean; choice: string };
  const a = await marketingAuditSigner(p, i.client, seat.signer, seat.now,
    "setting", [t.choice], marketingKeyedId("audit-expert", t.choice, "on"));
  return a.ok ? marketingOk({ already: t.already, choice: t.choice }) : a;
}

async function endStep(s: MarketingExpertOps, client: string,
  by: { name: string; role: string }, at: string): Promise<Said> {
  const open = await openChoice(s, client);
  if (open === null) return marketingActRefuse("facts-missing", "unreadable");
  const top = marketingLiveChoice(open, day(at)) ?? open[0];
  if (!top) return marketingOk({ already: true });
  for (const r of open) {
    const w = await s.replace(client, "expert-choice", { ...r.record,
      status: "ended", endedBy: by, endedAt: at }, r.version);
    if (!w.ok) return marketingActRefuse("store-failed", w.message);
  }
  return marketingOk({ already: false, choice: top.record.id as string });
}

async function finish(p: Ports, input: unknown): Promise<Said> {
  const d = marketingDoor(EndIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const seat = await marketingSeat(p, i.session, i.client, ["client-owner"]);
  if (!seat.ok) return seat;
  const tx = await marketingTx(p.store, i.client, (s) => endStep(ops(s),
    i.client, { name: seat.signer.name, role: seat.signer.role },
    seat.now));
  if (!tx.ok) return tx as never;
  const t = tx as unknown as { already: boolean; choice?: string };
  if (t.already || t.choice === undefined) return marketingOk({
    already: true });
  const a = await marketingAuditSigner(p, i.client, seat.signer, seat.now,
    "setting", [t.choice], marketingKeyedId("audit-expert", t.choice, "off"));
  return a.ok ? marketingOk({ already: false, choice: t.choice }) : a;
}

/** What the host knows of the item: the engine's input, less the
 * choice, the client and today, which it reads itself. */
export type MarketingExpertAsk = Omit<MarketingExpertInput,
  "choice" | "client" | "today"> & { client: string; ref: MarketingRef };

export async function marketingExpertUseStep(
  s: MarketingExpertOps, ask: MarketingExpertAsk, today: string,
): Promise<MarketingActAnswer<{ use: MarketingExpertUse;
    already: boolean }>> {
  const l = await openChoice(s, ask.client);
  const open = l ?? [];
  const choice = (marketingLiveChoice(open, today) ?? open[0])?.record;
  const { ref, ...facts } = ask;
  const r = marketingExpertCover({ ...facts, choice: choice as never,
    today });
  if (!r.ok) return marketingActRefuse("rule-refused",
    `${r.code}: ${r.message}`);
  const c = choice as unknown as MarketingExpertChoice;
  const use = MarketingExpertUse.parse({ id: marketingKeyedId("expert-use",
    ask.client, c.id, ref.artifact, String(ref.version), ask.covers),
  client: ask.client, choice: c.id, restsOn: c.chosenBy,
  covers: ask.covers, ref, on: today, chain: r.chain, why: r.why,
  givenAs: r.approval });
  const w = await s.create(ask.client, "expert-use", use);
  const again = !w.ok && w.code === "exists";
  return w.ok || again ? marketingOk({ use, already: again })
    : marketingActRefuse("store-failed", w.message);
}

/** Asks whether the client's choice stands for an item, and keeps what
 * was decided, for whom and why. The use is audited with the choice
 * it rests on. Asked again for the same item it answers the first. */
export async function marketingExpertUse(p: Ports, ask: MarketingExpertAsk):
  Promise<MarketingActAnswer<{ use: MarketingExpertUse;
    already: boolean }>> {
  const day = await p.clock.localDate();
  const at = await marketingNow(p);
  if (!day.ok || !at.ok) return marketingActRefuse("no-clock", "no clock");
  const tx = await marketingTx(p.store, ask.client, (s) =>
    marketingExpertUseStep(ops(s), ask, day.date));
  if (!tx.ok) return tx as never;
  const t = tx as unknown as { use: MarketingExpertUse; already: boolean };
  const a = await p.audit.append(ask.client, { who: { kind: "agent",
    agent: t.use.chain.find((x) => x.role === "signer")!.by },
  at: at.instant, kind: "move", refersTo: [t.use.choice, t.use.id],
  idempotencyKey: marketingKeyedId("audit-expert-use", t.use.id) });
  return a.ok ? marketingOk(t) : marketingActRefuse("audit-failed", a.message);
}
