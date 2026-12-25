# Join step: the click cap on the one door over held talks

Delete this file in the join that does it. Run against claude/w-talks-d
3e0cc9c1b5, where the door is; this base has none of it.

1. In `packages/host-prod/src/ads-doors.ts`, beside `capSeat`:

```ts
    capDoor: {
      held: (c, t, f, at) => marketingTalkHeldAlarm(h.ports.store, c, t,
        f, at, "ads"),
      released: (c, t) => marketingTalkReleased(h.ports.store, c, t),
    },
```

   Both come from `@payroll/marketing/marketing`.
2. Save the test below as
   `packages/worker-service/tests/ads-cap-door.test.ts` (it passed on
   that head with this branch's `ads-cap-talk.ts` and `ads-bid.ts`).

```ts
// The click-cap talk through the real door over held talks.
import { describe, expect, it, vi } from "vitest";
import {
  marketingTalkHeldAlarm, marketingTalkReleased,
} from "@payroll/marketing/marketing";
import { answerAlarm } from "../src";
import { confirmCaps } from "../src/ads-cap-talk";
import { C, ORDER, rig, at } from "./ads-kit";

describe("a held click-cap talk at D's door", () => {
  it("three throws, held, answered, asked anew, confirmed", async () => {
    const r = rig();
    const store = (r.e as never as { host: { ports: { store: any } } })
      .host.ports.store;
    let down = true;
    const capSeat = vi.fn(async () => {
      if (down) throw new Error("service down");
      return { yes: true, words: "I accept it." };
    });
    const state = { bids: { youtube: { key: "k", mark: "", tries: 1 } } };
    const plan = () => ({ id: "p", platforms: [{ platform: "youtube",
      dailyAed: 19, days: 30, bid: { aed: 1, why: "local" } }] });
    const pass = (h: number) => {
      const p = plan();
      const run = { client: C, order: ORDER, at: at(h), s: state, e: r.e,
        p: { capSeat, capDoor: {
          held: (c: string, t: never, f: string, now: string) =>
            marketingTalkHeldAlarm(store, c, t, f, now, "ads"),
          released: (c: string, t: never) =>
            marketingTalkReleased(store, c, t) } } };
      return confirmCaps(run as never, p as never).then(() => p);
    };
    for (const h of [0, 1, 2]) {
      await expect(pass(h)).rejects.toThrow("service down");
    }
    await expect(pass(3)).rejects.toThrow("asked 3 times");
    expect(capSeat).toHaveBeenCalledTimes(3);
    const l = await store.list(C, "alarm");
    expect(l.records).toHaveLength(1);
    const alarm = l.records[0].record;
    expect(alarm).toMatchObject({ kind: "talk-held", shelf: "ads" });
    down = false;
    expect(await answerAlarm({ store, now: async () => at(4) } as never, C,
      "talk-held", alarm.subject, { kind: "action",
        words: "The service is back; ask again." })).toBe(true);
    expect((await pass(5)).platforms[0]!.bid.aed).toBe(1);
    expect(capSeat).toHaveBeenCalledTimes(4);
  });
});
```
