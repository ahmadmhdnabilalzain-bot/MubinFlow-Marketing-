// The order chats mark each reply with the messages it answers and store
// one reply for them: a turn run again asks no agent and writes nothing.
import { createCited } from "./services/inputs-kit";
import { describe, expect, it } from "vitest";
import {
  marketingAdjustChat, marketingConceptChat, marketingMemoryStore,
  marketingOpenJob, marketingSceneChat, marketingSceneStateMemory,
  MARKETING_BUILD_MAKER, type MarketingJobEnv,
} from "../../src/marketing";
import {
  marketingComboChat, type ComboAgentTurn, type ComboRecord,
} from "../../src/marketing/services/combo-chat";
import { marketingFiledFor, marketingUnfiled }
  from "../../src/marketing/services/chat-once";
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
    // the job's order: the build cites the brief its client said yes to
    title: "Site", order: "7f6b2c0e-2222-4a4a-9b9b-222222222222",
    by: { kind: "agent", id: "operations-manager" } });
  const job = j.ok ? j.job.number : "";
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const made = await createCited(store, C,
    { client: C,
    jobNumber: job, envelope: { ...base, client: C, version: 40,
      status: "signed-off", signOff: { by: "operations-manager",
        date: "2027-07-01" } }, body: f["body"] } as never);
  expect(made.ok ? "" : made.message, MARKETING_BUILD_MAKER).toBe("");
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
      ports: { clock, store: marketingMemoryStore() } as never,
      answers: () => IDS });
    const ctx = { concepts: [], limits: { logo: 2, website: 2 } };
    await chat.reply(C, "c1", "change it", ME as never, ctx);
    await chat.reply(C, "c1", "change it", ME as never, ctx);
    expect(agent.seen).toBe(1);
    const st = await records.get<{ turns: { from: string }[] }>(
      "combo-chat", `${C}/c1`);
    expect(agents(st!.turns)).toHaveLength(1);
  });
});

/** The chat's next save fails, as a death after the filing would. */
function failing(store: ReturnType<typeof marketingMemoryStore>,
  kind: string) {
  const w = { fail: false };
  const real = store.replace.bind(store);
  store.replace = (async (c: string, k: string, ...rest: unknown[]) => {
    if (w.fail && k === kind) {
      w.fail = false;
      return { ok: false, code: "store-failed", message: "disk" };
    }
    return real(c, k as never, ...rest as [never, never]);
  }) as never;
  return w;
}

