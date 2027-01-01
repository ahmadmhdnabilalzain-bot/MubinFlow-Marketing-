// Silence by the live path, with no order walking and no mark written by
// hand: a seat that runs and says nothing uses its turns, the product marks
// it silent, the timer comes back to it at its slot with one seat run, and
// its words then close the talk. Real tool host and store; a stand-in in
// place of a model.
import { describe, expect, it } from "vitest";
import {
  marketingTalkNeedsPerson, marketingTalkOpen, marketingTalkRuler,
  marketingTalkWakeAt,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  MARKETING_TALK_TASK_CHANNELS, marketingTalkTaskAsker,
  marketingWakeClient,
} from "../../../src/marketing/services/talks-ask";
import {
  marketingTalkDial,
} from "../../../src/marketing/services/talk-dial";
import {
  marketingExecuteStep,
} from "../../../src/marketing/services/orchestrator-run";
import {
  marketingAnswerAlarm,
} from "../../../src/marketing/services/figures-learning";
import {
  marketingTalkHeldSubject,
} from "../../../src/marketing/services/talks-held";
import {
  marketingTaskId,
} from "../../../src/marketing/services/orchestrator-todo";
import {
  CLIENT, DATE, ASKING, askingTask, m2aRig, PERIOD, scriptOf,
} from "./m2a-kit";

const SEAT = "creative-director", ASKER = "copywriter";
const USAGE = { inputTokens: 1, outputTokens: 1, cachedTokens: 0 };
const SIDES = ["answerer", "opener", "manager"] as const;
const CHANNELS = MARKETING_TALK_TASK_CHANNELS
  .filter((c) => !c.startsWith("meeting-"));

