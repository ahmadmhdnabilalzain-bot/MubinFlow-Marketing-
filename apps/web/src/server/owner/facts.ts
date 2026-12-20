// The facts of the owner's dashboard, read from the product's own
// records through the same data functions the operator's screens use.
// Read only: nothing here writes, raises or sends.
import { kit } from "../host";
import type { Seat } from "../seat";
import { catalogue, no, yes, type Result } from "../data/common";
import { clientView } from "../data/client";
import { listClients } from "../data/clients";
import { firstShotOf } from "../data/first-shot";
import { standingBoard } from "../data/standing";
import { healthSource } from "../health-source";
import { signupWorld } from "../signup";
import type { Facts, HealthFact, OrderFact } from "../../owner/facts";
import { readAgents, readRules } from "./rules";

const dayOf = (iso: string) => iso.slice(0, 10);

async function ordersOf(): Promise<OrderFact[]> {
  try {
    const w = await signupWorld();
    const all = await Promise.all((await w.book.clientIds())
      .map((c) => w.book.orders(c)));
    return all.flat().map((o) => ({ id: o.id, client: o.client,
      tier: o.tier, service: o.service ?? null,
      start: o.period.start, end: o.period.end, state: o.state,
      paidAt: o.paidAt ?? null }));
  } catch { return []; }
}

/** One look at health that raises and sends nothing: the source's own
 * read and its book of alerts as they stand. */
async function healthOf(): Promise<HealthFact | null> {
  try {
    const src = await healthSource();
    const h = await src.port.read(new Date().toISOString());
    if (!h.ok) return null;
    return { snapshot: h.snapshot, alerts: await src.book.list(),
      ...(src.parts ? { parts: src.parts() } : {}) };
  } catch { return null; }
}

export async function loadFacts(seat: Seat): Promise<Result<Facts>> {
  const k = await kit();
  const [list, board] = await Promise.all([listClients(seat),
    standingBoard(seat)]);
  if (!list.ok) return no(list.code, list.message);
  if (!board.ok) return no(board.code, board.message);
  const ids = list.value.map((c) => c.client);
  const views = await Promise.all(ids.map((c) => clientView(seat, c)));
  const facts: Facts = { asOf: new Date().toISOString(),
    clients: list.value, views: {}, tasks: [], orders: await ordersOf(),
    runs: [], costs: [], standing: board.value, firstShot: null,
    costTable: null, health: await healthOf(), agents: readAgents(),
    rules: readRules() };
  const shot = await firstShotOf(k);
  if (shot.ok) facts.firstShot = shot.value;
  for (const [i, v] of views.entries()) {
    const c = ids[i]!;
    if (!v.ok) continue;
    facts.views[c] = v.value;
    facts.tasks.push(...v.value.tasks.map((t) => ({ ...t, client: c,
      stage: catalogue(t.artifact).stage })));
    const [runs, costs] = await Promise.all([
      k.ports.store.list(c, "agent-run"),
      k.ports.store.list(c, "cost-entry")]);
    if (runs.ok) {
      facts.runs.push(...runs.records.map((x) => x.record).map((r) => ({
        id: r.id, client: c, task: r.task, agent: r.agent, model: r.model,
        state: r.state, day: dayOf(r.startedAt),
        costMicros: Number(r.actualCost), failed: r.state === "failed" })));
    }
    if (costs.ok) {
      facts.costs.push(...costs.records.map((x) => x.record).map((e) => ({
        client: c, order: e.order ?? null, kind: e.kind ?? null,
        agent: e.agent ?? null, provider: e.provider,
        day: dayOf(e.recordedAt), costMicros: Number(e.cost) })));
    }
  }
  return yes(facts);
}
