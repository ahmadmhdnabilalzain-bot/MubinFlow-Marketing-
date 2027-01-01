// The whole way round with no order walking, on every task channel and
// whichever side fell silent: it is asked again, its words are taken,
// the yes closes the talk and nothing is made. Real tool host and store;
// a stand-in in place of a model.
import { describe, expect, it } from "vitest";
import { marketingSeatsAbove } from "@payroll/contract";
import {
  marketingTalkAnswer, marketingTalkOpen, marketingTalkRuler,
  marketingTalkUnheard, marketingTalkNeedsPerson,
  marketingTalkWakeAt, type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  MARKETING_TALK_TASK_CHANNELS, marketingWakeClient,
} from "../../../src/marketing/services/talks-ask";
import {
  CLIENT, ASKING, askingTask, m2aRig, PERIOD, scriptOf,
} from "./m2a-kit";

// a day before the rig's clock, so the hold is long due
const AT = "2026-12-01T09:00:00.000Z";
const SEAT = "creative-director", ASKER = "copywriter";
const USAGE = { inputTokens: 1, outputTokens: 1, cachedTokens: 0 };
const SIDES = ["answerer", "opener", "manager"] as const;
type Side = typeof SIDES[number];
type Channel = typeof MARKETING_TALK_TASK_CHANNELS[number];

/** A decisions talk is one of a meeting, and its id says which. */
const MEETING = "0f0f0f0f-0000-4000-8000-000000000001";
const idOf = (channel: Channel) =>
  channel === "meeting-decisions" ? `${MEETING}-dec-1` : "talk-1";
const meeting = { id: MEETING, client: CLIENT, kind: "ideas" as const,
  chair: SEAT, attendees: [ASKER, "graphic-designer" as const],
  agenda: "Ideas", refs: [], rounds: 1 as const, period: PERIOD,
  calledIn: MEETING, calledAt: AT, state: "open" as const,
  contributions: [] };

function silent(channel: Channel, side: Side): MarketingTalk {
  let t = marketingTalkOpen({ id: idOf(channel), client: CLIENT, n: 1,
    channel, opener: ASKER, to: SEAT, askerTask: ASKING,
    consultTask: "c1", question: "Which offer?" }, AT);
  if (side === "manager") {
    t = { ...t, ruler: marketingTalkRuler(ASKER, SEAT) };
  }
  if (side === "opener") {
    const m = marketingTalkAnswer(t, SEAT, "The first offer.", AT);
    if (!m.ok) throw new Error(m.why);
    t = m.talk;
  }
  const who = side === "manager" ? t.ruler!
    : side === "opener" ? ASKER : SEAT;
  do {
    t = marketingTalkUnheard(t, who, AT);
  } while (!marketingTalkNeedsPerson(t));
  return t;
}

