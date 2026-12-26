// A seat that ends its run without closing its talk is really asked
// again, and after its last turn its task waits on the talk, loudly (4sm).
// On the real host and queue: a finished run is never handed back as a new
// one.
import { describe, expect, it } from "vitest";
import { workRound } from "@payroll/marketing-queue";
import { marketingFixture, marketingIntakeChat }
  from "@payroll/marketing/marketing";
import { spendGates } from "@payroll/marketing-worker-service";
import { scriptedWith, verdicts, YES }
  from "../../marketing/tests/marketing/services/intake-chat-kit";
import { BUILD_DONE, serviceHost } from "../src";
import { CLIENT, freshDb, hand, host } from "./kit";

/** The turns a seat gets with a talk in hand (talks-unclosed.ts). */
const TURNS = 3;
let asked = 0;
/** A seat that says it is done and makes no move at all. */
const silent = { run: async () => { asked += 1;
  return { reason: "finished", turns: 1, costMicros: 1, usage: {
    inputTokens: 1, outputTokens: 1, cachedTokens: 0 } }; } };

async function world() {
  const clock = hand(undefined, 500), db = await freshDb();
  const h = await host(db, { session: silent as never, now: clock });
  for (const c of ["settings", "profile"] as const) {
    await h.ports.store.create(CLIENT, c, { ...marketingFixture(
      `client-${c}`), client: CLIENT } as never);
  }
  await h.operator.costTable({ userId: "u-op", name: "Op",
    role: "operator" }, marketingFixture("cost-table"));
  await h.openClient(CLIENT, { userId: "u-o", name: "O",
    role: "client-owner" });
  return { h, db, clock };
}

/** An intake whose talk the silent seat owes a move, and the queue
 * working beside it. */
async function talking() {
  const w = await world();
  const { h, db } = w;
  let n = 0;
  const chat = marketingIntakeChat({ ports: h.ports,
    reviewer: verdicts(YES).reviewer,
    agent: scriptedWith(false, () => ({ say: "Where are you?" })).agent,
    watch: { notify: async () => {}, read: async () => {
      const ok = n++ === 0;
      return { ok, lost: false, reason: ok ? "" : "it asks again",
        words: "I have read it and this is my finding." };
    } } });
  await chat.start({ client: CLIENT, order: "o1", service: "website" });
  await chat.reply(CLIENT, "We fit kitchens.");
  const stop = new AbortController();
  const loop = (async () => {
    while (!stop.signal.aborted) {
      await workRound({ db, now: h.time.ms, id: "w", slots: 2,
        handlers: h.queue.handlers, settings: h.queue.settings,
        maySpend: spendGates(h.ports.store, h.time.ms).unit });
      await new Promise((r) => setTimeout(r, 25));
    }
  })();
  const walk = () => serviceHost(h, BUILD_DONE).walk({ client: CLIENT,
    period: "2027-01-16-1d", owner: "t", parallel: 1, maxRuns: 10 });
  const wake = () => serviceHost(h, BUILD_DONE).wakeTalks!(CLIENT);
  const end = async () => { stop.abort(); await loop; await h.close(); };
  return { ...w, walk, wake, end };
}

async function consults(h: Awaited<ReturnType<typeof world>>["h"]) {
  const l = await h.ports.store.list(CLIENT, "task",
    (t) => t.artifact === "consult");
  return l.ok ? l.records.map((t) =>
    [t.record.state, t.record.blockedReason]) : [];
}

describe("a seat that stays silent on its talk", () => {
  it("is asked afresh each turn, then the task waits", async () => {
    asked = 0;
    const { h, clock, walk, wake, end } = await talking();
    for (let i = 0; i < TURNS + 3; i++) {
      await walk();
      clock.add(3_600_000);
    }
    expect(await consults(h)).toEqual([["blocked", "consult"]]);
    expect(asked).toBe(TURNS);
    // and it never ends dead: the account manager has its one row
    const before = asked;
    for (let i = 0; i < 8; i++) {
      clock.add(86_400_000);
      await wake();
      await walk();
    }
    // the timer did come back to the silent seat
    expect(asked).toBeGreaterThan(before);
    const rows = await h.ports.store.list(CLIENT, "alarm",
      (a) => a.subject.startsWith("talk "));
    expect(rows.ok && rows.records.map((a) => a.record.owner))
      .toEqual(["account-manager"]);
    // and however long it stays silent, the queue holds one task for it
    expect(await consults(h)).toEqual([["blocked", "consult"]]);
    await end();
  }, 90_000);

  // the process dies with the last turn's run on record and its task not
  // yet closed: the restart takes that run, and buys no fourth
  it("buys no run again after a crash that follows its record", async () => {
    asked = 0;
    const { h, clock, walk, end } = await talking();
    const store = h.ports.store;
    const transaction = store.transaction.bind(store);
    let died = 0;
    const dies = (r: { artifact?: string; state?: string }) => died === 0
      && r.artifact === "consult" && r.state === "blocked";
    store.transaction = ((c: string, work: (tx: typeof store) => never) =>
      transaction(c, (tx) => work({ ...tx, replace: (async (cl: string,
        kind: never, rec: never, v: number) => {
        if (kind === "task" && dies(rec)) {
          died += 1;
          throw new Error("the process died");
        }
        return tx.replace(cl, kind, rec, v);
      }) as never } as never))) as typeof store.transaction;
    for (let i = 0; i < TURNS + 3; i++) {
      await walk().catch(() => {});
      clock.add(3_600_000);
    }
    expect(died).toBe(1);
    expect(await consults(h)).toEqual([["blocked", "consult"]]);
    expect(asked).toBe(TURNS);
    await end();
  }, 90_000);

  // the process dies with the task marked running and no new run placed:
  // the spent run is taken for it, and still closes no owed talk
  it("closes no talk on a spent run taken again", async () => {
    asked = 0;
    const { h, clock, walk, end } = await talking();
    const s = h.ports.store;
    await walk();
    const l = await s.list(CLIENT, "task", (t) => t.artifact === "consult");
    if (!l.ok) throw new Error(l.message);
    const { record, version } = l.records[0]!;
    expect([record.state, asked]).toEqual(["queued", 1]);
    await s.replace(CLIENT, "task", { ...record, state: "running" },
      version);
    await walk();
    expect((await consults(h))[0]![0]).not.toBe("done");
    for (let i = 0; i < TURNS + 3; i++) {
      clock.add(3_600_000);
      await walk();
    }
    expect(await consults(h)).toEqual([["blocked", "consult"]]);
    expect(asked).toBe(TURNS);
    await end();
  }, 90_000);
});

// a task sent back keeps its id: once its run is on record the next ask
// is a new run, and until then the same one is handed back
describe("a task queued again", () => {
  it("is run afresh only once its last run is on record", async () => {
    asked = 0;
    const { h, walk, end } = await talking();
    await walk();
    const s = h.ports.store;
    const l = await s.list(CLIENT, "task", (t) => t.artifact === "consult");
    if (!l.ok) throw new Error(l.message);
    // the walk's own run of it is on record: the next is a new one
    const task = l.records[0]!.record;
    const ask = () => h.ports.runner.run(CLIENT, { task,
      tools: {} as never });
    const before = asked;
    const first = await ask();
    const same = await ask();
    expect(asked).toBe(before + 1);
    expect(same).toEqual(first);
    if (!first.ok) throw new Error(first.message);
    await s.create(CLIENT, "agent-run", first.run);
    const again = await ask();
    expect(asked).toBe(before + 2);
    expect(again.ok && again.run.id).not.toBe(first.run.id);
    await end();
  }, 90_000);
});
