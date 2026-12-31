// A client who paid and has not done the set-up, on the production host:
// the order's talks still run, and a silent one is asked again.
import { describe, expect, it } from "vitest";
import {
  marketingTalkCalled, marketingTalkCallEnded, marketingTalkOpen,
  marketingTalkUnheard,
} from "@payroll/engine/marketing";
import { marketingFixture } from "@payroll/marketing/marketing";
import { BUILD_DONE, serviceHost } from "../src";
import { talksWakeStep } from "../src/talks-wake-step";
import { CLIENT, hand } from "./kit";
import { world as social } from "./social-world";

const START = "2026-12-07T09:00:00.000Z";
const ASKER = "00000000-0000-4000-8000-00000000000a";
const ASKED = "00000000-0000-4000-8000-00000000000b";

async function world(had: "nothing" | "no-cost-table") {
  const clock = hand();
  const w = await social({ pay: true, brief: false,
    deps: { now: clock } });
  const h = w.h;
  if (had === "no-cost-table") {
    for (const c of ["period-budget", "profile"] as const) {
      const name = c === "profile" ? "client-profile" : c;
      await h.ports.store.create(CLIENT, c,
        { ...marketingFixture(name), client: CLIENT } as never);
    }
    await h.openClient(CLIENT, { userId: "u-owner", name: "Owner",
      role: "client-owner" });
  }
  let t = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel: "consult", opener: "copywriter", to: "creative-director",
    askerTask: ASKER, consultTask: ASKED, question: "Which offer?" },
  START);
  // the seat was called and gave nothing
  t = marketingTalkCallEnded(marketingTalkUnheard(marketingTalkCalled(t,
    t.to, "yes", START), t.to, START), t.to, "silent");
  expect(await h.ports.store.create(CLIENT, "consult", t))
    .toMatchObject({ ok: true });
  expect(await h.ports.store.create(CLIENT, "task", {
    ...marketingFixture("task"), client: CLIENT, id: ASKED, key: "talk-1",
    agent: "creative-director", artifact: "consult", step: "start",
    builtFrom: [], state: "queued", period: "2026-12-01-31d" } as never))
    .toMatchObject({ ok: true });
  return { h, clock };
}

describe.each(["nothing", "no-cost-table"] as const)(
  "paid, with %s", (had) => {
    it("says why no month runs, its talks walked", async () => {
      const w = await world(had);
      const r = await serviceHost(w.h, BUILD_DONE).walk({ client: CLIENT,
        period: "2026-12-01-31d", owner: "o", parallel: 1, maxRuns: 9,
        periodRuns: 99 } as never);
      expect(r).toMatchObject({ ok: false });
      expect((r as { message: string }).message)
        .toMatch(had === "nothing" ? /not opened/ : /not priced/);
    }, 60_000);
    it("asks a silent side again", async () => {
      const w = await world(had);
      w.clock.add(11 * 60_000);
      await talksWakeStep(w.h).run();
      // a wake files no turn of its own: the seat's call is the record
      const calls = async () => {
        const l = await w.h.ports.store.list(CLIENT, "consult");
        if (!l.ok) throw new Error(l.message);
        return (l.records[0]!.record.calls ?? [])
          .filter((c) => c.by === "creative-director").length;
      };
      const first = await calls();
      expect(first).toBe(2);
      w.clock.add(61 * 60_000);
      await talksWakeStep(w.h).run();
      expect(await calls()).toBe(3);
    }, 60_000);
  });
