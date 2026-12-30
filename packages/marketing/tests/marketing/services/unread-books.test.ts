// The books of paid runs: a cost or a run that cannot be written is
// booked later, once; a start with no result is never bought again by
// itself, and its row's answer allows exactly one more take.
import { beforeEach, describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "../../../src/marketing";
import { marketingUnreadForget }
  from "../../../src/marketing/services/talks-read";
import { CLIENT, m2aRig, PERIOD, runFor } from "./m2a-kit";

beforeEach(marketingUnreadForget);

/** A rig whose writes of one collection can be cut, runs counted. */
async function rig() {
  const r = await m2aRig();
  const ports = r.ports as any;
  const good = ports.store;
  // `idle`: the run is paid and files nothing, so its step stays open
  const state = { cut: [] as string[], runs: [] as string[],
    idle: false };
  const no = Promise.resolve({ ok: false, code: "transaction-failed",
    message: "down" });
  const wrap = (s: any): any => ({ ...s,
    create: (c: string, k: string, v: unknown) =>
      state.cut.includes(`create ${k}`) ? no : s.create(c, k, v),
    replace: (c: string, k: string, v: unknown, n: number) =>
      state.cut.includes(`replace ${k}`) ? no : s.replace(c, k, v, n),
    list: (c: string, k: string, f?: unknown) =>
      state.cut.includes(`list ${k}`) ? no : s.list(c, k, f),
    get: (c: string, k: string, key: string) =>
      state.cut.includes(`get ${k}`) ? no : s.get(c, k, key),
    ...(s.transaction ? { transaction: (c: string, step: any) =>
      s.transaction(c, (tx: any) => step(wrap(tx))) } : {}) });
  ports.store = wrap(good);
  const run = ports.runner.run.bind(ports.runner);
  ports.runner.run = async (c: string, i: any) => {
    state.runs.push(i.task.id);
    const out = await run(c, state.idle
      ? { ...i, tools: { call: async () => ({ ok: true }) } } : i);
    return out.ok ? { ...out, run: { ...out.run, actualCost: 1000 } }
      : out;
  };
  const walk = () => r.make().runClient({ client: CLIENT, period: PERIOD });
  const all = async (k: string) =>
    (await good.list(CLIENT, k)).records.map((x: any) => x.record);
  return { r, good, state, walk, all };
}
type Rig = Awaited<ReturnType<typeof rig>>;

/** The clock an hour on: a take is later than the answer before it. */
const later = (c: any) => ({ ...c, now: async () => ({ ok: true,
  instant: "2026-12-06T11:00:00.000Z" }) });

/** Every run bought is on file with exactly one cost. */
async function booked(x: Rig) {
  const runs = (await x.all("agent-run")).filter((k: any) =>
    k.model !== "none");
  const costs = await x.all("cost-entry");
  expect(runs).toHaveLength(x.state.runs.length);
  expect(costs).toHaveLength(x.state.runs.length);
  expect(new Set(costs.map((c: any) => c.source.id)).size)
    .toBe(costs.length);
}
const rows = async (x: Rig) => (await x.all("alarm")).filter((a: any) =>
  a.subject.startsWith("run ") && !a.closedAt);

describe.each([["the cost cannot be written", "create cost-entry"],
  ["the run cannot be written", "create agent-run"],
  ["the run cannot be read for its cost", "get agent-run"]])(
  "%s", (_n, cut) => {
    it("is booked later, once, and nothing is bought again", async () => {
      const x = await rig();
      x.state.cut = [cut];
      await x.walk();
      const first = [...x.state.runs];
      expect(first.length).toBeGreaterThan(0);
      for (let n = 0; n < 3; n += 1) await x.walk();
      expect(new Set(x.state.runs).size).toBe(x.state.runs.length);
      x.state.cut = [];
      await x.walk();
      expect(new Set(x.state.runs).size).toBe(x.state.runs.length);
      await booked(x);
      expect(await x.all("run-start")).toEqual([]);
    });
  });

describe("a result that never reaches the file", () => {
  const lost = async () => {
    const x = await rig();
    x.state.cut = ["create agent-run", "replace run-start"];
    x.state.idle = true;
    await x.walk();
    const first = [...x.state.runs];
    x.state.cut = [];
    for (let n = 0; n < 6; n += 1) await x.walk();
    return { x, first };
  };
  it("holds its step only, with one row, and buys it never", async () => {
    const { x, first } = await lost();
    for (const id of first) {
      expect(x.state.runs.filter((t) => t === id)).toHaveLength(1);
    }
    expect(await rows(x)).toHaveLength(first.length);
  });
  it("is bought once more on a person's answer", async () => {
    const { x, first } = await lost();
    const [row] = await rows(x);
    expect(await marketingAnswerAlarm(x.good, CLIENT, "talk-held",
      row.subject, "2026-12-06T10:00:00.000Z", "account-manager",
      { kind: "action", words: "Make it again.", goOn: true })).toBeTruthy();
    for (let n = 0; n < 3; n += 1) await x.walk();
    const id = row.subject.slice(4);
    expect(x.state.runs.filter((t) => t === id)).toHaveLength(2);
    expect(first).toContain(id);
  });
});

describe("a released take that is lost again", () => {
  it("is never silent: the row stands open again", async () => {
    const x = await rig();
    x.state.cut = ["create agent-run", "replace run-start"];
    x.state.idle = true;
    await x.walk();
    x.state.cut = [];
    await x.walk();
    const [row] = await rows(x);
    const id = row.subject.slice(4);
    x.r.ports.clock = later(x.r.ports.clock) as never;
    await marketingAnswerAlarm(x.good, CLIENT, "talk-held", row.subject,
      "2026-12-06T10:00:00.000Z", "account-manager",
      { kind: "action", words: "Make it again.", goOn: true });
    x.state.cut = ["create agent-run", "replace run-start"];
    await x.walk();
    x.state.cut = [];
    await x.walk();
    expect(x.state.runs.filter((t) => t === id)).toHaveLength(2);
    expect((await rows(x)).map((a: any) => a.subject))
      .toContain(row.subject);
  });
});

describe("a start that cannot be read while the run is booked", () => {
  it("calls nothing lost that is on the books", async () => {
    const x = await rig();
    x.state.cut = ["get run-start"];
    await x.walk();
    x.state.cut = [];
    for (let n = 0; n < 3; n += 1) await x.walk();
    expect(await rows(x)).toEqual([]);
    expect(await x.all("run-start")).toEqual([]);
    expect(new Set(x.state.runs).size).toBe(x.state.runs.length);
    await booked(x);
  });
});

describe("a result the runner still holds", () => {
  it("is collected, booked and never lost", async () => {
    const x = await rig();
    const ports = x.r.ports as any;
    const made = new Map<string, unknown>();
    const run = ports.runner.run;
    ports.runner.run = async (c: string, i: any) => {
      const out = await run(c, i);
      made.set(i.task.id, out);
      return out;
    };
    ports.runner.collect = async (_c: string, t: any) => made.get(t.id);
    x.state.cut = ["create agent-run", "replace run-start"];
    await x.walk();
    x.state.cut = [];
    for (let n = 0; n < 3; n += 1) await x.walk();
    expect(await rows(x)).toEqual([]);
    await booked(x);
  });
});

describe("another run under the same id", () => {
  it("is not taken for this one", async () => {
    const x = await rig();
    const ports = x.r.ports as any;
    const run = ports.runner.run;
    const id = "00000000-0000-4000-8000-0000000000aa";
    await x.good.create(CLIENT, "agent-run", { id, client: CLIENT,
      task: id, agent: "copywriter", model: "m", state: "done",
      usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
      actualCost: 5, startedAt: "2026-12-01T00:00:00Z",
      endedAt: "2026-12-01T00:00:00Z" });
    ports.runner.run = async (c: string, i: any) => {
      const out = await run(c, i);
      return { ...out, run: { ...out.run, id } };
    };
    await x.walk();
    const starts = await x.all("run-start");
    expect(starts.length).toBeGreaterThan(0);
    expect(starts.every((s: any) => s.run.id === id)).toBe(true);
  });
});

describe("the run list unread", () => {
  const unread = async (x: Rig) => (await x.all("alarm")).filter((a: any) =>
    a.subject === "unread the agent-run records" && !a.closedAt);
  it("holds lost starts aloud, with one row, gone when it reads",
    async () => {
      const x = await rig();
      x.state.cut = ["create agent-run", "replace run-start"];
      x.state.idle = true;
      await x.walk();
      x.state.cut = ["list agent-run"];
      for (let n = 0; n < 8; n += 1) await x.walk();
      expect(await unread(x)).toHaveLength(1);
      x.state.cut = [];
      for (let n = 0; n < 2; n += 1) await x.walk();
      expect(await unread(x)).toEqual([]);
      expect((await rows(x)).length).toBeGreaterThan(0);
    });
});

describe("a lost take's row", () => {
  it("is a person's to release: no agent is asked or may", async () => {
    const x = await rig();
    x.state.cut = ["create agent-run", "replace run-start"];
    x.state.idle = true;
    await x.walk();
    x.state.cut = [];
    for (let n = 0; n < 4; n += 1) await x.walk();
    const [row] = await rows(x);
    const asked = (await x.all("task")).filter((t: any) =>
      t.todo.includes(row.subject));
    expect(asked).toEqual([]);
    const h = await runFor(x.r, "account-manager", "start", "escalation");
    const say = (more: object) => h.host.call("alarm_answer", {
      client: CLIENT, kind: "talk-held", subject: row.subject,
      answer: { kind: "action", words: "Run it once more, please.",
        ...more } });
    // a seat's words are noted on the row, which releases nothing
    expect(await say({})).toMatchObject({ ok: true,
      output: { answered: false } });
    const [after] = await rows(x);
    expect([after.subject, after.answer, after.closedAt])
      .toEqual([row.subject, undefined, undefined]);
    expect(after.noted?.map((n: any) => n.words))
      .toEqual(["Run it once more, please."]);
    // and a go on is a person's alone
    expect((await say({ goOn: true })).ok).toBe(false);
  });
});
