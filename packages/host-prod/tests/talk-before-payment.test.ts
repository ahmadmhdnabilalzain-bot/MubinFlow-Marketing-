// An unpaid client's intake talk ends on the real host and queue, on a
// later day that has no plan: both payment gates on, nothing else runs.
import { describe, expect, it } from "vitest";
import { workRound } from "@payroll/marketing-queue";
import { marketingFixture, marketingIntakeChat, marketingTalkHold }
  from "@payroll/marketing/marketing";
import { spendGates } from "@payroll/marketing-worker-service";
import { scriptedWith, verdicts, YES }
  from "../../marketing/tests/marketing/services/intake-chat-kit";
import { BUILD_DONE, serviceHost } from "../src";
import { CLIENT, freshDb, hand, host } from "./kit";
import { ALL_POINTS }
  from "../../../tools/lib/points-testkit.mjs";

const LATER = "2027-01-16-1d";

/** A seat that makes whichever move the talk takes from it. */
const seats: { tools: string[] }[] = [];
const session = { run: async (r: any) => {
  seats.push({ tools: [...r.tools.map((t: any) => t.name), ...r.native] });
  const id = "watch-o1-1";
  const say = (more: object) => r.dispatch("consult_answer",
    { client: CLIENT, consult: id, answer: "Ask it once.",
      points: ALL_POINTS, ...more });
  let a = await say({});
  // a ruling also says whether the work stands
  if (a.text.includes("whether the work stands")) {
    a = await say({ stands: true });
  }
  if (a.text.includes('"refused":true')) {
    await r.dispatch("talk_close", { client: CLIENT, talk: id,
      settled: true, words: "Taken.",
          points: ALL_POINTS });
  }
  return { reason: "finished", turns: 1, costMicros: 1, usage: {
    inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
} };

async function world() {
  const clock = hand(undefined, 500), db = await freshDb();
  const h = await host(db, { session: session as never, now: clock });
  const own = (name: string) =>
    ({ ...marketingFixture(name), client: CLIENT });
  for (const c of ["settings", "profile"] as const) {
    await h.ports.store.create(CLIENT, c,
      own(`client-${c}`) as never);
  }
  await h.operator.costTable({ userId: "u-op", name: "Op",
    role: "operator" }, marketingFixture("cost-table"));
  await h.openClient(CLIENT, { userId: "u-o", name: "O",
    role: "client-owner" });
  return { h, db, clock };
}

describe("an unpaid client's intake talk", () => {
  it("is ruled and confirmed on a later day, and holds until then",
    async () => {
      const { h, db, clock } = await world();
      const s = h.ports.store;
      // the real chat: its watch refuses the reply, then the next one
      let n = 0;
      const chat = marketingIntakeChat({ ports: h.ports,
        reviewer: verdicts(YES).reviewer,
        agent: scriptedWith(false, () => ({ say: "Where are you?" })).agent,
        watch: { notify: async () => {}, read: async () => {
          const ok = n++ === 0;
          return { ok, lost: false, reason: ok ? "" : "it asks again",
            words: "I have read it and this is my finding." };
        } } });
      await chat.start({ client: CLIENT, order: "o1",
        service: "website" });
      await chat.reply(CLIENT, "We fit kitchens.");
      expect(await marketingTalkHold(s, CLIENT)).toContain("not confirmed");
      clock.add(40 * 86_400_000);
      const stop = new AbortController();
      const loop = (async () => {
        while (!stop.signal.aborted) {
          await workRound({ db, now: h.time.ms, id: "w", slots: 2,
            handlers: h.queue.handlers, settings: h.queue.settings,
            maySpend: spendGates(s, h.time.ms).unit });
          await new Promise((r) => setTimeout(r, 25));
        }
      })();
      for (let i = 0; i < 3; i++) {
        const w = await serviceHost(h, BUILD_DONE).walk({ client: CLIENT,
          period: LATER, owner: "t", parallel: 1, maxRuns: 10 });
        // the walk itself still waits for a plan
        expect(w.ok).toBe(false);
        clock.add(3_600_000);
      }
      stop.abort();
      await loop;
      const t = await s.get(CLIENT, "consult", "watch-o1-1");
      expect(t.ok && t.record.state).toBe("confirmed");
      expect(await marketingTalkHold(s, CLIENT)).toBeNull();
      expect(seats).toHaveLength(3);
      for (const x of seats) {
        expect(x.tools).not.toContain("web_search");
        expect(x.tools).not.toContain("media_make");
      }
      await h.close();
    }, 90_000);
});
