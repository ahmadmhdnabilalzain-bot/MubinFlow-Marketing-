// A silent seat in the change, scene and concept chats: the words stay,
// one row at the third silence, closed by the answer; a call our own
// door refuses is one row at once. Stand-ins only.
import { describe, expect, it } from "vitest";
import {
  marketingAdjustChat, marketingConceptChat, type MarketingStore,
} from "../../src/marketing";
import {
  marketingSceneChat, marketingSceneStateStore,
} from "../../src/marketing/services/scene-chat";
import { marketingEditorSchema } from "../../../site-editor/src/schema";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { fileCited } from "./services/inputs-kit";
import { C, client, V, world } from "./zip-kit";
import { UsageRefusal } from "../../../../tools/lib/usage.mjs";

const silent = () => Object.assign(new Error("no answer"),
  { noAnswer: true });
const OK = { say: "What should change?" };

async function setup() {
  const w = await world();
  const b = loadFixture("website-build");
  await fileCited(w.store, C, { ...b, jobNumber: w.job } as never);
  await w.store.create(C, "document", { client: C, jobNumber: w.job,
    envelope: { ...b["envelope"] as object, client: C, version: V },
    body: b["body"] } as never);
  const ports = { store: w.store, clock: {
    now: async () => ({ ok: true as const, instant: w.now() }) } } as never;
  const down = { on: true };
  const agent = async () => {
    if (down.on) throw silent();
    return OK;
  };
  return { w, ports, down, agent };
}
const rows = async (store: MarketingStore, subject: string) => {
  const l = await store.list(C, "alarm", (a) => a.subject === subject);
  return l.ok ? l.records.map((x) => x.record) : [];
};

type Say = (words: string) => Promise<{ ok: boolean; code?: string }>;
async function walk(store: MarketingStore, subject: string,
  down: { on: boolean }, say: Say, words: () => Promise<string[]>) {
  for (const t of ["Remove the phone.", "Hello?"]) {
    expect(await say(t)).toMatchObject({ ok: false, code: "agent-silent" });
  }
  expect(await rows(store, subject)).toEqual([]);
  await say("Anyone there?");
  expect(await rows(store, subject)).toHaveLength(1);
  down.on = false;
  expect((await say("Thank you.")).ok).toBe(true);
  expect((await rows(store, subject))[0]!.closedAt).toBeDefined();
  expect(await words()).toEqual(expect.arrayContaining(
    ["Remove the phone.", "Hello?", "Anyone there?", "Thank you."]));
}

describe("a silent seat in an order's chat", () => {
  it("change chat", async () => {
    const { w, ports, down, agent } = await setup();
    const chat = marketingAdjustChat({ ports, agent });
    await walk(w.store, `chat adjust/${w.job} silent`, down,
      (t) => chat.reply(C, w.job, t, client as never),
      async () => {
        const g = await chat.state(C, w.job);
        return g.ok ? g.record.turns.map((x) => x.text) : [];
      });
  });

  it("concept chat", async () => {
    const { w, ports, down, agent } = await setup();
    const chat = marketingConceptChat({ ports, agent });
    await walk(w.store, `chat concept/${w.job} silent`, down,
      (t) => chat.reply(C, w.job, t, client as never,
        { concepts: [], setsMade: 1 }),
      async () => {
        const g = await chat.state(C, w.job);
        return g.ok ? g.record.turns.map((x) => x.text) : [];
      });
  });

  it("scene chat", async () => {
    const { w, ports, down } = await setup();
    const state = marketingSceneStateStore(w.store);
    const chat = marketingSceneChat({ ports, state,
      schema: marketingEditorSchema("beams" as never),
      agent: async () => {
        if (down.on) throw silent();
        return { say: "Noted.", kind: "outside" as const };
      } });
    await walk(w.store, `chat scene/${w.job} silent`, down,
      (t) => chat.reply(C, w.job, t, client as never),
      async () => (await state.get(C, w.job))?.turns.map((x) => x.text)
        ?? []);
  });
});

describe("our own door refuses in an order's chat", () => {
  it("one row at once, and the words stay", async () => {
    const { w, ports } = await setup();
    const chat = marketingAdjustChat({ ports, agent: async () => {
      throw new UsageRefusal("over the cap");
    } });
    for (const t of ["Remove the phone.", "Hello?"]) {
      expect(await chat.reply(C, w.job, t, client as never))
        .toMatchObject({ ok: false, code: "agent-account" });
    }
    const found = await rows(w.store, `chat adjust/${w.job} silent`);
    expect(found).toHaveLength(1);
    const g = await chat.state(C, w.job);
    expect(g.ok && g.record.turns.map((x) => x.text))
      .toEqual(["Remove the phone.", "Hello?"]);
  });
});
