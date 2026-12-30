// The scene chat (LEDGER 4rl): the client's words move only the levers
// the editor schema carries (colour, speed, density); a request outside
// them is said so; a confirmed scene change counts a round after
// delivery; a fact fix uses none. The schema is the site editor's real
// one, read only; the agent is a scripted stand-in (LEDGER 4sm).
import { describe, expect, it } from "vitest";
import {
  marketingAdjustmentAsked, marketingMemoryStore, marketingOpenJob,
  MARKETING_ADJUSTMENT_ROUNDS, MARKETING_BUILD_MAKER,
  MARKETING_BUILD_REVIEWER, marketingAdjustmentMade,
  marketingAdjustmentReviewed, type MarketingJobEnv, type MarketingStore,
} from "../../src/marketing";
import {
  marketingSceneChat, marketingSceneLevers, marketingSceneStateMemory,
  marketingSceneStateStore,
  type SceneAgent, type SceneAgentTurn,
} from "../../src/marketing/services/scene-chat";
import { marketingEditorSchema } from "../../../site-editor/src/schema";
import { MARKETING_ROUNDS_TEXT } from "@payroll/contract";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { createCited } from "./services/inputs-kit";

const OP = "operator-own", C = "rimal-cafe";
const op = { kind: "agent", id: "operations-manager" } as const;
const maker = { kind: "agent", id: MARKETING_BUILD_MAKER } as const;
const checker = { kind: "agent", id: MARKETING_BUILD_REVIEWER } as const;
const me = { kind: "client", id: "owner" } as const;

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
  const job = j.ok ? j.job.number : "";
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  await createCited(store, C, { client: C, jobNumber: job,
    envelope: { ...base, client: C, version: 40, status: "signed-off",
      signOff: { by: "operations-manager", date: "2027-07-01" } },
    body: f["body"] } as never);
  const clock = { now: async () => ({ ok: true as const,
    instant: now() }) } as never;
  return { env, store, job, clock };
}
type W = Awaited<ReturnType<typeof world>>;

const scripted = (turns: SceneAgentTurn[]):
SceneAgent & { seen: number; inputs: unknown[] } => {
  const a = Object.assign(async (i: unknown) => {
    a.inputs.push(i);
    const t = turns[a.seen++];
    if (!t) throw new Error("the script ran out");
    return t;
  }, { seen: 0, inputs: [] as unknown[] });
  return a as never;
};
/** `beams` carries a speed control; `mesh` does not. */
const chat = (w: W, turns: SceneAgentTurn[], preset = "beams") => {
  const agent = scripted(turns);
  const c = marketingSceneChat({ ports: { store: w.store,
    clock: w.clock }, agent, schema: marketingEditorSchema(preset as never),
  state: marketingSceneStateMemory() });
  return Object.assign(c, { agent });
};
const SAY = "I will set the first colour to #ff5500 and the speed to "
  + "0.9. Shall I go ahead?";
const ASK: SceneAgentTurn = { say: SAY, kind: "scene",
  changes: { colour0: "#FF5500", scrollRate: 0.9 } };
const YES: SceneAgentTurn = { say: "Done, I have passed it on.",
  confirmed: true };
const rounds = async (w: W) => {
  const r = await w.store.list(C, "job-adjustment");
  return r.ok ? r.records.length : -1;
};

describe("the levers are the schema's colour, speed and density", () => {
  it("lists only the colour slots, the speed and the density", () => {
    const l = marketingSceneLevers(marketingEditorSchema("beams"));
    expect(l.map((x) => x.control.key)).toEqual(["colour0", "colour1",
      "colour2", "colour3", "colour4", "scrollRate", "maxDpr"]);
    expect(new Set(l.map((x) => x.lever)))
      .toEqual(new Set(["colour", "speed", "density"]));
  });
  it("a still scene has no speed lever", () => {
    const k = marketingSceneLevers(marketingEditorSchema("mesh"))
      .map((x) => x.control.key);
    expect(k).not.toContain("scrollRate");
    expect(k).toContain("maxDpr");
  });
});