async function world(channel: MarketingTalk["channel"],
  side: typeof SIDES[number],
  boss: string = marketingTalkRuler(ASKER, SEAT)) {
  const mute: string = side === "answerer" ? SEAT
    : side === "opener" ? ASKER : boss;
  const seats = { quiet: true, deaf: false, said: [] as string[],
    yes: undefined as string | undefined };
  const r = await m2aRig({ script: (t) => {
    if (t.artifact !== "consult") return scriptOf(t);
    seats.said.push(t.agent);
    // the talk that tells Operations of a matter gone up
    if (t.key !== "talk-1") {
      const calls = seats.deaf || t.agent !== "operations-manager" ? []
        : [{ tool: "talk_close", input: { client: CLIENT, talk: t.key,
          settled: true,
          words: seats.yes ?? "I have it and will chase." } }];
      return { calls: calls as never, usage: USAGE, actualCost: 1 };
    }
    if (seats.quiet && t.agent === mute) {
      return { calls: [], usage: USAGE, actualCost: 1 };
    }
    const rules = t.agent !== ASKER && t.agent !== SEAT;
    const answers = rules || (t.agent === SEAT && !seats.said.slice(0, -1)
      .includes(ASKER) && side !== "manager");
    const call = answers ? { tool: "consult_answer", input: {
      client: CLIENT, consult: "talk-1", answer: channel !== "support"
        ? "The first offer."
        : "The first offer.\nArabic: العرض الأول.",
      ...(rules ? { stands: true } : {}) } }
      : { tool: "talk_close", input: { client: CLIENT, talk: "talk-1",
        settled: true, words: seats.yes ?? "I write the first offer." } };
    return { calls: [call] as never, usage: USAGE, actualCost: 1 };
  } });
  let now = Date.parse(`${DATE}T08:00:00.000Z`);
  const env = { options: {}, owner: "wake", ports: { ...r.ports,
    clock: { ...r.ports.clock, now: async () => ({ ok: true as const,
      instant: new Date(now).toISOString() }) } },
  deps: { run: r.host.capabilities.run, tools: r.tools, meter: r.meter } };
  const at = new Date(now).toISOString();
  r.host.test.clock.set(at);
  const taskOf = (by: string) => marketingTaskId(CLIENT, { kind: "start",
    artifact: "consult" as never, version: 1, period: PERIOD,
    by: by as never, key: "talk-1" });
  const open = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel, opener: ASKER, to: SEAT, 
    askerTask: side === "manager" ? ASKING : taskOf(ASKER),
    consultTask: taskOf(boss === mute ? boss : SEAT),
    question: "Which offer?" }, at);
  if (side === "manager") {
    await askingTask(r.ports.store, ASKING, ASKER);
  }
  await r.ports.store.create(CLIENT, "consult",
    side === "manager" ? { ...open, ruler: boss } : open);
  // the first asking, by the product's own asker
  const first = side === "manager" ? boss : SEAT;
  const call = await marketingTalkDial(r.ports.store, CLIENT, ["talk-1"],
    first as never, at);
  if (call === "wait") throw new Error("the first asking is due at once");
  await marketingTalkTaskAsker(env)(CLIENT, open, first, call);
  const list = async <
    K extends "consult" | "document" | "alarm" | "task">(k: K) => {
    const l = await r.ports.store.list(CLIENT, k);
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  /** The seat's own task carries the talk: run while it is queued. */
  const carried = async () => {
    // the first asking may have made the seat's task already
    const had = (await list("task")).find((t) => t.agent === mute
      && t.state === "queued");
    const id = had?.id ?? taskOf(mute);
    if (!had) {
      const made = await r.ports.store.create(CLIENT, "task", { id,
        client: CLIENT, agent: mute, artifact: "consult" as never,
        version: 1, key: "talk-1", todo: "Move the talk.", step: "start",
        builtFrom: [], period: PERIOD, state: "queued", createdAt: at });
      if (!made.ok) throw new Error(made.message);
    }
    const task = async () => (await list("task")).find((t) => t.id === id)!;
    // run at each time it is due: the first asking's, then 10 and 60
    for (const gap of [0, 10, 50]) {
      if ((await task()).state !== "queued") break;
      now += gap * 60_000;
      r.host.test.clock.set(new Date(now).toISOString());
      const t = await task();
      await marketingExecuteStep(env.ports as never, env.deps as never,
        { task: t, paid: false, step: { kind: "start",
          artifact: "consult" as never, version: t.version,
          period: t.period, by: mute as never, key: "talk-1" } },
        { skipped: false, ran: [], stopped: [], waiting: [],
          boundReached: false });
    }
    return task;
  };
  return { seats, mute, list, carried, store: r.ports.store,
    talk: async () => (await list("consult"))[0] as MarketingTalk,
    /** A timer pass `min` later; how many seats it ran. */
    pass: async (min: number) => {
      now += min * 60_000;
      r.host.test.clock.set(new Date(now).toISOString());
      const had = seats.said.length;
      const got = await marketingWakeClient(env, CLIENT);
      expect(got?.failed ?? []).toEqual([]);
      return seats.said.length - had;
    } };
}

/** Passes at each time the mute seat is next due, 10 and then 60 minutes
 * after its first asking, and none a minute sooner. */
async function untilHeld(w: Awaited<ReturnType<typeof world>>) {
  // a seat not yet asked is given its turn by the very next pass
  if (!(await w.talk()).calls?.some((c) => c.by === w.mute)) {
    expect(await w.pass(0)).toBe(1);
  }
  for (const gap of [10, 50]) {
    expect(marketingTalkNeedsPerson(await w.talk())).toBe(false);
    expect(await w.pass(gap - 1)).toBe(0);
    expect(await w.pass(1)).toBe(1);
  }
}

describe.each(CHANNELS)("%s, live", (channel) => {
  it.each(SIDES)("a silent %s is marked, woken and closes on the yes",
    async (side) => {
      const w = await world(channel, side);
      const before = (await w.list("document")).length;
      await untilHeld(w);
      expect(marketingTalkNeedsPerson(await w.talk())).toBe(true);
      w.seats.quiet = false;
      const at = w.seats.said.length;
      // the fourth call: 360 minutes after the first
      expect(await w.pass(299)).toBe(0);
      expect(await w.pass(1)).toBe(1);
      expect(w.seats.said[at]).toBe(w.mute);
      for (let n = 0; n < 4; n += 1) await w.pass(1);
      expect((await w.talk()).state).toBe("confirmed");
      expect((await w.list("document")).length).toBe(before);
      expect(await w.list("alarm")).toHaveLength(1);
    });
});