async function world(channel: Channel, side: Side,
  talk = silent(channel, side)) {
  const said: string[] = [];
  const r = await m2aRig({ script: (t) => {
    if (t.artifact !== "consult") return scriptOf(t);
    said.push(t.agent);
    // the talk that tells Operations of a matter gone up
    if (t.key !== idOf(channel)) {
      return { calls: [{ tool: "talk_close", input: { client: CLIENT,
        talk: t.key, settled: true, words: "I have it." } }] as never,
      usage: USAGE, actualCost: 1 };
    }
    const rules = t.agent !== ASKER && t.agent !== SEAT;
    const answers = rules || (t.agent === SEAT && said.length === 1
      && side === "answerer");
    const call = answers
      ? { tool: "consult_answer", input: { client: CLIENT,
        consult: idOf(channel), answer: channel !== "support"
            ? "The first offer."
            : "The first offer.\nArabic: العرض الأول.",
        ...(rules ? { stands: true } : {}) } }
      : { tool: "talk_close", input: { client: CLIENT, talk: idOf(channel),
        settled: true, words: "I write the first offer." } };
    return { calls: [call] as never, usage: USAGE, actualCost: 1 };
  } });
  if (channel === "meeting-decisions") {
    const made = await r.ports.store.create(CLIENT, "meeting", meeting);
    if (!made.ok) throw new Error(made.message);
  }
  await askingTask(r.ports.store, ASKING, ASKER);
  await r.ports.store.create(CLIENT, "consult", talk);
  const env = { ports: r.ports, options: {}, owner: "wake",
    deps: { run: r.host.capabilities.run, tools: r.tools,
      meter: r.meter } };
  const read = async () => {
    const l = await r.ports.store.list(CLIENT, "consult");
    const d = await r.ports.store.list(CLIENT, "document");
    if (!l.ok || !d.ok) throw new Error("not read");
    const mine = l.records.find((x) => x.record.id === idOf(channel))!;
    return { talk: mine.record, documents: d.records.length,
      told: l.records.map((x) => x.record)
        .filter((c) => c.id !== idOf(channel)) };
  };
  const tasks = async () => {
    const l = await r.ports.store.list(CLIENT, "task");
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  return { said, read, tasks, store: r.ports.store,
    pass: () => marketingWakeClient(env, CLIENT) };
}

describe.each(MARKETING_TALK_TASK_CHANNELS)("%s comes back", (channel) => {
  it.each(SIDES)("from a silent %s to the yes, making nothing",
    async (side) => {
      const w = await world(channel, side);
      const before = (await w.read()).documents;
      for (let n = 0; n < 4; n += 1) {
        const had = w.said.length;
        await w.pass();
        const asked = w.said.slice(had);
        expect(new Set(asked).size).toBe(asked.length);
      }
      const end = await w.read();
      expect(end.talk.state).toBe("confirmed");
      expect(end.documents).toBe(before);
      const runs = w.said.length;
      await w.pass();
      expect(w.said.length).toBe(runs);
    });
});

describe.each(MARKETING_TALK_TASK_CHANNELS)("%s, a silent manager",
  (channel) => {
  it("is passed to the manager above, who rules and it closes",
    async () => {
      // two seats whose manager has one above: it slept through three
      const boss = marketingSeatsAbove("creative-director")[0]!;
      const slept: MarketingTalk["turns"] = [1, 2, 3].map((n) => ({
        by: "creative-director",
        kind: "event" as const, reasked: true,
        text: "creative-director is asked again",
        at: `2026-12-01T1${n}:00:00.000Z` }));
      const t = silent(channel, "manager");
      let talk: MarketingTalk = { ...t, ruler: "creative-director",
        turns: t.turns.filter((x) => x.kind === "ask") };
      do {
        talk = marketingTalkUnheard(talk, "creative-director", AT);
      } while (!marketingTalkNeedsPerson(talk));
      talk = { ...talk, turns: [...talk.turns, ...slept] };
      const w = await world(channel, "manager", talk);
      await w.pass();
      // the manager above rules; Operations is told, once
      expect(w.said).toEqual([boss]);
      expect((await w.read()).talk.ruler).toBe(boss);
      // the next pass answers what was ruled: Operations and both sides
      await w.pass();
      // each once, in whichever order the store holds the talks
      expect([...w.said].sort()).toEqual([boss, "operations-manager",
        "copywriter", "creative-director"].sort());
      expect((await w.read()).talk.ruler).toBe(boss);
      for (let n = 0; n < 3; n += 1) await w.pass();
      const end = await w.read();
      expect(end.talk.state).toBe("confirmed");
      expect(end.told.map((c) => c.state)).toEqual(["confirmed"]);
    });
});

describe.each(["consult", "escalation"] as const)("%s, the ruler's case",
  (channel) => {
  const world2 = async (unread: boolean) => {
    const w = await world(channel, "manager");
    if (unread) {
      const list = w.store.list.bind(w.store);
      w.store.list = (async (c: string, of: string, ...more: never[]) =>
        of === "intake-chat" ? { ok: false, message: "down" }
          : (list as any)(c, of, ...more)) as never;
    }
    await w.pass().catch(() => undefined);
    return w;
  };
  it("is a task marked as a ruling, the whole case on it", async () => {
    const w = await world2(false);
    const tasks = await w.tasks();
    const mine = tasks.find((t) => t.ruling)!;
    for (const part of ["The signed brief",
      "client's own words", "The work", "Which offer?"]) {
      expect(mine.todo).toContain(part);
    }
  });
  it("is not asked while the client's words cannot be read", async () => {
    const w = await world2(true);
    expect((await w.tasks()).filter((t) => t.ruling)).toEqual([]);
    expect(w.said).toEqual([]);
  });
});
