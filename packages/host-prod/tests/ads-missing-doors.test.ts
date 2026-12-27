// A promise whose door this server lacks is said by name: in the line
// read before going live, and on the team's row. No order is refused.
import {
  ADS_ORDER_STATE, type AdsPorts,
} from "@payroll/marketing-worker-service";
import { describe, expect, it, vi } from "vitest";
import { ADS_WIRED_DOORS } from "../src/ads-accounts";
import {
  adsDoorRow, adsGoingLive, adsUnread,
} from "../src/ads-missing-doors";
import { repliesStep } from "../src/ads-replies-door";
import { pgRecords } from "../src/kv";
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

describe("a running order with no door", () => {
  it("has one open row naming the promise, closed once it reads", async () => {
    const h = await host(await freshDb());
    const rows = async () => {
      const l = await h.ports.store.list(CLIENT, "alarm",
        (a) => a.subject.startsWith("ads-door ") && !a.closedAt);
      return l.ok ? l.records.map((x) => x.record.figures) : [];
    };
    const at = h.time.iso();
    await adsDoorRow(h.ports.store, CLIENT, "o1", ["meta"], at);
    await adsDoorRow(h.ports.store, CLIENT, "o1", ["meta"], at);
    expect(await rows()).toHaveLength(1);
    expect((await rows())[0]).toContain("cannot be read on this server");
    await adsDoorRow(h.ports.store, CLIENT, "o1", [], at);
    expect(await rows()).toEqual([]);
    await adsDoorRow(h.ports.store, CLIENT, "o1", ["meta"], at);
    expect(await rows()).toHaveLength(1);
  });
});

describe("the row of an order that no longer runs", () => {
  it("closes, comes back on reopening, and holds nothing of the client's",
    async () => {
      const h = await host(await freshDb());
      vi.spyOn(h.ports.store, "operatorViewClientIds")
        .mockResolvedValue({ ok: true, clients: [CLIENT] } as never);
      let closed = false;
      const ports = { replies: {}, order: { orders: async () => ["o1"],
        config: async () => ({ closed }) } } as unknown as AdsPorts;
      const step = repliesStep(h, ports, () => ["meta"]);
      const state = (at: string) => pgRecords(h.db, h.time.iso)
        .put(ADS_ORDER_STATE, `${CLIENT}/o1`,
          { step: at, launched: {}, creatives: {} });
      const row = async () => {
        const r = await h.ports.store.get(CLIENT, "alarm",
          "talk-held/ads-door o1");
        if (!r.ok) throw new Error(r.message);
        return r.record;
      };
      const pass = async (at: string, shut = false) => {
        closed = shut;
        await state(at);
        await step.run();
        return (await row()).closedAt === undefined;
      };
      expect(await pass("running")).toBe(true);
      expect((await row()).clientWords).toBeUndefined();
      expect(await pass("money")).toBe(false);
      expect(await pass("running")).toBe(true);
      expect(await pass("running", true)).toBe(false);
      expect(await pass("running")).toBe(true);
      expect((await row()).clientWords).toBeUndefined();
    });
});
