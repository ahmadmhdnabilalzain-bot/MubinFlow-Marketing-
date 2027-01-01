// The host's own timer asks a silent talk again with no order walking
// the client: one asking, of the silent side, and nothing is made.
import { describe, expect, it } from "vitest";
import {
  marketingTalkCalled, marketingTalkCallEnded, marketingTalkOpen,
  marketingTalkUnheard,
} from "@payroll/engine/marketing";
import { marketingFixture } from "@payroll/marketing/marketing";
import { talksWakeStep } from "../src/talks-wake-step";
import { freshDb, hand, host, CLIENT, START } from "./kit";

async function world() {
  const now = hand();
  const h = await host(await freshDb(), { now });
  await h.operator.costTable({ userId: "u-op", name: "Op",
    role: "operator" }, marketingFixture("cost-table"));
  for (const c of ["period-budget", "profile"] as const) {
    const name = c === "profile" ? "client-profile" : c;
    await h.ports.store.create(CLIENT, c,
      { ...marketingFixture(name), client: CLIENT } as never);
  }
  await h.openClient(CLIENT, { userId: "u-owner", name: "Owner",
    role: "client-owner" });
  let t = marketingTalkOpen({ id: "talk-1", client: CLIENT, n: 1,
    channel: "consult", opener: "copywriter", to: "creative-director",
    askerTask: "a1", consultTask: "c1", question: "Which offer?" }, START);
  // the seat was called and gave nothing
  t = marketingTalkCallEnded(marketingTalkUnheard(marketingTalkCalled(t,
    t.to, "yes", START), t.to, START), t.to, "silent");
  const made = await h.ports.store.create(CLIENT, "consult", t);
  expect(made).toMatchObject({ ok: true });
  const seen = async () => {
    const l = await h.ports.store.list(CLIENT, "consult");
    const tasks = await h.ports.store.list(CLIENT, "task");
    if (!l.ok || !tasks.ok) throw new Error("not read");
    // the calls made since the silent one: a wake files no turn
    return { asked: (l.records[0]!.record.calls ?? []).length - 1,
    tasks: tasks.records.map((r) => r.record) };
  };
  return { h, now, seen, run: () => talksWakeStep(h).run() };
}

describe("the timer's talk pass", () => {
  it("does nothing before the ten minutes", async () => {
    const w = await world();
    await w.run();
    expect(await w.seen()).toMatchObject({ asked: 0, tasks: [] });
  });
  it("asks the silent side once after them, and not again at once",
    async () => {
      const w = await world();
      w.now.add(11 * 60_000);
      await w.run();
      await w.run();
      const got = await w.seen();
      expect(got.asked).toBe(1);
      expect(got.tasks.map((t) => [t.agent, t.artifact]))
        .toEqual([["creative-director", "consult"]]);
    });
});
