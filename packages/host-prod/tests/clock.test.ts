import { afterEach, describe, expect, it } from "vitest";
import { workRound } from "@payroll/marketing-queue";
import { watchPass } from "@payroll/marketing-watch";
import {
  hostServices, migrateAll, openClient, putPasses, serviceHost, serviceJobs,
} from "../src";
import { releaseBudgetHeld } from "../src/budget";
import { marketingFixture } from "@payroll/marketing/marketing";
import { CLIENT, consents, freshDb, hand, host, post, scriptedX }
  from "./kit";

// While a host runs on an injected clock, nothing of the host's own or
// the queue's may read the machine's: every `Date.now()` and `new
// Date()` made from their sources is recorded, and there must be none.
const Real = Date;
const seen: string[] = [];
const mine = /packages\/(host-prod|queue)\/src\//;
function watch(what: string) {
  const stack = new Error().stack ?? "";
  const line = stack.split("\n").find((l) => mine.test(l));
  if (line) seen.push(`${what} at ${line.trim()}`);
}
function install() {
  class Watched extends Real {
    constructor(...a: unknown[]) {
      if (a.length === 0) watch("new Date()");
      super(...(a as [number]));
    }
    static override now() { watch("Date.now()"); return Real.now(); }
  }
  globalThis.Date = Watched as unknown as DateConstructor;
}
afterEach(() => { globalThis.Date = Real; });

const OP = { userId: "u-op", name: "Op", role: "operator" };
const OWNER = { userId: "u-ow", name: "Ow", role: "client-owner" };

describe("one clock", () => {
  it("a whole run of the host reads no clock but the injected one",
    async () => {
      const x = scriptedX();
      const db = await freshDb();
      const now = hand();
      install();
      const h = await host(db, { now, http: { x: x.http },
        sleep: async () => {} });
      await h.operator.change(OP, { multiplier: 6 });
      await h.operator.budget(OP, CLIENT, 9_000_000);
      await h.operator.costTable(OP, marketingFixture("cost-table"));
      const l: any = await h.ports.connector.link(h.capabilities.link,
        CLIENT, { platform: "x", wayIn: "operator-app", credential:
          "USER-token-1234", accountLabelData: "Bakery", consents });
      expect(l.ok).toBe(true);
      const p: any = await h.ports.connector.publish(
        h.capabilities.worker, CLIENT, { idempotencyKey: "clock-key-01",
          post: post() as never });
      expect(p.ok).toBe(true);
      await h.queue.enqueue({ client: CLIENT, kind: "daily-read",
        key: "k1", payload: { platform: "x", day: "2026-12-06" } });
      await h.queue.enqueue({ client: "host", kind: "alert-pass",
        key: "k2" });
      await putPasses(h);
      for (let i = 0; i < 3; i++) {
        await workRound({ db, now: h.time.ms, handlers: h.queue.handlers,
          id: "w", slots: 4, settings: h.queue.settings,
          budgetFallback: h.config.queue.dailyBudgetMicros });
      }
      await watchPass({ port: h.alerts.port, book: h.alerts.book,
        notifiers: h.alerts.notifiers, now: h.time.iso });
      await releaseBudgetHeld(h);
      await h.alerts.port.read(h.time.iso());
      const jobs = serviceJobs(h);
      await jobs.startTrendWatch(CLIENT, "2026-12-07");
      await jobs.refreshRivals(CLIENT, "2026-Q4");
      await serviceHost(h).runDue!();
      const s = hostServices(h);
      await s.signup();
      await openClient(h, CLIENT, OWNER);
      await h.ports.audit.list("operator");
      globalThis.Date = Real;
      expect(seen).toEqual([]);
      await h.close();
    }, 60_000);
  it("the guard sees a read of the machine's clock (a control)",
    async () => {
      const db = await freshDb();
      install();
      await migrateAll(db); // the command line's way: no clock injected
      globalThis.Date = Real;
      expect(seen.some((x) => x.includes("migrate.ts"))).toBe(true);
      seen.length = 0;
    });
});
