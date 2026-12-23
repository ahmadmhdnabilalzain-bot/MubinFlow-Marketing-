// The client's own silence setting (LEDGER 4ft, 4ry) holds on the
// social content order and on the scheduling order: never stays never,
// and a longer window is waited out.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src/records";
import {
  ORDERS, schedulePorts, type ScheduleDoors,
} from "../src/schedule-ports";
import { fakeZernio } from "@payroll/marketing-connect-zernio";
import { rig, stub } from "./social-order-kit";

const settings = (hours: number | null) => ({ get: async (_c: string,
  col: string) => col === "settings"
  ? { ok: true, record: { silenceApprovesAfterHours: hours } }
  : { ok: false } });

function order(hours: number | null) {
  const r = rig(stub());
  (r.e as unknown as { host: { ports: { store: { get: unknown } } } })
    .host.ports.store.get = settings(hours).get;
  return r;
}

const statuses = async (r: ReturnType<typeof rig>) =>
  (await r.state())!.pieces.map((p: { status: string }) => p.status);

describe("the content order and the client's silence setting", () => {
  it("never: no piece is approved by silence", async () => {
    const r = order(null);
    await r.tick(); r.hours(500); await r.tick();
    expect(await statuses(r)).toEqual(["waiting", "waiting", "waiting"]);
  });
  it("a longer window is waited out, then approves", async () => {
    const r = order(72);
    await r.tick(); r.hours(71); await r.tick();
    expect(await statuses(r)).toEqual(["waiting", "waiting", "waiting"]);
    r.hours(2); await r.tick();
    expect(await statuses(r))
      .toEqual(["approved", "approved", "approved"]);
  });
});

describe("the scheduling order and the client's silence setting", () => {
  it("reads the setting the client made", async () => {
    const records = memoryRecords();
    await records.put(ORDERS, "demo-bakery/o1",
      { contentOrder: "s1", platforms: ["instagram"], profileId: "p1",
        campaign: false, periodStart: "2026-12-01", periodDays: 30 });
    const d = { records, now: () => "2026-12-21T08:00:00.000Z",
      http: fakeZernio([]).http,
      settings: { agencyAccountIds: [], zernio: { keySecret: "k",
        redirectUrl: "https://app.example/linked", live: false } },
      secrets: { get: async () => "x" },
      socialFacts: async () => ({ regulated: false }),
      maySpend: async () => ({ ok: true }), enqueue: async () => {},
      ports: { store: settings(null) } } as unknown as ScheduleDoors;
    const cfg = await (await schedulePorts(d)).config("demo-bakery", "o1");
    expect(cfg.silenceHours).toBe("never");
  });
});
