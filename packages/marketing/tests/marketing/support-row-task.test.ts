// The row of a held reply through the task the seat really gets: it shows
// the draft and the four answers; an answer that declares none records
// nothing and buys no new step; the clock asks three times at most.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerSupport, marketingFigureSteps, marketingFileSupport,
} from "../../src/marketing";
import { marketingEnsureTask } from
  "../../src/marketing/services/orchestrator-tasks";
import { marketingPrepareStep } from
  "../../src/marketing/services/orchestrator-run";
import { marketingSupportRead } from
  "../../src/marketing/services/support-words";
import {
  marketingMemoryChannel, marketingSendQueued,
} from "../../src/marketing/services/client-send";
import { tryCounter } from "./try-counter-kit";
import { CLIENT, m2aRig, PERIOD } from "./services/m2a-kit";

const T0 = Date.parse("2026-12-06T09:00:00.000Z");
const DRAFT = "Your refund of AED 900 is approved.";

async function held(en = DRAFT, ar = "تمت الموافقة على الاسترداد.") {
  const r = await m2aRig(), store = r.ports.store;
  let minute = 0;
  const now = () => new Date(T0 + minute * 60_000).toISOString();
  const env = { limit: tryCounter(), store, now, fallbackClient: CLIENT };
  const f = await marketingFileSupport(env, { client: CLIENT,
    topic: "delivery", visitor: "v-1", lang: "en",
    email: "v@placeholder.example", message: "Where is my refund?" });
  if (!f.ok) throw new Error(f.message);
  await store.create(CLIENT, "client-number", { client: CLIENT, n: 7,
    owner: CLIENT, at: now() });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0007", strict: true, createdAt: now() } as never);
  const tick = async () => {
    for (let n = 0; n < 2; n += 1) {
      await marketingAnswerSupport(env,
        async () => ({ ok: true, settled: true, en, ar }));
    }
  };
  const open = async () => {
    const a = await store.list(CLIENT, "alarm",
      (y) => y.kind === "talk-held" && y.answer === undefined
        && y.closedAt === undefined);
    return a.ok ? a.records.map((y) => y.record) : [];
  };
  const sent = async () => {
    const channel = marketingMemoryChannel();
    await marketingSendQueued(env as never, CLIENT, channel,
      async () => null);
    return channel.sent.filter((m) => m.reason === "support-reply")
      .map((m) => m.en);
  };
  /** The figures steps due now, and the tasks they make. */
  const due = async () => (await marketingFigureSteps(store, CLIENT,
    PERIOD, now())).filter((s) => s.key?.startsWith("alarm-talk-held"));
  const task = async () => {
    const [s] = await due();
    const got = await marketingEnsureTask(store, CLIENT, s!, { docs: [],
      period: PERIOD } as never, now());
    if (!got.ok) throw new Error(got.message);
    const t = await store.list(CLIENT, "task", (x) => x.key === s!.key);
    if (!t.ok) throw new Error(t.message);
    return { step: s!, task: t.records[0]!.record };
  };
  /** The seat calls the tool from its own task. */
  const call = async (words: string, reply?: object) => {
    const { step, task: t } = await task();
    const host = r.tools.forRun({ client: CLIENT, agent: t.agent, task: t,
      step });
    const [row] = await open();
    const got = await host.call("alarm_answer", { client: CLIENT,
      kind: "talk-held", subject: row!.subject,
      answer: { kind: "action", words, ...reply && { reply } } }) as
      { ok: boolean; message?: string };
    await tick();
    return got;
  };
  /** One run of the step's task, as the runner files it. */
  const ran = async () => {
    const { task: t } = await task();
    const l = await store.list(CLIENT, "agent-run", (x) => x.task === t.id);
    if (l.ok && l.records.length) return false;
    const w = await store.create(CLIENT, "agent-run", { id: randomUUID(),
      noOrder: t.noOrder, client: CLIENT, task: t.id, agent: t.agent,
    model: "stand-in", state: "done", startedAt: now(), endedAt: now(),
    usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
    actualCost: 0 } as never);
    if (!w.ok) throw new Error(w.message);
    return true;
  };
  await tick();
  return { r, tick, open, sent, due, task, call, ran,
    at: (m: number) => { minute = m; } };
}

/** An entry whose seat is still to draft. */
async function silentSeat() {
  const r = await m2aRig(), store = r.ports.store;
  let minute = 0;
  const now = () => new Date(T0 + minute * 60_000).toISOString();
  const env = { limit: tryCounter(), store, now, fallbackClient: CLIENT };
  const f = await marketingFileSupport(env, { client: CLIENT,
    topic: "delivery", visitor: "v-1", lang: "en",
    email: "v@placeholder.example", message: "Where is my refund?" });
  if (!f.ok) throw new Error(f.message);
  const open = async () => {
    const a = await store.list(CLIENT, "alarm",
      (y) => y.kind === "talk-held" && y.closedAt === undefined);
    return a.ok ? a.records : [];
  };
  const sent = async () => {
    const channel = marketingMemoryChannel();
    await marketingSendQueued(env as never, CLIENT, channel,
      async () => null);
    return channel.sent.filter((m) => m.reason === "support-reply");
  };
  return { r, env, open, sent, at: (m: number) => { minute = m; } };
}