describe("a scene change is said back, confirmed, then a round", () => {
  it("moves only what was said back, and counts one round", async () => {
    const w = await world();
    const c = chat(w, [ASK, YES]);
    const a = await c.reply(C, w.job, "make it orange and calmer", me);
    expect(a.ok ? "" : a.message).toBe("");
    expect(a.ok && a.say).toContain(SAY);
    expect(a.ok && a.say).toContain(MARKETING_ROUNDS_TEXT.included.en);
    expect(await rounds(w)).toBe(0);
    const b = await c.reply(C, w.job, "yes", me);
    expect(b.ok ? "" : b.message).toBe("");
    expect(b.ok && b.round).toBe(1);
    expect(b.ok && b.settings).toMatchObject({ colour0: "#ff5500",
      scrollRate: 0.9 });
    const r = await w.store.get(C, "job-adjustment", `${w.job}/001`);
    expect(r.ok && r.record.request)
      .toBe("Scene: colour0 to #ff5500, scrollRate to 0.9");
  });
  it("values are clamped to the control, and said back as set",
    async () => {
      const w = await world();
      const c = chat(w, [{ say: "Speed 9", kind: "scene",
        changes: { scrollRate: 9 } }, { say: "Speed 2 it is. Shall I?",
        kind: "scene", changes: { scrollRate: 9 } }]);
      const a = await c.reply(C, w.job, "much faster", me);
      expect(a.ok && a.say).toContain("Speed 2 it is");
      expect(c.agent.seen).toBe(2);
      expect(JSON.stringify(c.agent.inputs[1])).toContain("say the new "
        + "values back");
    });
  it("a bad value is sent back to the agent and never recorded",
    async () => {
      const w = await world();
      const bad: SceneAgentTurn = { say: "red", kind: "scene",
        changes: { colour0: "red" } };
      const c = chat(w, [bad, bad, bad]);
      const a = await c.reply(C, w.job, "make it red", me);
      expect(!a.ok && a.code).toBe("agent-refused");
      expect((await c.state(C, w.job))?.pending).toBeUndefined();
    });
  it("a confirmation with nothing said back is refused", async () => {
    const w = await world();
    const c = chat(w, [YES, YES, YES]);
    const a = await c.reply(C, w.job, "yes", me);
    expect(!a.ok && a.code).toBe("agent-refused");
    expect(await rounds(w)).toBe(0);
  });
  it("a confirmation cannot carry a second request", async () => {
    const w = await world();
    const c = chat(w, [ASK, { ...YES, changes: { maxDpr: 2 } }, YES]);
    await c.reply(C, w.job, "orange", me);
    const b = await c.reply(C, w.job, "yes, and sharper", me);
    expect(b.ok && b.round).toBe(1);
    expect(JSON.stringify(c.agent.inputs[2])).toContain("one request "
      + "for each confirmed message");
  });
  it("withdrawn: nothing is recorded", async () => {
    const w = await world();
    const c = chat(w, [ASK, { say: "Dropped.", withdrawn: true }]);
    await c.reply(C, w.job, "orange", me);
    await c.reply(C, w.job, "never mind", me);
    expect((await c.state(C, w.job))?.pending).toBeUndefined();
    expect(await rounds(w)).toBe(0);
  });
});

describe("a request outside the levers is said so", () => {
  it("a key that is no lever gets the code's own line, no round",
    async () => {
      const w = await world();
      const c = chat(w, [{ say: "Sure, I will rewrite the title.",
        kind: "scene", changes: { title: "Hello" } }]);
      const a = await c.reply(C, w.job, "change the headline", me);
      expect(a.ok && a.outside).toBe(true);
      expect(a.ok && a.say).toContain("colour, speed and density");
      expect(a.ok && a.say).not.toContain("rewrite the title");
      expect((await c.state(C, w.job))?.pending).toBeUndefined();
      expect(await rounds(w)).toBe(0);
    });
  it("an agent that says outside gets the same line", async () => {
    const w = await world();
    const c = chat(w, [{ say: "I will add a video.", kind: "outside" }]);
    const a = await c.reply(C, w.job, "add a video", me);
    expect(a.ok && a.outside).toBe(true);
    expect(a.ok && a.say).toContain("colour, speed and density");
    expect(a.ok && a.say).toContain("لون المشهد");
  });
  it("speed on a still scene is said to be missing", async () => {
    const w = await world();
    const c = chat(w, [{ say: "Faster.", kind: "scene",
      changes: { scrollRate: 1.5 } }], "mesh");
    const a = await c.reply(C, w.job, "make it faster", me);
    expect(a.ok && a.outside).toBe(true);
    expect(a.ok && a.say).toContain("no speed setting");
    expect(await rounds(w)).toBe(0);
  });
  it("the preview-only controls are not levers", async () => {
    const w = await world();
    const c = chat(w, [{ say: "Paused.", kind: "scene",
      changes: { paused: true } }]);
    const a = await c.reply(C, w.job, "pause it", me);
    expect(a.ok && a.outside).toBe(true);
  });
});

