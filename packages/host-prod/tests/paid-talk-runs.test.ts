// A paid order's talk really runs: on the real queue and its gate, with no
// month planned, the answering seat gets its session.
import { describe, expect, it } from "vitest";
import { workRound } from "@payroll/marketing-queue";
import { marketingFixture } from "@payroll/marketing/marketing";
import { spendGates } from "@payroll/marketing-worker-service";
import { BUILD_DONE, serviceHost } from "../src";
import { CLIENT } from "./kit";
import { world } from "./social-world";

const ASKER = "00000000-0000-4000-8000-00000000000a";
const ASKED = "00000000-0000-4000-8000-00000000000b";
const TODAY = "2026-12-07-1d";
const AT = "2026-12-07T09:00:00.000Z";

async function ran(setUp: boolean) {
  let sessions = 0;
  const session = { run: async () => { sessions += 1;
    return { reason: "finished", turns: 1, costMicros: 1, usage: {
      inputTokens: 1, outputTokens: 1, cachedTokens: 0 } }; } };
  const w = await world({ pay: true, brief: false,
    deps: { session: session as never } });
  const h = w.h;
  await h.operator.costTable({ userId: "u-op", name: "Op",
    role: "operator" }, marketingFixture("cost-table"));
  if (setUp) {
    for (const c of ["settings", "profile", "content-choice"] as const) {
      await h.ports.store.create(CLIENT, c, { ...marketingFixture(
        c === "content-choice" ? c : `client-${c}`), client: CLIENT } as never);
    }
    await h.openClient(CLIENT, { userId: "u-owner", name: "Owner",
      role: "client-owner" });
  }
  const put = async (c: never, rec: object) => expect(await h.ports.store
    .create(CLIENT, c, rec as never)).toMatchObject({ ok: true });
  const task = { ...marketingFixture("task"), client: CLIENT,
    builtFrom: [], state: "queued" };
  await put("task" as never, { ...task, id: ASKER,
    period: "2026-12-20-31d", state: "blocked",
    blockedReason: "consult", blockedAt: AT });
  await put("consult" as never, { id: "talk-1", client: CLIENT, n: 1,
    channel: "consult", asker: "copywriter", to: "creative-director",
    askerTask: ASKER, consultTask: ASKED, question: "Warm?",
    state: "open", askedAt: AT,
    turns: [{ by: "copywriter", kind: "ask", text: "Warm?", at: AT }] });
  await put("task" as never, { ...task, id: ASKED, key: "talk-1",
    agent: "creative-director", artifact: "consult", step: "start",
    period: TODAY });
  const stop = new AbortController();
  const loop = (async () => {
    while (!stop.signal.aborted) {
      await workRound({ db: h.db, now: h.time.ms, id: "w", slots: 2,
        handlers: h.queue.handlers, settings: h.queue.settings,
        maySpend: spendGates(h.ports.store, h.time.ms).unit });
      await new Promise((r) => setTimeout(r, 25));
    }
  })();
  const walked = await serviceHost(h, BUILD_DONE).walk({ client: CLIENT,
    period: TODAY, owner: "o", parallel: 1, maxRuns: 9,
    periodRuns: 99 } as never);
  await new Promise((r) => setTimeout(r, 500));
  stop.abort();
  await loop;
  console.log("DBG walk", JSON.stringify(walked).slice(0, 300));
  const units = (await h.db.query("select kind, state, held_reason "
    + "from queue_units where kind = 'agent-run'")).rows;
  console.log("DBG", setUp, sessions, JSON.stringify(units));
  return sessions;
}

describe("a paid order's talk", () => {
  it("runs with no set-up", async () => {
    expect(await ran(false)).toBeGreaterThan(0);
  }, 240_000);
  it("runs with the set-up done and no month planned", async () => {
    expect(await ran(true)).toBeGreaterThan(0);
  }, 240_000);
});
