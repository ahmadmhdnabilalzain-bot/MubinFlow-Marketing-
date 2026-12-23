// The whole chain on a real queue (PGlite) and fakes: the order's clock
// puts a post unit in the queue, a worker holds it (the spend rule asked
// first), the handler sends it to the client's own account, and the next
// tick takes the result into the order.
import { describe, expect, it } from "vitest";
import { fakeZernio } from "../../connect-zernio/src";
import {
  enqueue, getUnit, POST_KIND, POST_QUEUE_SETTINGS, releaseHeld, workRound,
} from "../src";
import { memoryRecords } from "../../worker-service/src/records";
import { SERVICE_DEFAULTS } from "../../worker-service/src/settings";
import { ORDERS, schedulePorts } from "../../worker-service/src/schedule-ports";
import { postHandler } from "../../worker-service/src/schedule-post-handler";
import { scheduleOrderJobs } from "../../worker-service/src/schedule-order";
import { freshQueue, hand } from "./kit";
import { clientRecords } from "../../worker-service/tests/client-records";

const NOW = "2026-12-21T06:00:00Z";
const UNIT = "post-demo-co-o1-a-0";
const ACC = [{ accountId: "ig1", platform: "instagram", username: "b",
  profileId: "p1", ads: false }];

describe("the scheduling chain on the real queue", () => {
  it("unpaid holds the unit; paid posts once, to the client's account",
    async () => {
      const db = await freshQueue(), clock = hand(Date.parse(NOW));
      const records = memoryRecords(), fake = fakeZernio(ACC);
      await records.put(ORDERS, "demo-co/o1", { profileId: "p1",
        platforms: ["instagram"], campaign: false, periodStart:
        "2026-12-01", periodDays: 30, contentOrder: "s1" });
      await records.put("social-form", "demo-co/s1", { platforms: [{
        platform: "instagram", handle: "" }], goal: "g", package: 1,
      answers: {} });
      await records.put("social-order", "demo-co/s1", { step: "x",
        since: NOW, pieces: [{ id: "a", kind: "post", platform: "instagram",
          day: "2026-12-23", caption: { en: "Fresh", ar: "طازج" },
          files: ["a.png"], standIn: false, status: "approved", stage:
          "first", reminded: false, revised: false, approvedBy: "client",
          shownAt: "2026-12-20T08:00:00Z" }] });
      let paid = false;
      const ports = await schedulePorts({ records, http: fake.http,
        now: () => NOW, settings: { agencyAccountIds: ["ours1"], zernio: {
          keySecret: "zernio-key", redirectUrl: "https://app.example/ok",
          live: true } }, secrets: { get: async () => "k" },
        files: { read: async () => new Uint8Array(8).fill(3) },
        socialFacts: async () => ({ regulated: false }),
        maySpend: async () => ({ ok: true }),
        enqueue: (u) => enqueue(db, clock, u) });
      const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
        ports: {}, host: { run: {}, ports: clientRecords(() => {},
          "demo-co").ports } } as never;
      const o = { db, now: clock, id: "w1", slots: 2,
        settings: POST_QUEUE_SETTINGS, handlers: { [POST_KIND]:
          postHandler(e, ports, () => NOW) },
        // the worker asks the spend rule before a unit that spends
        maySpend: async () => paid ? { ok: true as const }
          : { ok: false as const, reason: "payment: unpaid" } };
      await scheduleOrderJobs(e, ports, "demo-co", NOW);
      expect(await workRound(o)).toBe(1);
      expect(fake.posts.size).toBe(0); // unpaid: the unit was not run
      paid = true;
      expect((await getUnit(db, UNIT))?.state).toBe("held");
      expect(await releaseHeld(db, clock, UNIT)).toBe(true);
      expect(await workRound(o)).toBe(1);
      expect(fake.posts.size).toBe(1);
      await scheduleOrderJobs(e, ports, "demo-co", NOW);
      const s = await records.get<{ sent: Record<string, { postId?: string }>
      }>("schedule-order", "demo-co/o1");
      expect(s!.sent.a!.postId).toBe("post-1");
      const u = await getUnit(db, UNIT);
      expect(u?.state).toBe("done");
    });
});
