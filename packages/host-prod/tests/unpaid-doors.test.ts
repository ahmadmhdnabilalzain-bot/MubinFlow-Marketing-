// LEDGER 5dw: before payment every service, model call, picture and paid
// tool waits for that order's own payment. For each of the five services
// an unpaid order with a full list goes through every door of the host:
// no call, nothing made. After the payment event the first step runs.
import { describe, expect, it } from "vitest";
import {
  count, everyDoor, filesMade, made, unpaid, walk,
} from "./unpaid-doors-kit";
import { CLIENT } from "./kit";

describe("an unpaid order with a full list starts no work", () => {
  it.each(["website", "organic-social", "logo-identity", "paid-social",
    "search-optimisation"])("%s: none before payment, then the first step",
    async (service) => {
      const w = await unpaid(service);
      const documents = await count(w, "document");
      const { kinds, walked } = await everyDoor(w);
      // the run's record, read into lab/unpaid-doors (4kg)
      const say = (when: string, x: object) => console.log(`RUN ${service} `
        + `${when} ${JSON.stringify(x)}`);
      say("unpaid", { ...made, queueKinds: kinds.length,
        agentRuns: await count(w, "agent-run"),
        heldForPayment: walked.ok ? walked.walk.stopped.filter((s) =>
          s.why.startsWith("payment")).length : -1 });
      expect(walked.ok && walked.walk.ran).toEqual([]);
      expect(made).toEqual({ model: 0, fetch: 0, steps: [] });
      expect(await count(w, "agent-run")).toBe(0);
      expect(await count(w, "document")).toBe(documents);
      expect(filesMade(w)).toEqual([]);

      expect((await w.s.callback(w.ev.body, w.ev.signature)).ok).toBe(true);
      for (let i = 0; i < 4; i += 1) await w.round();
      expect((await w.s.book.order(CLIENT, w.order))?.state).toBe("paid");
      const after = await walk(w, "paid");
      expect(after.ok && after.walk.ran.length).toBeGreaterThan(0);
      expect(made.model).toBeGreaterThan(0);
      say("paid", { ...made, ran: after.ok
        ? after.walk.ran.map((x) => x.artifact) : [] });
      await w.h.close();
    }, 120_000);
});