// Each held talk has one row, under the talk's own name, and releasing
// that row opens it.
describe.each(CHANNELS)("%s, its row", (channel) => {
  it.each(SIDES)("a silent %s: one row, and its release opens the talk",
    async (side) => {
      const w = await world(channel, side);
      await untilHeld(w);
      const held = await w.talk();
      expect(marketingTalkNeedsPerson(held)).toBe(true);
      const rows = await w.list("alarm");
      expect(rows.map((a) => a.subject))
        .toEqual([marketingTalkHeldSubject(held)]);
      expect(await marketingAnswerAlarm(w.store, CLIENT, "talk-held",
        rows[0]!.subject, `${DATE}T12:00:00.000Z`, "account-manager",
        { kind: "action", words: "Ask again." })).toEqual({ ok: true });
      expect(marketingTalkNeedsPerson(await w.talk())).toBe(false);
    });
});

it("two long talk names never share one row", () => {
  const long = `panel:${"x".repeat(80)}`;
  const name = (id: string) => marketingTalkHeldSubject(marketingTalkOpen({
    id, client: CLIENT, n: 1, channel: "support", opener: ASKER, to: SEAT,
    question: "Which?" }, `${DATE}T08:00:00.000Z`));
  expect(name(`${long}:editor`)).not.toBe(name(`${long}:gulf`));
  // no name is cut: it holds the whole of the talk's own id
  expect(name(`${long}:editor`)).toContain(`${long}:editor`);
});

describe.each(CHANNELS)("%s, gone up", (channel) => {
  it("keeps one row, and notes on it that Operations was told", async () => {
    // a manager with one above: the top has nowhere to go up to
    const w = await world(channel, "manager", "account-manager");
    await untilHeld(w);
    // the fourth silence hands it up: 360 minutes after the first
    expect(await w.pass(300)).toBe(1);
    expect((await w.list("alarm"))[0]!.toldUp).toBeUndefined();
    await w.pass(360);
    const rows = await w.list("alarm");
    expect(rows.map((a) => [a.owner, a.toldUp?.map((x) =>
      [x.to, x.handUp])])).toEqual([["account-manager",
      [["operations-manager", 1]]]]);
  });
});

// A silence on a talk a task carries never ends in a dead task: the talk
// waits on its own clock, the account manager is told once, and the task
// is not run again by its own count.
describe.each(CHANNELS)("%s, carried by a task", (channel) => {
  it.each(SIDES)("a silent %s: task waits, told once, and it ends",
    async (side) => {
      const w = await world(channel, side);
      const task = await w.carried();
      expect([(await task()).state, (await task()).blockedReason])
        .toEqual(["blocked", "consult"]);
      expect((await w.list("alarm")).map((a) => [a.owner, a.subject]))
        .toEqual([["account-manager", "talk talk-1"]]);
      expect(marketingTalkWakeAt(await w.talk())).toBeDefined();
      w.seats.quiet = false;
      // the runs were at 0, 10 and 60: the fourth is due at 360
      expect(await w.pass(299)).toBe(0);
      expect(await w.pass(1)).toBe(1);
      for (let n = 0; n < 4; n += 1) await w.pass(1);
      expect((await w.talk()).state).toBe("confirmed");
      expect((await task()).state).toBe("done");
      expect(await w.list("alarm")).toHaveLength(1);
    });
});

const OM = "operations-manager";

