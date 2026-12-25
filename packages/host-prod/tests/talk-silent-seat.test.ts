// A seat that ends its run without closing its talk is really asked
// again, and after its last turn the task stops, loudly (4sm). On the
// real host and queue: a finished run is never handed back as a new one.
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

describe("a seat that stays silent on its talk", () => {
  it("is asked afresh each turn, then the task stops", async () => {
    const { h, db, clock } = await world();
    const s = h.ports.store;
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
          maySpend: spendGates(s, h.time.ms).unit });
        await new Promise((r) => setTimeout(r, 25));
      }
    })();
    for (let i = 0; i < TURNS + 3; i++) {
      await serviceHost(h, BUILD_DONE).walk({ client: CLIENT,
        period: "2027-01-16-1d", owner: "t", parallel: 1, maxRuns: 10 });
      clock.add(3_600_000);
    }
    stop.abort();
    await loop;
    const tasks = await s.list(CLIENT, "task",
      (t) => t.artifact === "consult");
    const states = tasks.ok ? tasks.records.map((t) =>
      [t.record.state, t.record.blockedReason]) : [];
    expect(states).toEqual([["blocked", "no-progress"]]);
    expect(asked).toBe(TURNS);
    await h.close();
  }, 90_000);
});
