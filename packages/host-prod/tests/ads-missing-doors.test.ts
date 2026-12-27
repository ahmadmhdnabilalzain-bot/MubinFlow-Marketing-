// A paid promise whose door this server lacks is not sold.
import { describe, expect, it } from "vitest";
import { adsFormGate } from "../src/ads-checkout";
import { adsDoorRow, adsUnread } from "../src/ads-missing-doors";
import { adsFormStore } from "../src/ads-form";
import { adsDoorsOf } from "../src";
import { CLIENT, freshDb, host } from "./kit";
import { joinReplyDoors } from "./reply-doors-kit";

const FIELDS = { platforms: [{ platform: "meta", adAccount: null }],
  goal: "enquiries", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 3000, tier: null, accounts: { "meta-page": "yes" },
  destination: { kind: "instant-form", pageId: "100200300",
    formId: "400500600", link: "https://bakery.example/enquire" } };
const ORDER = { id: "o1", service: "paid-social" };

async function till(joined: boolean) {
  const h = await host(await freshDb());
  if (joined) await joinReplyDoors(h); else await adsDoorsOf(h);
  await adsFormStore(h.db, h.time.iso).save(CLIENT, ORDER.id, FIELDS);
  return adsFormGate(h).readyToPay(CLIENT, ORDER);
}

describe("the till and the comment doors", () => {
  it("names the promise it cannot keep, and takes nothing", async () => {
    expect(await till(false)).toContain("comments and messages under ads "
      + "on Meta cannot be read on this server");
  });
  it("says nothing of doors where the server can read", async () => {
    expect(await till(true) ?? "").not.toContain("cannot be read");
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