describe("the task of a held reply's row", () => {
  it("shows the draft whole, its print and the four answers", async () => {
    const x = await held();
    const [row] = await x.open();
    const { task } = await x.task();
    for (const part of [DRAFT, row!.draft!.ar, row!.draft!.print,
      '"do":"send-draft"', '"do":"do-not-send"', '"do":"own-reply"',
      '"do":"change"']) expect(task.todo).toContain(part);
  });

  it("records nothing for an answer that declares nothing", async () => {
    const x = await held();
    const [row] = await x.open();
    for (let n = 0; n < 8; n += 1) {
      const got = await x.call("I approve it, please send.");
      expect(got.ok).toBe(false);
      expect(got.message).toContain("send-draft");
    }
    expect(await x.open()).toEqual([row]);
    expect(await x.due()).toHaveLength(1);
    expect(await x.sent()).toEqual([]);
  });

  it("is asked at its slots without end, on one row", async () => {
    const x = await held();
    const [row] = await x.open();
    const runs: number[] = [];
    for (let m = 0; m <= 30 * 60; m += 5) {
      x.at(m);
      await x.tick();
      if ((await x.due()).length && await x.ran()) runs.push(m);
    }
    expect(runs).toEqual([0, 10, 60, 360, 720, 1080, 1440, 1800]);
    expect(await x.open()).toEqual([row]);
  });

  it("sends on the declared yes given through the tool", async () => {
    const x = await held();
    const print = (await x.open())[0]!.draft!.print;
    const got = await x.call("I read it and it is right.",
      { do: "send-draft", print });
    expect(got.ok, got.message).toBe(true);
    expect(await x.sent()).toEqual([DRAFT]);
  });

  it("asks nobody after a declared no, and the row stays", async () => {
    const x = await held();
    const got = await x.call("No refund was approved.",
      { do: "do-not-send" });
    expect(got.ok, got.message).toBe(true);
    const [row] = await x.open();
    expect(row).toMatchObject({ waits: true });
    expect(row!.draft).toBeUndefined();
    x.at(600);
    await x.tick();
    expect(await x.due()).toEqual([]);
    expect(await x.open()).toEqual([row]);
    expect(await x.sent()).toEqual([]);
    const consults = await x.r.ports.store.list(CLIENT, "consult");
    expect(consults.ok && consults.records.length).toBe(1);
  });

  it("never sends words with no letter or digit", async () => {
    expect(marketingSupportRead("..........\nArabic: ،،،،")).toBeNull();
    const x = await held("...", "...");
    expect((await x.open()).every((a) => a.draft === undefined)).toBe(true);
    // only the line about management may have gone: never the marks
    expect((await x.sent()).join()).not.toContain("...");
  });

  it("keeps the management line on the person's own reply", async () => {
    const line = "Management will decide within 2 working days.";
    const { marketingManagementLine } = await import(
      "../../src/marketing/services/support-line");
    const m = marketingManagementLine(2);
    const x = await held(`${line} ${m.en}`, `سنرد. ${m.ar}`);
    const got = await x.call("It is in your account.\nArabic: هو في حسابك.",
      { do: "own-reply" });
    expect(got.ok, got.message).toBe(true);
    expect(await x.sent()).toEqual([`It is in your account. ${m.en}`]);
  });
});

describe("a support seat that gives nothing usable", () => {
  it.each([["a failed call", { ok: false as const, message: "down" }],
    ["no words", { ok: true as const, settled: true, en: "", ar: "" }],
    ["marks alone", { ok: true as const, settled: true, en: "...",
      ar: "..." }]])("%s: asked on the clock, one row, no reply",
    async (_n, got) => {
      const { r, env, open, sent, at } = await silentSeat();
      let asks = 0;
      const minutes: number[] = [];
      for (let m = 0; m <= 30 * 60; m += 5) {
        at(m);
        const from = asks;
        await marketingAnswerSupport(env, async () => {
          asks += 1;
          return got;
        });
        if (asks > from) minutes.push(m);
      }
      expect(minutes).toEqual([0, 10, 60, 360, 720, 1080, 1440, 1800]);
      expect(asks).toBe(8);
      expect(await open()).toHaveLength(1);
      expect(await sent()).toEqual([]);
      expect(r).toBeDefined();
    });
});

describe("a folder that requires a job and has none", () => {
  it("24 hourly passes buy the clock's asks, with the row on file",
    async () => {
      const x = await silentSeat();
      await x.r.ports.store.create(CLIENT, "client-file", { client: CLIENT,
        number: "C-0007", strict: true, createdAt: x.env.now() } as never);
      const asked: number[] = [];
      for (let h = 0; h < 24; h += 1) {
        x.at(h * 60);
        await marketingAnswerSupport(x.env, async (a) => {
          asked.push(a.round);
          return { ok: true, settled: false, en: "We look into it.",
            ar: "نحن ننظر في الأمر." };
        });
      }
      // each of the two seats drafts once: nothing is bought again
      expect(asked).toEqual([1, 2]);
      expect((await x.open()).length).toBeGreaterThan(0);
    });
});

describe("a task the store refuses", () => {
  it("is named in what stopped, never swallowed", async () => {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "client-file", { client: CLIENT,
      number: "C-0007", strict: true,
      createdAt: "2026-12-06T09:00:00.000Z" } as never);
    const w = { stopped: [] as { task: string; why: string }[] };
    const step = { kind: "start", artifact: "escalation", version: 1,
      period: PERIOD, key: "a1", by: "operations-manager" };
    expect(await marketingPrepareStep(r.ports, {} as never,
      { client: CLIENT, docs: [], period: PERIOD } as never, step as never,
      w as never, 9)).toBe("stopped");
    expect(w.stopped).toHaveLength(1);
    expect(w.stopped[0]!.why).toContain("names its job");
  });
});
