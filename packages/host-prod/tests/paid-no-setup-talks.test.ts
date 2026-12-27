// A client who paid and has not done the set-up, on the production host:
// the order's talks still run, and a silent one is asked again.
import { describe, expect, it } from "vitest";
import {
  marketingTalkOpen, marketingTalkUnheard, marketingTalkWakeAt,
} from "@payroll/engine/marketing";
import { marketingFixture } from "@payroll/marketing/marketing";
import { BUILD_DONE, serviceHost } from "../src";
import { talksWakeStep } from "../src/talks-wake-step";
import { CLIENT } from "./kit";
import { world as social } from "./social-world";

const START = "2026-12-07T09:00:00.000Z";
const ASKER = "00000000-0000-4000-8000-00000000000a";
const ASKED = "00000000-0000-4000-8000-00000000000b";

async function world(had: "nothing" | "no-cost-table") {
  const w = await social({ pay: true, brief: false });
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
  while (!marketingTalkWakeAt(t)) {
    t = marketingTalkUnheard(t, t.to, START);
  }
  expect(await h.ports.store.create(CLIENT, "consult", t))
    .toMatchObject({ ok: true });
  expect(await h.ports.store.create(CLIENT, "task", {
    ...marketingFixture("task"), client: CLIENT, id: ASKED, key: "talk-1",
    agent: "creative-director", artifact: "consult", step: "start",
    builtFrom: [], state: "queued", period: "2026-12-01-31d" } as never))
    .toMatchObject({ ok: true });
  return { h };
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
      (w.h.time as { add?: (n: number) => void }).add?.(11 * 60_000);
      await talksWakeStep(w.h).run();
      const l = await w.h.ports.store.list(CLIENT, "consult");
      expect(l.ok && l.records[0]!.record.turns!
        .filter((x) => x.reasked).length).toBe(1);
      (w.h.time as { add?: (n: number) => void }).add?.(61 * 60_000);
      await talksWakeStep(w.h).run();
      const after = await w.h.ports.store.list(CLIENT, "consult");
      expect(after.ok && after.records[0]!.record.turns!
        .filter((x) => x.reasked).length).toBeGreaterThan(1);
    }, 60_000);
  });
