// A social order whose still waits for the client's own photo, through
// the real step loop, the file watch and the order rules: one reminder a
// day naming the file, and the close on the day of every other wait.
import { describe, expect, it } from "vitest";
import {
  combineWatches, runOrderRules,
} from "@payroll/marketing-site-deploy";
import {
  rig, say, walk,
} from "../../marketing/tests/marketing/services/still-kit";
import { CLIENT } from "../../marketing/tests/marketing/services/m2a-kit";
import { clientFileWatch } from "../src/client-file-watch";

const HOUR = 3_600_000;

function memory() {
  const rows = new Map<string, unknown>();
  return { rows,
    get: async (c: string, k: string) => rows.get(`${c} ${k}`) ?? null,
    put: async (c: string, k: string, v: unknown) => {
      rows.set(`${c} ${k}`, v);
    },
    list: async () => [] };
}

describe("an order waiting for the client's own photo", () => {
  it("is reminded daily by the file's name, then closed on day 30",
    async () => {
      const r = await rig(2);
      await walk(r);
      const records = memory();
      const store = r.ports.store;
      for (const [kind, record] of [["client-file", { client: CLIENT,
        number: "C-0001", strict: false,
        createdAt: "2026-12-01T09:00:00Z" }], ["job", { client: CLIENT,
        number: "C-0001-J001", n: 1, kind: "website", title: "Social",
        order: "order-1", openedBy: { kind: "system", id: "test" },
        openedAt: "2026-12-01T09:00:00Z" }]] as const) {
        const made = await store.create(CLIENT, kind, record as never);
        if (!made.ok && made.code !== "exists") {
          throw new Error(made.message);
        }
      }
      const watch = combineWatches([clientFileWatch(store)]);
      const [first] = await watch.facts(CLIENT);
      expect(first).toMatchObject({ waiting: true, paid: true });
      const start = Date.parse(first!.waitingSince);
      let hour = 24;
      const now = () => new Date(start + hour * HOUR).toISOString();
      const run = () => runOrderRules({ store, now } as never, CLIENT,
        watch, records as never);
      const sent = async (reason: string) => {
        const got = await store.list(CLIENT, "client-message");
        return (got.ok ? got.records.map((x) => x.record as {
          reason: string; text: { en: string } }) : [])
          .filter((m) => m.reason === reason);
      };
      for (; hour < 30 * 24; hour++) await run();
      const nudges = await sent("client-reminder");
      expect(nudges).toHaveLength(29);
      expect(nudges[0]!.text.en)
        .toContain("send us your file photo-002.jpg");
      expect(await sent("order-closed")).toEqual([]);
      await run();
      const closed = await sent("order-closed");
      expect(closed).toHaveLength(1);
      expect(closed[0]!.text.en).toContain("send us your file photo-002.jpg");
      expect(await watch.facts(CLIENT)).toEqual([]);
      say(`no photo: ${nudges.length} daily reminders, then closed: `
        + closed[0]!.text.en);
    }, 600_000);
});
