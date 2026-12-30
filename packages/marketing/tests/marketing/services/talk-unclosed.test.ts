// A run that ends without the move it owes is asked again: three turns,
// then the manager is called in and the team is told once by name; the
// count never ends, holds or closes the talk by itself. And an
// escalation task that asked a colleague is run again by the walk.
import { appendFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingTalkHold } from "../../../src/marketing";
import { askAsClient, CLIENT, m2aRig } from "./m2a-kit";

type Move = { tool: string; input: object };
const run = (tool: string, input: object): Move =>
  ({ tool, input: { client: CLIENT, ...input } });
const script = (calls: Move[]) => ({ calls }) as never;
const PERIOD = "2026-12-01-31d";
const SEAT = "social-media-manager";

/** A work task asks a colleague; `onTurn` says what the opener does the
 * n-th time it is run with the answer in hand. */
async function rig(onTurn: (n: number, talk: string) => Move[]) {
  let opener = "", talkId = "", turns = 0;
  const r = await m2aRig({ script: (t) => {
    if (t.artifact === "consult" && t.agent !== SEAT) {
      return script(t.todo.startsWith("A colleague")
        ? [run("consult_answer", { consult: t.key, answer: "Warm." })] : []);
    }
    if (opener && t.agent === SEAT
      && (t.id === opener || t.artifact === "consult")) {
      turns += 1;
      talkId = t.artifact === "consult" ? t.key!
        : /Talk "([^"]+)"/.exec(t.todo)![1]!;
      return script(onTurn(turns, talkId));
    }
    // the first script asked for is never run: take a work task
    if (opener || t.artifact !== "assessment-social") return script([]);
    opener = t.id;
    return script([run("consult",
      { to: "copywriter", question: "Warm?" })]);
  } });
  await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
  const walk = () => r.make().runClient({ client: CLIENT, period: PERIOD });
  const talk = async () => {
    const got = await r.ports.store.get(CLIENT, "consult", talkId);
    if (!got.ok) throw new Error(got.message);
    return got.record;
  };
  const task = async () => {
    const t = await r.ports.store.get(CLIENT, "task",
      (await talk()).askerTask);
    if (!t.ok) throw new Error(t.message);
    return t;
  };
  const told = async () => {
    const l = await r.ports.store.list(CLIENT, "alarm",
      (a) => a.subject === `talk ${talkId}`);
    return l.ok ? l.records.map((a) => a.record) : [];
  };
  return { r, walk, talk, task, told, turns: () => turns };
}

/** What the run left on file, written out when asked. */
function filed(line: string) {
  if (process.env.TALK_PROOF) {
    appendFileSync(process.env.TALK_PROOF, `${line}\n`);
  }
}

const settle = (talk: string) =>
  run("talk_close", { talk, settled: true, words: "Warm it is." });

