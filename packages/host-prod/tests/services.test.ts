import { describe, expect, it } from "vitest";
import { getUnit, workRound } from "@payroll/marketing-queue";
import { hostServices } from "../src";
import { CLIENT, freshDb, host } from "./kit";

describe("the product's services over the built host", () => {
  it("are one composition: every service, sign-up and the tools",
    async () => {
      const h = await host(await freshDb());
      const s = hostServices(h);
      for (const k of ["queue", "plan", "billing", "setup", "intake",
        "changes", "switches", "meter", "orchestrator", "figures",
        "signup", "tools", "openClient"] as const) {
        expect(s[k], k).toBeDefined();
      }
      const world = await s.signup();
      expect(world.provider).toBe("scripted"); // key only, no webhook secret
      expect(await world.studyFee()).toBeNull();
      expect(await s.signup()).toBe(world);
      await h.close();
    });
  it("applies a payment call-back as a unit, once the service is up",
    async () => {
      const db = await freshDb();
      const h = await host(db);
      const run = async () => {
        const u = await h.queue.enqueue({ client: CLIENT,
          kind: "payment-callback", key: `cb:${Math.random()}`,
          payload: { body: "{}", signature: "bad" } });
        await workRound({ db, now: () => Date.now(), handlers:
          h.queue.handlers, id: "w", slots: 1, settings:
          h.queue.settings });
        return (await getUnit(db, u.unit.id))!;
      };
      const before = await run();
      expect(before.lastCause).toContain("no sign-up service");
      await hostServices(h).signup();
      const after = await run();
      expect(after.state).toBe("failed");
      expect(after.lastCause).not.toContain("no sign-up service");
      await h.close();
    });
});
