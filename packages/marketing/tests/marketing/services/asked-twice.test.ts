// Two tasks ask the same thing, in every order with the answer, a failed
// run and the go-on, over thirty days: a task that waits for a person
// always has an open row naming it, and none waits once all is done.
import { describe, expect, it } from "vitest";
import { marketingAskAnswer, marketingAskClose, marketingAskGoOn,
  marketingAsks }
  from "../../../src/marketing";
import { marketingAskers } from "../../../src/marketing/services/asked-row";
import { CLIENT, m2aRig, PERIOD, runFor } from "./m2a-kit";

const AGENT = "marketing-strategist";
const Q = "Which of the two logo files is the current one?";
type Ans = { ok: boolean; message?: string; output?: any };
type Event = "askA" | "blockA" | "askB" | "blockB" | "answer" | "fail"
  | "goOn";

/** Every merge of the three lines, each kept in its own order. */
function orders(lines: Event[][]): Event[][] {
  if (lines.every((l) => l.length === 0)) return [[]];
  return lines.flatMap((l, i) => l.length === 0 ? [] : orders(
    lines.map((x, j) => i === j ? x.slice(1) : x))
    .map((rest) => [l[0]!, ...rest]));
}
const ALL = orders([["askA", "blockA"], ["askB", "blockB"],
  ["answer", "fail", "goOn"]]);

async function rig() {
  let finishes = false;
  const r = await m2aRig({ script: (t) => !t.key?.startsWith("ask-")
    ? { calls: [] } : finishes ? { calls: [] } : undefined });
  const a = await runFor(r, AGENT, "start", "research-dossier", 1);
  const b = await runFor(r, AGENT, "start", "research-dossier", 2);
  const tasks = async () => {
    const l = await r.ports.store.list(CLIENT, "task");
    if (!l.ok) throw new Error(l.message);
    return l.records.map((x) => x.record);
  };
  const first = async () => (await marketingAsks(r.ports.store, CLIENT))
    .find((q) => q.words.includes(Q));
  const ask = async (h: typeof a) => {
    const got = await h.host.call("escalate", { client: CLIENT,
      to: "person", reason: "other", summary: Q, urgent: false }) as Ans;
    expect(got.ok, got.message).toBe(true);
  };
  const block = async (h: typeof a) => {
    const got = await h.host.call("task_update", { client: CLIENT,
      task: h.task.id, status: "blocked", note: "Waiting." }) as Ans;
    expect(got.ok, got.message).toBe(true);
  };
  const walk = () => r.make().runClient({ client: CLIENT, period: PERIOD });
  const goOn = async () => {
    finishes = true;
    const open = await first(), at = await r.ports.clock.now();
    if (open?.failed && at.ok) {
      await marketingAskGoOn(r.ports.store, CLIENT, open.id, at.instant);
    }
    await walk();
  };
  const events: Record<Event, () => Promise<unknown>> = {
    askA: () => ask(a), askB: () => ask(b),
    blockA: () => block(a), blockB: () => block(b),
    answer: async () => {
      const open = await first();
      if (open) {
        await marketingAskAnswer(r.ports.store, CLIENT, open.id, "Blue.");
      }
    },
    fail: async () => { for (let n = 0; n < 3; n += 1) await walk(); },
    goOn,
  };
  /** The waiting tasks no open row names. */
  const lost = async () => {
    const all = await tasks();
    const open = new Set((await marketingAsks(r.ports.store, CLIENT))
      .map((q) => q.id));
    const named = new Set(all.filter((t) => open.has(t.id))
      .flatMap((t) => [t.id, ...marketingAskers(t)]));
    return all.filter((t) => t.state === "waiting-for-person"
      && !named.has(t.id)).map((t) => `${t.id === a.task.id ? "A"
      : t.id === b.task.id ? "B" : "row"} ${t.key}`);
  };
  /** A person ends every open row: the answer, or a go-on. */
  const endAll = async () => {
    finishes = true;
    r.host.test.clock.advance(3_600_000);
    for (const q of await marketingAsks(r.ports.store, CLIENT)) {
      const at = await r.ports.clock.now();
      if (q.failed && at.ok) {
        await marketingAskGoOn(r.ports.store, CLIENT, q.id, at.instant);
      } else await marketingAskAnswer(r.ports.store, CLIENT, q.id, "Done.");
    }
    await walk();
  };
  return { r, events, lost, tasks, endAll, a, b };
}

describe("a task that waits for a person", () => {
  it("is named by an open row after every step, in every order",
    async () => {
      expect(ALL.length).toBe(210);
      for (const order of ALL) {
        const t = await rig();
        for (const [n, e] of order.entries()) {
          await t.events[e]();
          t.r.host.test.clock.advance(5 * 86_400_000);
          expect(await t.lost(), `${order.slice(0, n + 1)}`).toEqual([]);
        }
        // whatever still waits can be ended from its open row
        for (let n = 0; n < 4; n += 1) await t.endAll();
        const waits = (await t.tasks()).filter((x) =>
          x.state === "waiting-for-person");
        expect(waits.map((x) => x.id), `${order}`).toEqual([]);
      }
    }, 110_000);
});

const MAY = "May this go out?";
const about = async (h: Awaited<ReturnType<typeof rig>>["b"],
  version: number) => await h.host.call("escalate", { client: CLIENT,
  to: "person", reason: "other", summary: MAY, urgent: false,
  ref: { artifact: "client-brief", version } }) as Ans;

describe("a yes serves the one task that asked", () => {
  it("about version 1 never answers for version 2", async () => {
    const t = await rig();
    await about(t.a, 1);
    const [open] = await marketingAsks(t.r.ports.store, CLIENT);
    await marketingAskAnswer(t.r.ports.store, CLIENT, open!.id,
      "Yes, publish it.");
    // while that answer's work is unfinished, and long after it
    expect((await about(t.b, 2)).output).toMatchObject({ to: "operator" });
    await t.endAll();
    t.r.host.test.clock.advance(60 * 86_400_000);
    expect((await about(t.a, 2)).output).toMatchObject({ to: "operator" });
  });

  it("is never another task's, waiting or not", async () => {
    const t = await rig();
    await about(t.a, 1);
    await about(t.b, 1);
    const asks = await marketingAsks(t.r.ports.store, CLIENT);
    expect(asks).toHaveLength(2);
    await marketingAskAnswer(t.r.ports.store, CLIENT, asks[0]!.id, "Yes.");
    const left = await marketingAsks(t.r.ports.store, CLIENT);
    expect(left.map((q) => q.id)).toEqual([asks[1]!.id]);
  });

  it("asked again after its work ended is asked anew", async () => {
    const t = await rig();
    await about(t.a, 1);
    await t.endAll();
    expect((await about(t.a, 1)).output).toMatchObject({ to: "operator" });
  });
});

describe("a row made because a task said it was blocked", () => {
  it("closes when the task finishes by another road", async () => {
    const t = await rig();
    await t.events.blockA();
    expect(await marketingAsks(t.r.ports.store, CLIENT)).toHaveLength(1);
    await t.a.host.call("task_update", { client: CLIENT, task: t.a.task.id,
      status: "done" });
    await marketingAskClose(t.r.ports.store, CLIENT);
    expect(await marketingAsks(t.r.ports.store, CLIENT)).toEqual([]);
  });
});