describe("an opener whose run ends without closing its talk", () => {
  it("is given three turns, then the manager is called into the talk",
    async () => {
      const x = await rig(() => []);
      await x.walk();
      await x.walk();
      // the resumed work run is the first of the three
      expect(x.turns()).toBe(3);
      const t = await x.talk();
      expect(t.ruler).toBeDefined();
      expect(t.state).not.toBe("confirmed");
      const mine = (await x.task()).record;
      expect(mine.blockedReason).not.toBe("no-progress");
      const his = await x.r.ports.store.list(CLIENT, "task", (k) =>
        k.agent === t.ruler && k.id === t.consultTask);
      expect(his.ok && his.records.length).toBe(1);
      const told = await x.told();
<<<<<<< HEAD
      filed(`never closes: ${x.turns()} runs; talk ${t.state}; task `
        + `${(await x.task()).record.state}; told ${told.length} `
        + `[${told[0]?.owner}]`);
||||||| merged common ancestors
      filed(`never closes: ${x.turns()} runs; talk ${t.state}; task `
        + `${(await x.task()).record.state}; told ${told.length} `
        + `[${told[0]?.refersTo.slice(1).join(" ")}]`);
=======
      filed(`never closes: ${x.turns()} runs; talk ${t.state}; ruler `
        + `${t.ruler}; task ${mine.state}; told ${told.length}`);
>>>>>>> origin/claude/w-fourth-join
      expect(told.length).toBe(1);
<<<<<<< HEAD
      expect([told[0]!.owner, told[0]!.figures]).toEqual(["account-manager",
        expect.stringContaining(`${t.asker} with ${t.to}`)]);
      expect(await marketingTalkHold(x.r.ports.store, CLIENT))
        .toContain(t.id);
||||||| merged common ancestors
      expect(told[0]!.refersTo).toContain(`${t.asker}-with-${t.to}`);
      expect(await marketingTalkHold(x.r.ports.store, CLIENT))
        .toContain(t.id);
=======
      expect(told[0]!.refersTo).toContain(`${t.asker}-with-${t.to}`);
>>>>>>> origin/claude/w-fourth-join
    });
  it("ends when it closes on the second turn", async () => {
    const x = await rig((n, talk) => (n === 2 ? [settle(talk)] : []));
    await x.walk();
    await x.walk();
    expect(x.turns()).toBe(2);
    expect((await x.talk()).state).toBe("confirmed");
    expect((await x.told()).length).toBe(0);
    filed(`closes on turn 2: ${x.turns()} runs; talk `
      + `${(await x.talk()).state}; told 0`);
  });
  it("counts its turns across a crash, no more than three", async () => {
    const x = await rig((n) => {
      if (n === 3) throw new Error("the process died");
      return [];
    });
    await x.walk();
    await x.walk();
    // the one that died was a turn: three in all
    expect(x.turns()).toBe(3);
    // what a process that died with the run in hand leaves behind
    const now = await x.task();
    const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest }
      = now.record;
    await x.r.ports.store.replace(CLIENT, "task",
      { ...rest, state: "running" }, now.version);
    await x.walk();
    expect(x.turns()).toBe(3);
    expect((await x.talk()).ruler).toBeDefined();
    expect((await x.talk()).state).not.toBe("confirmed");
    expect((await x.told()).length).toBe(1);
    filed(`crash between: ${x.turns()} turns, one of them died; told 1`);
  });
});

describe("a talk-task opener that ends without closing", () => {
  it("stops after the same three turns", async () => {
    let started = false, asked = false, turns = 0;
    const r = await m2aRig({ script: (t) => {
      if (t.artifact === "consult" && t.agent === "project-manager") {
        return script([run("consult_answer",
          { consult: t.key, answer: "Friday." })]);
      }
      if (t.artifact === "consult" && t.agent === "copywriter") {
        if (!asked) {
          asked = true;
          return script([run("consult",
            { to: "project-manager", question: "When?" })]);
        }
        turns += 1; // asked and answered: it closes nothing
        return script([run("consult_answer",
          { consult: t.key, answer: "Friday." })]);
      }
      if (started || t.artifact !== "assessment-social") return script([]);
      started = true;
      return script([run("consult",
        { to: "copywriter", question: "Warm?" })]);
    } });
    await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
    await r.make().runClient({ client: CLIENT, period: PERIOD });
    await r.make().runClient({ client: CLIENT, period: PERIOD });
    const l = await r.ports.store.list(CLIENT, "consult",
      (c) => c.asker === "copywriter" && c.to === "project-manager");
    const id = l.ok ? l.records[0]!.record.id : "";
    const n = await r.ports.store.list(CLIENT, "alarm",
      (a) => a.subject === `talk ${id}`);
    const told = n.ok ? n.records : [];
    filed(`talk-task opener: ${turns} turns; told ${told.length}`);
    expect(turns).toBe(3);
    expect(told.length).toBe(1);
  });
});

