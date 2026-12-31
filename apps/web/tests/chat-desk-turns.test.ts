// A hung turn is stopped and tried again, news restarts the running
// turn, and the talk reads in the order things happened (LEDGER 5bz).
import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { chatDesk, type DeskEngine } from "../src/server/chat-desk";
import { turnSaying } from "../../../tools/lib/turn-stop.mjs";

type Turn = { from: "client" | "agent"; text: string;
  ids?: string[] | undefined };
const soon = () => new Promise((r) => setTimeout(r, 5));

/** An agent whose first `hang` calls never come back until released. */
function world(hang: number) {
  let now = 1_000_000, left = hang;
  const turns: Turn[] = [];
  const calls: string[] = [];
  const team: string[] = [];
  const late: (() => boolean)[] = [];
  const answer = async (words: string, wanted: () => boolean) => {
    if (left > 0) {
      left -= 1;
      late.push(wanted);
      await new Promise(() => undefined);
    }
    turns.push({ from: "client", text: words, ids: turnSaying() },
      { from: "agent", text: `to: ${words}` });
    return { ok: true };
  };
  const engine: DeskEngine = {
    turns: async () => [...turns],
    reply: async (_c, _s, text, _step, _by, wanted) => {
      calls.push(text);
      return answer(text, wanted);
    },
    resume: async () => ({ ok: true }),
    start: async () => ({ ok: true }),
    upload: async () => ({ ok: true }),
  };
  const desk = chatDesk({ records: memoryRecords(), engine, id: "w1",
    now: () => now,
    judge: async (t) => ({ check: /there/i.test(t), more: !/there/i
      .test(t) }),
    team: async () => { team.push("told"); } });
  const say = (id: string, text: string) =>
    desk.post("c1", "website", { id, text });
  return { desk, say, turns, calls, team, late,
    view: () => desk.view("c1", "website"),
    pass: async (ms: number) => {
      now += ms;
      await desk.tick("c1", "website");
      await soon();
    } };
}

describe("a turn with no sign of life", () => {
  it("is stopped after three minutes and tried again", async () => {
    const w = world(1);
    await w.say("m1", "hello");
    void w.desk.run("c1", "website");
    await soon();
    await w.pass(179_000);
    expect(w.calls).toEqual(["hello"]);
    await w.pass(2_000);
    expect(w.late[0]!()).toBe(false);
    await w.pass(6_000);
    void w.desk.run("c1", "website");
    await soon();
    expect(w.calls).toEqual(["hello", "hello"]);
    expect(w.turns.map((t) => t.text)).toEqual(["hello", "to: hello"]);
  });

  it("says so and tells the team when the third retry fails", async () => {
    const w = world(4);
    await w.say("m1", "hello");
    for (let i = 0; i < 4; i += 1) {
      void w.desk.run("c1", "website");
      await soon();
      await w.pass(181_000);
      await w.pass(180_000);
    }
    const v = await w.view();
    expect(v.extras.map((e) => e.code)).toContain("failed");
    // nothing runs until the next try: no sign that something does
    expect([v.busy, v.step, v.quiet]).toEqual([true, null, true]);
    expect(w.team).toEqual(["told"]);
  });
});

describe("news while a turn runs", () => {
  it("stops it and answers all the words once", async () => {
    const w = world(1);
    await w.say("m1", "a bakery");
    const run = w.desk.run("c1", "website");
    await soon();
    await w.say("m2", "in Sharjah");
    await run;
    expect(w.late[0]!()).toBe(false);
    expect(w.calls).toEqual(["a bakery", "a bakery in Sharjah"]);
    expect(w.turns.filter((t) => t.from === "agent")).toHaveLength(1);
  });
});

describe("news past the restarts", () => {
  it("waits for the running turn, and the client is told so", async () => {
    const w = world(9);
    await w.say("m0", "a bakery");
    void w.desk.run("c1", "website");
    for (const n of [1, 2, 3, 4]) {
      await soon();
      await w.say(`m${n}`, `point ${n}`);
      void w.desk.run("c1", "website");
    }
    await soon();
    const v = await w.view();
    expect(v.extras.map((e) => e.code)).toContain("still-here");
    expect(v.extras.map((e) => e.text)).toContain("point 4");
  });
});

describe("the order of the talk", () => {
  it("drops the status lines and places the question", async () => {
    const w = world(1);
    await w.say("m1", "a bakery");
    void w.desk.run("c1", "website");
    await soon();
    await w.say("m2", "are you there?");
    await w.pass(181_000);
    await w.pass(6_000);
    await w.desk.run("c1", "website");
    expect((await w.view()).extras).toEqual([]);
    expect(await w.desk.asides("c1", "website"))
      .toEqual([{ base: 0, text: "are you there?" }]);
  });
});
