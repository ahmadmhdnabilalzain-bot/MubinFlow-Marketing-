// The concept chat (LEDGER 4rq): a client who hesitates or asks for
// more is asked what is missing; the agent names the closest concept and
// the exact change; one `concept-adjust` is filed only after the
// client's yes. A wish for a third set is met with a question, never a
// flat refusal. The agent's words are scripted here; the live agent is
// run in lab/w-site-mubinflow/4rq-chat-run.txt.
import { describe, expect, it } from "vitest";
import {
  marketingConceptChat, marketingMemoryStore, marketingOpenJob,
  type MarketingConceptAgent, type MarketingConceptAgentTurn,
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

describe("the concept chat files only after the client's yes", () => {
  it("asks, says the change back, files one adjustment on the yes",
    async () => {
      const w = await world();
      const c = chat(w, scripted([{ say: "What do you feel is missing "
        + "when you look at them?" }, ASK, YES]));
      const a = await c.reply(C, w.job, "hmm, not sure about these", me,
        ctx);
      expect(a.ok && a.say).toContain("missing");
      expect(await filed(w)).toEqual([]);
      const b = await c.reply(C, w.job, "too cold for my customers", me,
        ctx);
      expect(b.ok && b.say).toContain(CHANGE);
      expect(await filed(w)).toEqual([]);
      const y = await c.reply(C, w.job, "yes, do that", me, ctx);
      expect(y.ok && y.adjustment).toBe(1);
      const [r] = await filed(w);
      expect(r).toMatchObject({ kind: "concept-adjust",
        concept: "council-3", change: CHANGE, said: "yes, do that", n: 1 });
      const none = await w.store.list(C, "job-adjustment");
      expect(none.ok && none.records.length).toBe(0);
    });

  it("a client who says nothing yes is never filed", async () => {
    const w = await world();
    const c = chat(w, scripted([ASK, { say: "Which part would you like "
      + "different?" }]));
    await c.reply(C, w.job, "make it warmer", me, ctx);
    await c.reply(C, w.job, "actually, let me think", me, ctx);
    expect(await filed(w)).toEqual([]);
  });

  it("a withdrawn request is dropped and a later yes files nothing",
    async () => {
      const w = await world();
      const c = chat(w, scripted([ASK, { say: "No problem. What would "
        + "you rather change?", withdrawn: true }, YES]));
      await c.reply(C, w.job, "warmer", me, ctx);
      await c.reply(C, w.job, "no, forget it", me, ctx);
      const y = await c.reply(C, w.job, "yes", me, ctx);
      expect(y.ok).toBe(false);
      expect(await filed(w)).toEqual([]);
    });
});

describe("a wish for more is met with a question, not a refusal", () => {
  it("a flat refusal is sent back; the question stands", async () => {
    const w = await world();
    const agent = scripted([
      { say: "Sorry, there is no third set of concepts." },
      { say: "I would love to get this exactly right. What are the five "
        + "missing, and which one is nearest to what you picture?" }]);
    const a = await chat(w, agent).reply(C, w.job, "show me a third set",
      me, ctx);
    expect(a.ok && a.say).toMatch(/\?/);
    expect(a.ok && a.say).not.toMatch(/no third set/i);
    expect(agent.seen).toBe(2);
    expect((agent.inputs[1] as { notice: string }).notice).toContain(
      "never answer a wish for more with a refusal");
    expect(JSON.stringify(agent.inputs[0])).toContain('"setsMade":2');
    expect(await filed(w)).toEqual([]);
  });

  it("an agent that only ever refuses is held, nothing is said",
    async () => {
      const w = await world();
      const agent = scripted(Array.from({ length: 3 }, () => ({
        say: "There is no third set." })));
      const a = await chat(w, agent).reply(C, w.job, "a third set please",
        me, ctx);
      expect(a.ok).toBe(false);
      const s = await chat(w, agent).state(C, w.job);
      expect(s.ok && s.record.notice).toContain("asks the client a "
        + "question");
      expect(s.ok && s.record.turns.filter((t) => t.from === "agent"))
        .toEqual([]);
    });
});

describe("the code's gates on a request", () => {
  const bad = async (t: MarketingConceptAgentTurn, why: RegExp) => {
    const w = await world();
    const agent = scripted([t, t, t]);
    const a = await chat(w, agent).reply(C, w.job, "warmer please", me,
      ctx);
    expect(a.ok).toBe(false);
    const s = await chat(w, agent).state(C, w.job);
    expect(s.ok && s.record.notice).toMatch(why);
    expect(await filed(w)).toEqual([]);
  };
  it("names a concept the client has not seen", () => bad({ ...ASK,
    request: { concept: "council-9", change: CHANGE } }, /one of the ids/));
  it("must say the change back word for word", () => bad({ ...ASK,
    say: "Shall I warm it up?" }, /word for word/));
  it("takes no request and a yes in one turn", () => bad({ ...ASK,
    confirmed: true }, /one filing for each yes/));
  it("takes a yes with nothing said back", () => bad(YES,
    /nothing was said back/));
});
