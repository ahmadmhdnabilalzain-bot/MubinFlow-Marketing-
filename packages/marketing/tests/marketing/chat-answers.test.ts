// The order chats mark each reply with the messages it answers and store
// one reply for them: a turn run again asks no agent and writes nothing.
import { describe, expect, it } from "vitest";
import {
  marketingAdjustChat, marketingConceptChat, marketingMemoryStore,
  marketingOpenJob, marketingSceneChat, marketingSceneStateMemory,
  MARKETING_BUILD_MAKER, type MarketingJobEnv,
} from "../../src/marketing";
import {
  marketingComboChat, type ComboAgentTurn, type ComboRecord,
} from "../../src/marketing/services/combo-chat";
import { marketingEditorSchema } from "../../../site-editor/src/schema";
import { loadFixture } from "../../../contract/tests/marketing-fixture";

const C = "demo-bakery";
const ME = { kind: "client" as const, id: "owner" };
const IDS = ["website/m1"];
const AT = "2026-12-20T09:00:00.000Z";
const clock = { now: async () => ({ ok: true as const, instant: AT }) };

/** A store with one website job, built and signed off. */
async function world() {
  const store = marketingMemoryStore();
  const env: MarketingJobEnv = { store, now: () => AT };
  await store.create("operator-own", "client-number", {
    client: "operator-own", n: 42, owner: C, at: AT });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: AT });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: { kind: "agent", id: "operations-manager" } });
  const job = j.ok ? j.job.number : "";
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const made = await store.create(C, "document", { client: C,
    jobNumber: job, envelope: { ...base, client: C, version: 40,
      status: "signed-off", signOff: { by: "operations-manager",
        date: "2027-07-01" } }, body: f["body"] } as never);
  expect(made.ok, MARKETING_BUILD_MAKER).toBe(true);
  return { store, job, ports: { store, clock } as never };
}
const agents = (turns: { from: string }[]) =>
  turns.filter((t) => t.from === "agent");

/** An agent that counts its calls and always says the same. */
const counted = <T>(turn: T) => {
  const a = Object.assign(async () => { a.seen += 1; return turn; },
    { seen: 0 });
  return a;
};

describe("one reply for one message in the order chats", () => {
  it("adjustment chat", async () => {
    const agent = counted({ say: "Which page do you mean?" });
    const w = await world();
    const chat = marketingAdjustChat({ ports: w.ports, agent,
      answers: () => IDS });
    await chat.reply(C, w.job, "change the header", ME);
    const again = await chat.reply(C, w.job, "change the header", ME);
    expect(again.ok && again.say).toContain("Which page");
    expect(agent.seen).toBe(1);
    const g = await w.store.get(C, "adjust-chat", w.job);
    expect(agents(g.ok ? g.record.turns : [])).toHaveLength(1);
  });

  it("concept chat", async () => {
    const agent = counted({ say: "What is missing for you?" });
    const w = await world();
    const chat = marketingConceptChat({ ports: w.ports, agent,
      answers: () => IDS });
    const ctx = { concepts: [], setsMade: 1 };
    await chat.reply(C, w.job, "not sure", ME, ctx);
    await chat.reply(C, w.job, "not sure", ME, ctx);
    expect(agent.seen).toBe(1);
    const g = await w.store.get(C, "concept-chat", w.job);
    expect(agents(g.ok ? g.record.turns : [])).toHaveLength(1);
  });

  it("scene chat", async () => {
    const agent = counted({ say: "We open at nine.", kind: "fact" as const,
      fact: "Open 9" });
    const state = marketingSceneStateMemory();
    const { ports } = await world();
    const chat = marketingSceneChat({ ports, agent, state,
      schema: marketingEditorSchema("beams" as never),
      answers: () => IDS });
    await chat.reply(C, "J-1", "when do you open", ME);
    await chat.reply(C, "J-1", "when do you open", ME);
    expect(agent.seen).toBe(1);
    expect(agents((await state.get(C, "J-1"))!.turns)).toHaveLength(1);
  });

  it("combined-order chat", async () => {
    const all = new Map<string, unknown>();
    const records = {
      get: async <T>(c: string, k: string) =>
        structuredClone(all.get(`${c}|${k}`)) as T | undefined,
      put: async (c: string, k: string, v: unknown) => {
        all.set(`${c}|${k}`, structuredClone(v));
      } };
    const combo: ComboRecord = { id: "c1", client: C,
      orders: { logo: "o-l", website: "o-w" }, changes: [], openedAt: AT };
    await records.put("combo-order", `${C}/c1`, combo);
    const agent = counted<ComboAgentTurn>({ say: "Which half?" });
    const chat = marketingComboChat({ records, agent,
      ports: { clock } as never, answers: () => IDS });
    const ctx = { concepts: [], limits: { logo: 2, website: 2 } };
    await chat.reply(C, "c1", "change it", ME as never, ctx);
    await chat.reply(C, "c1", "change it", ME as never, ctx);
    expect(agent.seen).toBe(1);
    const st = await records.get<{ turns: { from: string }[] }>(
      "combo-chat", `${C}/c1`);
    expect(agents(st!.turns)).toHaveLength(1);
  });
});