describe("a round filed before the chat save failed", () => {
  it.each(["revision", "request"])("adjustment chat: %s", async (route) => {
    const w = await world();
    let ids = ["website/m1"];
    const turns = [{ say: "I will make the number larger. Shall I?",
      request: "make the number larger",
      points: [{ target: "header", change: "make the number larger" }] },
    { say: "Done, passed on.", confirmed: true }];
    let n = 0;
    const agent = async () => turns[Math.min(n++, 1)]!;
    const chat = marketingAdjustChat({ ports: w.ports, agent,
      answers: () => ids,
      ...(route === "request" ? { rounds: 0 } : {}) });
    const down = failing(w.store, "adjust-chat");
    await chat.reply(C, w.job, "make the number larger", ME);
    ids = ["website/m2"];
    down.fail = true;
    const lost = await chat.reply(C, w.job, "yes", ME);
    expect(lost.ok).toBe(false);
    const again = await chat.reply(C, w.job, "yes", ME);
    expect(again.ok).toBe(true);
    const filed = await w.store.list(C, "job-adjustment");
    expect(filed.ok && filed.records.length).toBe(route === "request"
      ? 0 : 1);
    const g = await w.store.get(C, "adjust-chat", w.job);
    expect(g.ok && g.record.turns.some((t) =>
      t.answers?.includes("website/m2"))).toBe(true);
  });

  it("scene chat", async () => {
    const w = await world();
    const state = marketingSceneStateMemory();
    let down = false;
    const real = state.set.bind(state);
    state.set = async (c, j, r) => {
      if (down) { down = false; throw new Error("disk"); }
      return real(c, j, r);
    };
    let ids = ["website/m1"];
    const schema = marketingEditorSchema("beams" as never);
    const turns = [{ say: "I will set the speed to 0.4. Shall I?",
      kind: "scene" as const, changes: { scrollRate: 0.4 } },
    { say: "Done, passed on.", confirmed: true }];
    let n = 0;
    const chat = marketingSceneChat({ ports: w.ports, state, schema,
      agent: async () => turns[Math.min(n++, 1)]!, answers: () => ids });
    await chat.reply(C, w.job, "slower please", ME);
    ids = ["website/m2"];
    down = true;
    await chat.reply(C, w.job, "yes", ME).catch(() => {});
    const again = await chat.reply(C, w.job, "yes", ME);
    expect(again.ok).toBe(true);
    const filed = await w.store.list(C, "job-adjustment");
    expect(filed.ok && filed.records.length).toBe(1);
  });

  it("combined-order chat", async () => {
    const all = new Map<string, unknown>();
    let down = false;
    const records = {
      get: async <T>(c: string, k: string) =>
        structuredClone(all.get(`${c}|${k}`)) as T | undefined,
      put: async (c: string, k: string, v: unknown) => {
        if (down && c === "combo-chat") {
          down = false;
          throw new Error("disk");
        }
        all.set(`${c}|${k}`, structuredClone(v));
      } };
    await records.put("combo-order", `${C}/c1`, { id: "c1", client: C,
      orders: { logo: "o-l" }, changes: [], openedAt: AT });
    const turns: ComboAgentTurn[] = [{ say: "Warmer logo. Shall I?",
      change: { half: "logo", matter: "taste", text: "warmer" } },
    { say: "Done.", confirmed: true }];
    let n = 0, ids = ["website/m1"];
    const ports = { clock, store: marketingMemoryStore() } as never;
    const chat = marketingComboChat({ records, ports,
      agent: async () => turns[Math.min(n++, 1)]!, answers: () => ids });
    const ctx = { concepts: [], limits: { logo: 2 } as never };
    await chat.reply(C, "c1", "warmer please", ME as never, ctx);
    ids = ["website/m2"];
    down = true;
    await chat.reply(C, "c1", "yes", ME as never, ctx).catch(() => {});
    const again = await chat.reply(C, "c1", "yes", ME as never, ctx);
    expect(again.ok).toBe(true);
    const c = await records.get<ComboRecord>("combo-order", `${C}/c1`);
    expect(c!.changes).toHaveLength(1);
  });

  it("concept chat", async () => {
    const w = await world();
    let down = false;
    const real = w.store.replace.bind(w.store);
    w.store.replace = (async (c: string, k: string, ...rest: unknown[]) => {
      if (down && k === "concept-chat") {
        down = false;
        return { ok: false, code: "store-failed", message: "disk" };
      }
      return real(c, k as never, ...rest as [never, never]);
    }) as never;
    const change = "make the headline warmer";
    const turns = [{ say: `I would ${change}. Shall I go ahead?`,
      request: { concept: "council-3", change } },
    { say: "Done.", confirmed: true }];
    let n = 0, ids = ["website/m1"];
    const chat = marketingConceptChat({ ports: w.ports,
      agent: async () => turns[Math.min(n++, 1)]!, answers: () => ids });
    const ctx = { setsMade: 2, concepts: [{ id: "council-3",
      headline: "Approved.", idea: "a ledger", set: 1 as const }] };
    await chat.reply(C, w.job, "warmer please", ME, ctx);
    ids = ["website/m2"];
    down = true;
    await chat.reply(C, w.job, "yes", ME, ctx);
    const again = await chat.reply(C, w.job, "yes", ME, ctx);
    expect(again.ok).toBe(true);
    const filed = await w.store.list(C, "concept-adjustment");
    expect(filed.ok && filed.records.length).toBe(1);
  });

  it("goes by each message's id, not by the turn's set", () => {
    const filed = [{ answers: ["website/m2"], request: "larger" }];
    const find = (ids: string[], request: string) => marketingFiledFor(
      filed, ids, (r) => r.request === request);
    // the yes comes again with new words beside it: not filed again
    expect(find(["website/m2", "website/m3"], "larger")).toBe(filed[0]);
    expect(find(["website/m2"], "anything")).toBe(filed[0]);
    // another request in the new words is filed
    expect(find(["website/m2", "website/m3"], "blue")).toBeUndefined();
    expect(find(["website/m3"], "larger")).toBeUndefined();
    expect(marketingUnfiled(filed, ["website/m2", "website/m3"]))
      .toEqual(["website/m3"]);
  });
});
