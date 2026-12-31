// The whole loop of a paid order's talk on the real queue: asked, answered,
// and the maker goes on with the answer in what it is given.
import { describe, expect, it } from "vitest";
import { workRound } from "@payroll/marketing-queue";
import { marketingFixture, marketingTaskId }
  from "@payroll/marketing/marketing";
import { spendGates } from "@payroll/marketing-worker-service";
import { BUILD_DONE, serviceHost } from "../src";
import { CLIENT } from "./kit";
import { world } from "./social-world";
import { ALL_POINTS }
  from "../../../tools/lib/points-testkit.mjs";

const ASKER = "00000000-0000-4000-8000-00000000000a";
const AT = "2026-12-07T09:00:00.000Z";
const ANSWER = "Warm and short, please.";

async function loop(o: { setUp: boolean; planned?: boolean;
  at?: number }) {
  const given: string[] = [];
  const session = { run: async (r: any) => {
    const text = `${r.system} ${JSON.stringify(r.first)}`;
    given.push(text);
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
  const w = await world({ pay: true, brief: false,
    deps: { session: session as never } });
  const h = w.h;
  if (o.at) (h.time as { set?: (x: number) => void }).set?.(o.at);
  if (o.planned) {
    await h.ports.store.create(CLIENT, "scope", { ...marketingFixture(
      "scope"), client: CLIENT, period: "2026-12-20-31d" } as never);
  }
  await h.operator.costTable({ userId: "u-op", name: "Op",
    role: "operator" }, marketingFixture("cost-table"));
  if (o.setUp) {
    for (const c of ["settings", "profile", "content-choice"] as const) {
      await h.ports.store.create(CLIENT, c, { ...marketingFixture(
        c === "content-choice" ? c : `client-${c}`),
      client: CLIENT } as never);
    }
    await h.openClient(CLIENT, { userId: "u-owner", name: "Owner",
      role: "client-owner" });
  }
  const ASKED = marketingTaskId(CLIENT, { kind: "start",
    artifact: "consult", version: 1, period: "2026-12-07-1d",
    key: "talk-1", by: "creative-director" } as never);
  const put = async (c: never, rec: object) => expect(await h.ports.store
    .create(CLIENT, c, rec as never)).toMatchObject({ ok: true });
  const task = { ...marketingFixture("task"), client: CLIENT,
    builtFrom: [], state: "queued" };
  await put("task" as never, { ...task, id: ASKER,
    period: "2026-12-20-31d", state: "blocked", step: "submit",
    artifact: "copy-deliverable", agent: "copywriter",
    blockedReason: "consult", blockedAt: AT });
  await put("consult" as never, { id: "talk-1", client: CLIENT, n: 1,
    channel: "consult", asker: "copywriter", to: "creative-director",
    askerTask: ASKER, consultTask: ASKED, question: "Warm?",
    state: "open", askedAt: AT,
    turns: [{ by: "copywriter", kind: "ask", text: "Warm?", at: AT }] });
  await put("task" as never, { ...task, id: ASKED, key: "talk-1",
    agent: "creative-director", artifact: "consult", step: "start",
    period: "2026-12-07-1d" });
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
  return given.slice(1).filter((t) => t.includes(ANSWER)).length;
}

describe("the answer reaches the maker, who goes on", () => {
  it("with no set-up", async () => {
    expect(await loop({ setUp: false })).toBeGreaterThan(0);
  }, 90_000);
  it("with the set-up done and the month not planned", async () => {
    expect(await loop({ setUp: true })).toBeGreaterThan(0);
  }, 90_000);
  it("with the order's scope planned: one maker run", async () => {
    expect(await loop({ setUp: true, planned: true })).toBe(1);
  }, 90_000);
  it("past the end of the month the order began in", async () => {
    expect(await loop({ setUp: false,
      at: Date.parse("2027-01-05T09:00:00Z") })).toBeGreaterThan(0);
  }, 90_000);
});
