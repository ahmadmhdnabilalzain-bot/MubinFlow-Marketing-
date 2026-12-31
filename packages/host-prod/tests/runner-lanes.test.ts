// The runner's lanes: a long step holds back the other long ones only.
// Every other step keeps its own time, stopping ends every lane, and a
// step that throws stops none.
import { describe, expect, it } from "vitest";
import { serveSteps } from "../src/runner";
import { slotOf } from "../src/runner-lease";
import type { RunnerStep } from "../src/runner-steps";
import { freshDb, hand, host } from "./kit";

const gate = () => {
  let open!: () => void;
  const shut = new Promise<void>((r) => { open = r; });
  return { shut, open };
};
const until = async (ok: () => boolean) => {
  for (let i = 0; i < 200 && !ok(); i += 1) {
    await new Promise((r) => setTimeout(r, 25));
  }
  return ok();
};
const step = (id: string, run: () => Promise<unknown>): RunnerStep =>
  ({ id, agent: "operations-manager", everyMs: 20, run });

async function start(steps: RunnerStep[]) {
  const now = hand();
  const h = await host(await freshDb(), { now });
  const stop = new AbortController();
  const said: string[] = [];
  const done = serveSteps(h, steps, stop.signal,
    { id: "r", tickMs: 10, log: (l) => said.push(l) });
  // the slots are the host's clock's: it moves so that they come round
  const clock = setInterval(() => now.add(30), 10);
  void done.finally(() => clearInterval(clock));
  return { stop, said, done };
}

describe("the runner's lanes", () => {
  it("runs the others while a long step is at work", async () => {
    const long = gate(), ran: Record<string, number> = {};
    const count = (id: string) => step(id, async () => {
      ran[id] = (ran[id] ?? 0) + 1;
    });
    const s = await start([step("jobs", () => long.shut),
      count("paid"), count("mail-outbox"), count("delivery")]);
    expect(await until(() => (ran["mail-outbox"] ?? 0) > 1
      && (ran["delivery"] ?? 0) > 1)).toBe(true);
    // the long lane walks one after another
    expect(ran["paid"]).toBeUndefined();
    long.open();
    s.stop.abort();
    await s.done;
  }, 60_000);

  it("ends every lane on stop, after the step at work", async () => {
    const long = gate();
    const s = await start([step("jobs", () => long.shut),
      step("mail-outbox", async () => undefined)]);
    let over = false;
    void s.done.then(() => { over = true; });
    s.stop.abort();
    await new Promise((r) => setTimeout(r, 100));
    expect(over).toBe(false);
    long.open();
    expect(await until(() => over)).toBe(true);
  }, 60_000);

  it("goes on in every lane after a step throws", async () => {
    let bad = 0, good = 0;
    const s = await start([step("jobs", async () => {
      bad += 1; throw new Error("no"); }),
    step("mail-outbox", async () => { good += 1; })]);
    expect(await until(() => bad > 1 && good > 1)).toBe(true);
    s.stop.abort();
    await s.done;
  }, 60_000);

  it("runs no slot twice with two runners on one database", async () => {
    const db = await freshDb(), now = hand();
    const h = await host(db, { now });
    const stop = new AbortController();
    const slots: string[] = [];
    const steps = ["jobs", "mail-outbox", "delivery"].map((id) =>
      step(id, async () => { slots.push(`${id}/${slotOf(now(), 20)}`); }));
    const both = ["a", "b"].map((id) =>
      serveSteps(h, steps, stop.signal, { id, tickMs: 5 }));
    for (let i = 0; i < 12; i += 1) {
      await new Promise((r) => setTimeout(r, 60));
      now.add(20);
    }
    stop.abort();
    await Promise.all(both);
    expect(slots.length).toBeGreaterThan(9);
    expect(new Set(slots).size).toBe(slots.length);
  }, 60_000);

});
