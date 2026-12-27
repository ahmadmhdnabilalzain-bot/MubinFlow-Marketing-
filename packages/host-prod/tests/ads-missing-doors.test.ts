// A promise whose door this server lacks is said by name: in the line
// read before going live, and on the team's row. No order is refused.
import { describe, expect, it } from "vitest";
import { ADS_WIRED_DOORS } from "../src/ads-accounts";
import {
  adsDoorRow, adsGoingLive, adsUnread,
} from "../src/ads-missing-doors";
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
