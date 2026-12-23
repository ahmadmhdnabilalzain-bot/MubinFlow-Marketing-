import { describe, expect, it } from "vitest";
import { LEASE_MS, oneAtATime, tickWatchStep } from "../src/tick-lease";
import { freshDb, hand, host } from "./kit";

// Review of the tick lease: a holder that lost it must not free the next
// holder's, and a tick that never ends must not stay silent for ever.
const TEAM = { MARKETING_OPERATIONS_EMAIL: "team@example.test" };
const NIGHT = Date.UTC(2026, 11, 7, 23);
const pause = () => new Promise((r) => setTimeout(r, 200));

async function world() {
  const db = await freshDb(), clock = hand(NIGHT);
  const a = await host(db, { now: clock });
  const b = await host(db, { now: clock, migrate: false });
  return { clock, a, b };
}

function hung(run: ReturnType<typeof oneAtATime>) {
  let end = () => undefined as void;
  const done = run(() => new Promise<void>((ok) => { end = ok; }));
  return { done, end: () => end() };
}

describe("the service tick lease, reviewed", () => {
  it("a stalled holder that ends leaves the new holder's lease",
    async () => {
      const w = await world();
      const a = hung(oneAtATime(w.a, "a"));
      await pause();
      w.clock.add(LEASE_MS + 1);
      const b = hung(oneAtATime(w.b, "b"));
      await pause();
      a.end();
      await a.done;
      expect(await oneAtATime(w.a, "c")(async () => "c")).toBeNull();
      b.end();
      await b.done;
    });

  it("tells the team about a tick that has run for hours", async () => {
    const w = await world();
    const watch = tickWatchStep(w.a, TEAM);
    await watch.run();
    const a = hung(oneAtATime(w.a, "a"));
    await pause();
    w.clock.add(3 * 3_600_000);
    // the holder still renews: the lease reads as held
    await w.a.db.query("update host_kv set value = $1 where area = 'lease' "
      + "and key = 'tick-until'",
    [`${new Date(w.clock() + LEASE_MS).toISOString()} a`]);
    expect(await watch.run()).toBe("team told");
    a.end();
    await a.done;
  });
});
