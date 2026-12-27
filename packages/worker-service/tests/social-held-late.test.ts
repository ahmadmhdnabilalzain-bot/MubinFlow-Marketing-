// A piece we hold past its date is ours, said once; the client is blamed
// for nothing and no move is counted against them.
import { expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { rig, stub } from "./social-order-kit";

it("a held piece past its date is said to be with us, once", async () => {
  const s = stub({ senior: () => ["not good enough"] });
  const k = rig(s);
  for (let n = 0; n < 80; n += 1) { await k.tick(); k.hours(12); }
  const all = (await queuedMessages(k.rec, "demo-bakery")).map((m) => m.en);
  expect(all.filter((t) => /not approved in time/.test(t))).toEqual([]);
  const late = all.filter((t) => /still with our team/.test(t));
  // forty days: every piece has passed its date, each said once
  expect(late).toHaveLength(3);
});