describe("4rl: facts use no round; scene changes do", () => {
  it("a fact fix is passed on and no round is used", async () => {
    const w = await world();
    const c = chat(w, [{ say: "The phone number is now 04 555 0100.",
      kind: "fact", fact: "phone number 04 555 0100" }]);
    const a = await c.reply(C, w.job, "our phone is now 04 555 0100", me);
    expect(a.ok && a.fact).toBe("phone number 04 555 0100");
    expect(await rounds(w)).toBe(0);
  });
  it("a fact fix after two rounds is still taken", async () => {
    const w = await world();
    for (let n = 1; n <= MARKETING_ADJUSTMENT_ROUNDS; n++) {
      await marketingAdjustmentAsked(w.env, C, w.job, me, `r${n}`);
      const k = { client: C, job: w.job, round: n };
      await marketingAdjustmentMade(w.env, k, maker, "done");
      await marketingAdjustmentReviewed(w.env, k, checker, "approved",
        "done");
    }
    const c = chat(w, [{ say: "Hours set to 9 to 5.", kind: "fact",
      fact: "hours 9 to 5" }]);
    const a = await c.reply(C, w.job, "our hours are 9 to 5 now", me);
    expect(a.ok && a.fact).toBe("hours 9 to 5");
    expect(await rounds(w)).toBe(MARKETING_ADJUSTMENT_ROUNDS);
  });
  it("the third scene change is told the rounds are used", async () => {
    const w = await world();
    for (let n = 1; n <= MARKETING_ADJUSTMENT_ROUNDS; n++) {
      await marketingAdjustmentAsked(w.env, C, w.job, me, `r${n}`);
      const k = { client: C, job: w.job, round: n };
      await marketingAdjustmentMade(w.env, k, maker, "done");
      await marketingAdjustmentReviewed(w.env, k, checker, "approved",
        "done");
    }
    const c = chat(w, [ASK]);
    const a = await c.reply(C, w.job, "orange please", me);
    expect(a.ok && a.say).toContain(MARKETING_ROUNDS_TEXT.used.en);
    expect((await c.state(C, w.job))?.pending).toBeUndefined();
    expect(await rounds(w)).toBe(MARKETING_ADJUSTMENT_ROUNDS);
  });
  it("an open round holds the confirmation: nothing is recorded twice",
    async () => {
      const w = await world();
      const c = chat(w, [ASK, YES, ASK]);
      await c.reply(C, w.job, "orange", me);
      await c.reply(C, w.job, "yes", me);
      const again = await c.reply(C, w.job, "and slower", me);
      expect(!again.ok && again.code).toBe("round-open");
      expect(await rounds(w)).toBe(1);
    });
});

describe("the chat's state is kept in the job's store (host route)", () => {
  it("a request said back in one visit is confirmed in the next, by a "
    + "new chat that holds nothing in memory", async () => {
    const w = await world();
    const mk = (turns: SceneAgentTurn[]) => marketingSceneChat({
      ports: { store: w.store, clock: w.clock }, agent: scripted(turns),
      schema: marketingEditorSchema("beams" as never),
      state: marketingSceneStateStore(w.store) });
    const first = await mk([ASK]).reply(C, w.job, "greener, faster", me);
    expect(first.ok).toBe(true);
    expect(await rounds(w)).toBe(0);
    const kept = await w.store.get(C, "scene-chat", w.job);
    expect(kept.ok && kept.record.pending?.changes)
      .toEqual({ colour0: "#ff5500", scrollRate: 0.9 });
    const next = await mk([YES]).reply(C, w.job, "yes", me);
    expect(next.ok && next.round).toBe(1);
    expect(await rounds(w)).toBe(1);
    const done = await w.store.get(C, "scene-chat", w.job);
    expect(done.ok && done.record.pending).toBeUndefined();
    expect(done.ok && done.record.turns).toHaveLength(4);
  });

  // LEDGER 5dp: a chat takes words of any length; the box holds none back
  it("keeps words past the old 100,000 guard whole, in parts", async () => {
    const w = await world();
    const words = `${"word ".repeat(30_000)}END`;
    const r = await marketingSceneChat({
      ports: { store: w.store, clock: w.clock }, agent: scripted([ASK]),
      schema: marketingEditorSchema("beams" as never),
      state: marketingSceneStateStore(w.store) }).reply(C, w.job, words, me);
    expect(r.ok).toBe(true);
    const kept = await w.store.get(C, "scene-chat", w.job);
    const mine = !kept.ok ? "" : kept.record.turns
      .filter((t) => t.from === "client")
      .map((t) => t.text.replace(/^\[[^\]]*\] /, "")).join(" ");
    expect(mine.replace(/\s+/g, "")).toBe(words.replace(/\s+/g, ""));
  });
});