describe("an escalation task that asked a colleague", () => {
  it("is run by the walk, and again when the answer comes", async () => {
    let raised = false, escalated = 0;
    const r = await m2aRig({ script: (t) => {
      if (t.artifact === "consult") {
        return script(t.todo.startsWith("A colleague")
          ? [run("consult_answer", { consult: t.key, answer: "Yes." })] : []);
      }
      if (t.artifact === "escalation" && t.agent === "creative-director") {
        escalated += 1;
        if (escalated === 1) {
          return script([run("consult",
            { to: "project-manager", question: "Is there a date?" })]);
        }
        return script([run("talk_close", { talk: /Talk "([^"]+)"/
          .exec(t.todo)?.[1], settled: true, words: "Noted." }),
        run("consult_answer", { consult: t.id, answer: "Take the first." })]);
      }
      if (raised || t.artifact !== "assessment-social") return script([]);
      raised = true;
      return script([run("escalate", { to: "creative-director",
        reason: "conflict", summary: "Two directions disagree.",
        urgent: false })]);
    } });
    await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
    await r.make().runClient({ client: CLIENT, period: PERIOD });
    expect(escalated).toBe(2);
    const l = await r.ports.store.list(CLIENT, "consult",
      (c) => c.channel === "escalation" && c.to === "creative-director");
    filed(`escalation task: run ${escalated} times by the walk; its talk `
      + `answered "${l.ok ? l.records[0]?.record.answer : ""}"`);
    expect(l.ok && l.records.map((x) => x.record.answer))
      .toEqual(["Take the first."]);
  });
});

describe("a talk every seat above is silent on (lead's ruling)", () => {
  const MIN = 60_000, HOUR = 60 * MIN;
  async function silent() {
    let answers = false;
    const x = await rig((_n, talk) => (answers ? [settle(talk)] : []));
    let now = Date.parse("2026-12-06T09:00:00.000Z");
    x.r.ports.clock.now = async () =>
      ({ ok: true, instant: new Date(now).toISOString() }) as never;
    await x.walk();
    await x.walk();
    const t = await x.talk();
    const turnsOf = async (agent: string) => {
      const l = await x.r.ports.store.list(CLIENT, "agent-run", (r) =>
        r.agent === agent && !!r.errorData?.includes(t.id));
      return l.ok ? l.records.length : 0;
    };
    return { x, t, turnsOf, speak: () => { answers = true; },
      after: async (ms: number) => {
        now += ms;
        await x.r.make().takeUp({ client: CLIENT, period: PERIOD });
      } };
  }

  it("goes up seat by seat to the managing director, then alarms the "
    + "operations manager", async () => {
    const { x, t, turnsOf } = await silent();
    expect(t.ruler).toBe("managing-director");
    expect(t.state).not.toBe("confirmed");
    expect(await turnsOf("managing-director")).toBe(3);
    const l = await x.r.ports.store.list(CLIENT, "consult", (c) =>
      c.channel === "escalation" && c.to === "operations-manager"
      && c.question.includes(t.id));
    expect(l.ok && l.records.length).toBe(1);
    const his = await x.r.ports.store.get(CLIENT, "task", t.consultTask);
    expect(his.ok && his.record.blockedNote).toContain("comes back at "
      + "2026-12-06T09:10:00.000Z");
    filed(`silent chain: ruler ${t.ruler}; alarm raised; ${
      his.ok ? his.record.blockedNote : ""}`);
  });

  it("comes back after 10 minutes, 1 hour, then every 6 hours, one "
    + "turn each", async () => {
    const { turnsOf, after } = await silent();
    const seen: number[] = [];
    for (const ms of [10 * MIN - 1, 1, HOUR - 1, 1, 6 * HOUR - 1, 1,
      6 * HOUR]) {
      await after(ms);
      seen.push(await turnsOf("managing-director"));
    }
    filed(`comes back: md turns ${seen.join(" ")}`);
    expect(seen).toEqual([3, 4, 4, 5, 5, 6, 7]);
  });
});
