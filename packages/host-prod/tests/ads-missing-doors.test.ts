// A promise whose door this server lacks is said by name: in the line
// read before going live, and on the team's queue. No order is refused.
import {
  ADS_ORDER_STATE, ADS_ORDERS, type AdsPorts, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { marketingFigureSteps } from "@payroll/marketing/marketing";
import { describe, expect, it, vi } from "vitest";
import { adsDoorsOf } from "../src";
import { ADS_WIRED_DOORS } from "../src/ads-accounts";
import {
  adsDoorRow, adsGoingLive, adsUnread,
} from "../src/ads-missing-doors";
import { repliesStep } from "../src/ads-replies-door";
import { pgRecords } from "../src/kv";
import { serviceHost } from "../src/service-host";
import { decideMatters } from "../src/team-decide";
import { listQueue, takeItem } from "../src/team-queue";
import { CLIENT, freshDb, host } from "./kit";

const door = {};

describe("the line read before going live", () => {
  it("names each promised platform without a wired door", () => {
    expect(adsGoingLive(ADS_WIRED_DOORS)).toContain("comments and messages "
      + "under ads on Meta, TikTok, Google, LinkedIn, X cannot be read");
    expect(adsGoingLive({ meta: door, tiktok: door, google: door,
      linkedin: door })).toContain("under ads on X cannot");
  });
  it("is silent once every one is wired", () => {
    expect(adsGoingLive({ meta: door, tiktok: door, google: door,
      linkedin: door, x: door })).toBeNull();
  });
  it("promises nothing for a platform with no comments", () => {
    expect(adsUnread({}, ["youtube", "snapchat", "reddit"])).toEqual([]);
    expect(adsUnread({}, ["meta", "youtube"])).toEqual(["meta"]);
  });
});

const open = async (rec: ServiceRecords) => (await listQueue(rec))
  .filter((i) => i.kind === "ads-door" && i.state !== "released");

describe("a running order with no door", () => {
  it("is on the team's queue while it runs, and only then", async () => {
    const h = await host(await freshDb());
    const rec = pgRecords(h.db, h.time.iso);
    vi.spyOn(h.ports.store, "operatorViewClientIds")
      .mockResolvedValue({ ok: true, clients: [CLIENT] } as never);
    let closed = false;
    const ports = { replies: {}, order: { orders: async () => ["o1"],
      config: async () => ({ closed }) } } as unknown as AdsPorts;
    const step = repliesStep(h, ports, () => ["meta"]);
    const pass = async (at: string, shut = false) => {
      closed = shut;
      await rec.put(ADS_ORDER_STATE, `${CLIENT}/o1`,
        { step: at, launched: {}, creatives: {} });
      await step.run();
      return open(rec);
    };
    const [item, ...more] = await pass("running");
    expect(more).toEqual([]);
    expect(item).toMatchObject({ client: CLIENT, order: "o1",
      state: "open" });
    expect(item!.reasons.join(" ")).toContain("cannot be read");
    expect(await pass("running")).toEqual([item]);
    expect(await pass("money")).toEqual([]);
    expect(await pass("running")).toHaveLength(1);
    expect(await pass("running", true)).toEqual([]);
    expect(await pass("running")).toHaveLength(1);
    const alarms = await h.ports.store.list(CLIENT, "alarm");
    expect(alarms.ok && alarms.records).toEqual([]);
  });
  it("stays the same matter, still taken, as platforms change",
    async () => {
      const h = await host(await freshDb());
      const rec = pgRecords(h.db, h.time.iso);
      await adsDoorRow(rec, CLIENT, "o1", ["meta"], "2026-12-01T09:00:00Z");
      const [was] = await open(rec);
      await takeItem(rec, was!.id, { id: "u1", name: "U" },
        "2026-12-01T10:00:00Z", was!.at);
      await adsDoorRow(rec, CLIENT, "o1", ["meta", "tiktok"],
        "2026-12-01T11:00:00Z");
      const [now] = await open(rec);
      expect(now).toMatchObject({ id: was!.id, at: was!.at,
        state: "taken", takenBy: { id: "u1" } });
      expect(now!.reasons.join(" ")).toContain("Meta, TikTok");
    });
  it("is a person's: no seat is asked and no client is told", async () => {
    const h = await host(await freshDb());
    const rec = pgRecords(h.db, h.time.iso);
    await adsDoorRow(rec, CLIENT, "o1", ["meta"], h.time.iso());
    const ask = vi.fn(async () => ({ text: "" }));
    const seat = async () => ask;
    expect(await decideMatters({ records: rec, at: h.time.iso(), seat,
      host: serviceHost(h), store: h.ports.store,
      retry: () => false, owner: async () => undefined })).toEqual([]);
    expect(ask).not.toHaveBeenCalled();
    expect(await open(rec)).toMatchObject([{ state: "open" }]);
  });
});

describe("the real pass and the figures sweep", () => {
  it("files it for the team and gives no agent a task", async () => {
    const h = await host(await freshDb());
    const rec = pgRecords(h.db, h.time.iso);
    vi.spyOn(h.ports.store, "operatorViewClientIds")
      .mockResolvedValue({ ok: true, clients: [CLIENT] } as never);
    await rec.put(ADS_ORDERS, `${CLIENT}/o1`, { paidAt: h.time.iso() });
    await rec.put(ADS_ORDER_STATE, `${CLIENT}/o1`, { step: "running",
      launched: { meta: { at: h.time.iso() } }, creatives: {} });
    await (await adsDoorsOf(h)).step.run();
    expect(await open(rec)).toMatchObject([{ order: "o1" }]);
    expect(await marketingFigureSteps(h.ports.store, CLIENT, "2026-12",
      h.time.iso())).toEqual([]);
  });
});
