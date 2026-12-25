// The facts of the owner's dashboard, read from the product's own
// records through the same data functions the operator's screens use.
// Read only: nothing here writes, raises or sends.
import path from "node:path";
import { kit } from "../host";
import type { Seat } from "../seat";
import { catalogue, no, yes, type Result } from "../data/common";
import { clientView } from "../data/client";
import { listClients } from "../data/clients";
import { firstShotOf } from "../data/first-shot";
import { standingBoard } from "../data/standing";
import { healthSource } from "../health-source";
import { loadServer } from "../load";
import { emptyFacts, type Facts, type HealthFact, type WaitFact }
  from "../../owner/facts";
import {
  chatReadCost, costFact, decisionFact, entryFact, KINDS, orderFact,
  runFact, supportFact,
  type Kind,
} from "../../owner/records";
import { fixtureRecords, fixtureStore, type FixtureStore }
  from "./fixture";
import { readAgents, readRules } from "./rules";

type Rec = Record<string, unknown>;
/** Reads the records of one kind for one client, from a source. */
type Reader = (client: string, kind: Kind) => Promise<Rec[]>;

async function liveReader(): Promise<Reader> {
  const k = await kit();
  return async (c, kind) => {
    try {
      const r = await k.ports.store.list(c, kind as never);
      return r.ok ? r.records.map((x) => x.record as Rec) : [];
    } catch { return []; }
  };
}

const fixtureReader = (f: FixtureStore): Reader =>
  async (c, kind) => fixtureRecords(f, c, kind);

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

/** The website orders that wait (none without the production host). */
async function waitsOf(k: Awaited<ReturnType<typeof kit>>,
  clients: string[]): Promise<WaitFact[]> {
  if (!k.prod) return [];
  const node = await loadServer<typeof import("./waits-node")>(
    path.join("owner", "waits-node.ts"));
  return node.websiteWaits(k.prod.db, clients);
}

/** What the operator has been told about one client (the operations
 * inbox): read only. Empty on a fixture or when the port fails. */
async function inboxOf(client: string): Promise<Facts["inbox"]> {
  if (fixtureStore()) return [];
  try {
    const r = await (await kit()).ports.notify.list(client,
      { kind: "operator" });
    return r.ok ? r.items.map((i) => ({ id: i.id, client, kind: i.kind,
      refersTo: i.refersTo.join(", "), at: i.at, read: i.read })) : [];
  } catch { return []; }
}

type Base = Pick<Facts, "clients" | "views" | "standing" | "firstShot"
  | "health">;

/** The facts of a business: the base readings, and every client's
 * records of the four kinds, read the one way. */
async function assemble(base: Base, read: Reader): Promise<Facts> {
  const facts: Facts = { ...emptyFacts(new Date().toISOString()), ...base,
    agents: readAgents(), rules: readRules() };
  for (const c of base.clients.map((x) => x.client)) {
    const v = base.views[c];
    if (v) {
      facts.tasks.push(...v.tasks.map((t) => ({ ...t, client: c,
        stage: catalogue(t.artifact).stage })));
    }
    const [orders, runs, costs, support, entries, replies, decisions,
      answers, reads] = await Promise.all(KINDS.map((kind) => read(c, kind)));
    facts.orders.push(...orders!.map(orderFact));
    facts.runs.push(...runs!.map((r) => runFact(c, r)));
    facts.costs.push(...costs!.map((r) => costFact(c, r)),
      ...reads!.flatMap((r) => chatReadCost(c, r) ?? []));
    facts.support.push(...support!.map((r) => supportFact(c, r)));
    facts.entries.push(...entries!.map((r) => entryFact(c, r, replies!)));
    facts.decisions.push(...decisions!.map((r) =>
      decisionFact(c, r, answers!)));
    facts.inbox.push(...await inboxOf(c));
  }
  return facts;
}

async function fromFixture(f: FixtureStore): Promise<Facts> {
  return assemble({ clients: f.clients, views: f.views,
    standing: f.standing, firstShot: f.firstShot, health: f.health },
  fixtureReader(f));
}

export async function loadFacts(seat: Seat): Promise<Result<Facts>> {
  const fixture = fixtureStore();
  if (fixture) return yes(await fromFixture(fixture));
  const k = await kit();
  const [list, board] = await Promise.all([listClients(seat),
    standingBoard(seat)]);
  if (!list.ok) return no(list.code, list.message);
  if (!board.ok) return no(board.code, board.message);
  const views: Facts["views"] = {};
  const got = await Promise.all(list.value.map((c) =>
    clientView(seat, c.client)));
  got.forEach((v, i) => { if (v.ok) views[list.value[i]!.client] = v.value; });
  const shot = await firstShotOf(k);
  const facts = await assemble({ clients: list.value, views,
    standing: board.value, firstShot: shot.ok ? shot.value : null,
    health: await healthOf() }, await liveReader());
  facts.waits = await waitsOf(k, list.value.map((c) => c.client));
  return yes(facts);
}
