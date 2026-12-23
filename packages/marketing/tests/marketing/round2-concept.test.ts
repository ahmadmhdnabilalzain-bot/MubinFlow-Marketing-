// A yes that files and then fails to save the chat: the next yes
// files nothing new.
import { describe, expect, it } from "vitest";
import {
  marketingConceptChat, marketingMemoryStore, marketingOpenJob,
  type MarketingConceptAgent, type MarketingConceptAgentTurn,
  marketingRefuse,
  type MarketingConceptShown, type MarketingJobEnv, type MarketingStore,
} from "../../src/marketing";

const OP = "operator-own", C = "rimal-cafe";
const op = { kind: "agent", id: "operations-manager" } as const;
const me = { kind: "client", id: "owner" } as const;
const CONCEPTS: MarketingConceptShown[] = [
  { id: "council-1", headline: "Arabic first", idea: "RTL master", set: 1 },
  { id: "council-3", headline: "Approved.", idea: "a ledger", set: 1 }];

async function world() {
  const store: MarketingStore = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: op });
  const clock = { now: async () => ({ ok: true as const,
    instant: now() }) } as never;
  return { store, job: j.ok ? j.job.number : "", clock };
}
type W = Awaited<ReturnType<typeof world>>;

const scripted = (turns: MarketingConceptAgentTurn[]):
MarketingConceptAgent & { seen: number; inputs: unknown[] } => {
  const a = Object.assign(async (i: unknown) => {
    a.inputs.push(i);
    const t = turns[a.seen++];
    if (!t) throw new Error("the script ran out");
    return t;
  }, { seen: 0, inputs: [] as unknown[] });
  return a;
};
const chat = (w: W, agent: MarketingConceptAgent) =>
  marketingConceptChat({ ports: { store: w.store, clock: w.clock },
    agent });
const ctx = { concepts: CONCEPTS, setsMade: 2 };
const CHANGE = "keep the ledger idea but make the headline warmer";
const ASK: MarketingConceptAgentTurn = { say: `Concept "Approved." is `
  + `closest. I would ${CHANGE}. Shall I go ahead?`,
request: { concept: "council-3", change: CHANGE } };
const YES: MarketingConceptAgentTurn = { say: "Done, it is with the "
  + "team.", confirmed: true };
const filed = async (w: W) => {
  const r = await w.store.list(C, "concept-adjustment");
  return r.ok ? r.records.map((x) => x.record) : [];
};

describe("a second yes", () => {
  it("files nothing new", async () => {
    const w = await world();
    let down = false;
    const store = { ...w.store, replace: async (c: string, col: never,
      rec: unknown, v: number) => down && (col as string) === "concept-chat"
      ? marketingRefuse("changed", "the store is down")
      : w.store.replace(c, col, rec as never, v) } as MarketingStore;
    const c = marketingConceptChat({ ports: { store, clock: w.clock },
      agent: scripted([ASK, YES, YES]) });
    await c.reply(C, w.job, "warmer please", me, ctx);
    down = true;
    expect((await c.reply(C, w.job, "yes", me, ctx)).ok).toBe(false);
    down = false;
    const y = await c.reply(C, w.job, "yes", me, ctx);
    expect(y.ok && y.adjustment).toBe(1);
    expect(await filed(w)).toHaveLength(1);
  });
});