describe.each(CHANNELS)("%s, Operations told", (channel) => {
  async function gone(deaf: boolean) {
    const w = await world(channel, "manager", "account-manager");
    w.seats.deaf = deaf;
    await untilHeld(w);
    for (const min of [300, 360]) await w.pass(min);
    for (let n = 0; n < 4; n += 1) await w.pass(1);
    const told = async () => (await w.list("alarm"))
      .flatMap((a) => a.toldUp ?? []);
    return { w, told };
  }
  it("asks its seat once, and keeps its own words on the note",
    async () => {
      const { w, told } = await gone(false);
      expect(w.seats.said.filter((a) => a === OM)).toHaveLength(1);
      expect((await told()).map((x) => x.have)).toEqual([{
        confirmed: true, words: "I have it and will chase.",
        at: expect.any(String) }]);
      const [told1] = (await w.list("consult"))
        .filter((c) => c.id !== "talk-1");
      expect(told1!.question).toContain("Which offer?");
      expect(told1!.state).toBe("confirmed");
      expect(await w.list("alarm")).toHaveLength(1);
    });
  it("is asked again by the clock where silent, with no further row",
    async () => {
      const { w, told } = await gone(true);
      const before = w.seats.said.filter((a) => a === OM).length;
      expect((await told())[0]!.have).toBeUndefined();
      w.seats.deaf = false;
      for (const min of [15, 1, 70, 1, 370, 1]) await w.pass(min);
      expect(w.seats.said.filter((a) => a === OM).length)
        .toBeGreaterThan(before);
      expect((await told())[0]!.have?.confirmed).toBe(true);
      expect(await w.list("alarm")).toHaveLength(1);
    });
});

// One open matter a held talk: however long the seat stays silent, the
// operator's queue holds one task for it, brought up to date each time.
describe.each(CHANNELS)("%s, silent for days", (channel) => {
  it.each(SIDES)("a silent %s leaves one task, closed with the talk",
    async (side) => {
      const w = await world(channel, side);
      await w.carried();
      const mine = async () => (await w.list("task"))
        .filter((t) => t.agent === w.mute && t.key === "talk-1");
      const notes = [];
      for (let n = 0; n < 8; n += 1) {
        expect(await w.pass(360)).toBeLessThanOrEqual(1);
        const open = (await mine()).filter((t) => t.state !== "done");
        expect(open.map((t) => [t.state, t.blockedReason]))
          .toEqual([["blocked", "consult"]]);
        notes.push(`${open[0]!.blockedNote} ${open[0]!.blockedAt}`);
      }
      // the count and the last time move with each wake
      expect(new Set(notes).size).toBe(8);
      expect(notes.at(-1)).toMatch(/asked \d+ times/);
      w.seats.quiet = false;
      await w.pass(360);
      for (let n = 0; n < 4; n += 1) await w.pass(1);
      expect((await w.talk()).state).toBe("confirmed");
      expect((await mine()).filter((t) => t.state !== "done")).toEqual([]);
    });
});

// A yes that says nothing is silence, at the door every talk closes by.
const NOTHING = ["...", "-", "\u200b\u200b"];

describe.each(NOTHING)("a yes of %j", (words) => {
  it("closes no ordinary talk", async () => {
    const w = await world("consult", "opener");
    w.seats.yes = words;
    w.seats.quiet = false;
    for (const min of [1, 1, 15, 1, 70, 1]) await w.pass(min);
    expect((await w.talk()).state).not.toBe("confirmed");
    expect((await w.talk()).turns.map((x) => x.kind))
      .not.toContain("confirm");
  });
  it("confirms no hand-up to Operations", async () => {
    const w = await world("consult", "manager", "account-manager");
    w.seats.yes = words;
    await untilHeld(w);
    for (const min of [300, 360, 1, 15, 1]) await w.pass(min);
    const rows = await w.list("alarm");
    const told = rows.flatMap((a) => a.toldUp ?? []);
    expect(told.length).toBeGreaterThan(0);
    expect(told.map((x) => x.have)).toEqual(told.map(() => undefined));
    const other = (await w.list("consult")).filter((c) => c.id !== "talk-1");
    expect(other.map((c) => c.state)).not.toContain("confirmed");
  });
});
