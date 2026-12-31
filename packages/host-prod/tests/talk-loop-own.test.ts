// Our own order, the fifth road: no sign-up and no payment; ours by the
// judged-run list. Its talk is answered and its maker goes on.
import { describe, expect, it } from "vitest";
import { workRound } from "@payroll/marketing-queue";
import { marketingFixture, marketingTaskId }
  from "@payroll/marketing/marketing";
import { spendGates } from "@payroll/marketing-worker-service";
import { BUILD_DONE, serviceHost } from "../src";
import { freshDb, host } from "./kit";
import { ALL_POINTS }
  from "../../../tools/lib/points-testkit.mjs";

const CLIENT = "mubinflow-social-1";
const ASKER = "00000000-0000-4000-8000-00000000000a";
const AT = "2026-12-07T09:00:00.000Z";
const ANSWER = "Warm and short, please.";

describe("the answer reaches the maker, who goes on", () => {
  it("on our own order", async () => {
    const given: string[] = [];
    const session = { run: async (r: any) => {
      given.push(`${r.system} ${JSON.stringify(r.first)}`);
      if (given.length === 1) {
        await r.dispatch("consult_answer",
          { client: CLIENT, consult: "talk-1", answer: ANSWER,
          points: ALL_POINTS });
      } else {
        await r.dispatch("talk_close", { client: CLIENT, talk: "talk-1",
          settled: true, words: "Taken.",
          points: ALL_POINTS });
      }
      return { reason: "finished", turns: 1, costMicros: 1, usage: {
        inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
    } };
    const h = await host(await freshDb(), { session: session as never });
    await h.operator.costTable({ userId: "u-op", name: "Op",
      role: "operator" }, marketingFixture("cost-table"));
    const asked = marketingTaskId(CLIENT, { kind: "start",
      artifact: "consult", version: 1, period: "2026-12-07-1d",
      key: "talk-1", by: "creative-director" } as never);
    const put = async (c: never, rec: object) => {
      const w = await h.ports.store.create(CLIENT, c, rec as never);
      if (!w.ok) throw new Error(`${c}: ${w.message}`);
    };
    const task = { ...marketingFixture("task"), client: CLIENT,
      builtFrom: [], state: "queued", period: "2026-12-07-1d" };
    await put("task" as never, { ...task, id: ASKER, state: "blocked",
      step: "submit", artifact: "copy-deliverable", agent: "copywriter",
      blockedReason: "consult", blockedAt: AT });
    await put("consult" as never, { id: "talk-1", client: CLIENT, n: 1,
      channel: "consult", asker: "copywriter", to: "creative-director",
      askerTask: ASKER, consultTask: asked, question: "Warm?",
      state: "open", askedAt: AT,
      turns: [{ by: "copywriter", kind: "ask", text: "Warm?", at: AT }] });
    await put("task" as never, { ...task, id: asked, key: "talk-1",
      agent: "creative-director", artifact: "consult", step: "start" });
    const stop = new AbortController();
    const work = (async () => {
      while (!stop.signal.aborted) {
        await workRound({ db: h.db, now: h.time.ms, id: "w", slots: 2,
          handlers: h.queue.handlers, settings: h.queue.settings,
          maySpend: spendGates(h.ports.store, h.time.ms).unit });
        await new Promise((r) => setTimeout(r, 25));
      }
    })();
    for (let i = 0; i < 2; i += 1) {
      await serviceHost(h, BUILD_DONE).walk({ client: CLIENT,
        period: "2026-12-07-1d", owner: "o", parallel: 1, maxRuns: 9,
        periodRuns: 99 } as never);
    }
    await new Promise((r) => setTimeout(r, 500));
    stop.abort();
    await work;
    expect(given.slice(1).filter((t) => t.includes(ANSWER))).toHaveLength(1);
  }, 90_000);
});
