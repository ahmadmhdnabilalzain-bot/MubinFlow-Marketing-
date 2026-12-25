// A new client signs up, answers, confirms, the brief task runs, the
// client says yes, and payment is ASKED: for every service, and for two
// orders of one client at once. No filed fixture brief.
import { describe, expect, it } from "vitest";
import { approveWaiting, askPay, orderedBy } from "./signed-client";
import { signedChat, walkBrief } from "./signed-intake";

const SERVICES = ["website", "logo-identity", "organic-social",
  "search-optimisation", "paid-social"] as const;

describe("the brief the agents write is found, and payment is asked", () => {
  it.each(SERVICES)("%s", async (service) => {
    const { w, client, order } = await orderedBy(service);
    expect((await askPay(w, client, order)).ok).toBe(false);
    const first = await walkBrief(w, client);
    expect(first.problems).toEqual([]);
    expect(await approveWaiting(w, client)).toBe(1);
    const asked = await askPay(w, client, order);
    expect(asked.ok, JSON.stringify(asked)).toBe(true);
    await w.h.close();
  }, 120_000);

  it("two orders at once: a brief each, payment asked for each",
    async () => {
      const one = await orderedBy("organic-social");
      const { w, client } = one;
      const two = await w.s.flow.choose(client, "standard",
        { start: "2026-12-20", days: 45 }, "search-optimisation");
      if (!two.ok) throw new Error(two.message);
      await signedChat(w, client, two.order.id, "search-optimisation");
      const walked = await walkBrief(w, client);
      expect(walked.problems).toEqual([]);
      const read = [...walked.seen.values()].map((o: any) =>
        o.signed.service).sort();
      expect(read).toEqual(["organic-social", "search-optimisation"]);
      expect(await approveWaiting(w, client)).toBe(2);
      for (const order of [one.order, two.order.id]) {
        const asked = await askPay(w, client, order);
        expect(asked.ok, JSON.stringify(asked)).toBe(true);
      }
      await w.h.close();
    }, 120_000);
});
