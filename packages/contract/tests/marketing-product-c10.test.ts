import { describe, expect, it } from "vitest";
import { MarketingMediaAsset } from "../src/marketing-product-asset";
import { MarketingPayloadBody } from "../src/marketing-product-payload";
import {
  MarketingPlatformInvoice, MarketingPlatformRead,
  marketingPlatformInvoiceKey,
} from "../src/marketing-product-platform-read";
import { MarketingRegulatedAnswer }
  from "../src/marketing-product-regulated";
import {
  MarketingClientUsers, marketingOwnerIds,
} from "../src/marketing-product-review";
import { MarketingReleaseRequestInput } from "../src/marketing-tools";
import { MARKETING_CLASS_PAYLOADS }
  from "../src/marketing-product-class-payloads";
import { withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

const ID = "0a0b0c0d-0000-4000-8000-00000000000a";
const ok = (v: unknown) => issuePath(MarketingPayloadBody, v);

describe("payload bodies for the rest", () => {
  const good = {
    campaign: { type: "campaign", spec: ID, total: "500.00" },
    audience: { type: "audience", spec: ID },
    boost: { type: "boost", post: ID, platform: "meta-ads",
      amount: "50.00", days: 7 },
    activate: { type: "activate", campaign: ID, total: "500.00" },
    "account-limit": { type: "account-limit", platform: "google-ads",
      limit: "2000.00" },
  };
  it.each(Object.entries(good))("accepts a %s body", (_t, b) => {
    expect(ok(b)).toBeNull();
  });
  it.each([
    ["a campaign with no total", { ...good.campaign, total: undefined },
      "total"],
    ["a campaign total that is not money", { ...good.campaign, total: "5" },
      "total"],
    ["a campaign spec that is not an id", { ...good.campaign, spec: "x" },
      "spec"],
    ["an audience with a field of its own", { ...good.audience, name: "x" },
      ""],
    ["an audience spec in capitals", { ...good.audience,
      spec: ID.toUpperCase() }, "spec"],
    ["a boost on a platform that is no ad platform",
      { ...good.boost, platform: "instagram" }, "platform"],
    ["a boost for no days", { ...good.boost, days: 0 }, "days"],
    ["a boost for part of a day", { ...good.boost, days: 1.5 }, "days"],
    ["a boost with no amount", { ...good.boost, amount: undefined },
      "amount"],
    ["an activation with no total", { ...good.activate, total: undefined },
      "total"],
    ["an activation naming a spec", { ...good.activate, spec: ID }, ""],
    ["a limit that is not money", { ...good["account-limit"],
      limit: "lots" }, "limit"],
    ["a limit with no platform", { ...good["account-limit"],
      platform: undefined }, "platform"],
  ])("refuses %s", (_l, v, at) => {
    expect(ok(v)).toBe(at);
  });
  it("is asked for through release_request by the classes that carry it",
    () => {
      for (const [type, body] of Object.entries(good)) {
        const cls = Object.entries(MARKETING_CLASS_PAYLOADS as unknown as
          Record<string, { payload: string }[]>)
          .find(([, l]) => l.some((p) => p.payload === type))![0];
        const amount = "10.00";
        expect(issuePath(MarketingReleaseRequestInput, { client: "c",
          action: cls, summary: "x", payload: body, amount }), type)
          .toBeNull();
      }
    });
});

describe("regulated answer without a table", () => {
  const good = product("client-profile").regulated;
  const noTable = withPath(good, "tableVersion", undefined);
  it("may leave the table version out when unsure", () => {
    expect(issuePath(MarketingRegulatedAnswer,
      withPath(withPath(noTable, "verdict", "unsure"), "value", true)))
      .toBeNull();
  });
  it.each(["regulated", "prohibited", "not-regulated"])(
    "still needs it for %s from a licence", (verdict) => {
      const v = withPath(withPath(noTable, "verdict", verdict),
        "value", verdict !== "not-regulated");
      expect(issuePath(MarketingRegulatedAnswer, v)).toBe("tableVersion");
    });
  it("needs none from another source", () => {
    expect(issuePath(MarketingRegulatedAnswer,
      withPath(noTable, "source", "client-stated"))).toBeNull();
  });
});

describe("asset removal in progress", () => {
  const good = product("media-asset");
  const REASONS = ["published", "retention-ended", "client-left",
    "platform-retention-rule"];
  it.each(REASONS)("takes %s for removing and removeBy", (reason) => {
    const a = withPath(withPath(good, "removing",
      { since: "2026-12-06T09:00:00Z", reason }), "removeBy",
      { date: "2027-01-01", reason });
    expect(issuePath(MarketingMediaAsset, a)).toBeNull();
  });
  it.each([
    ["a reason outside the list", { since: "2026-12-06T09:00:00Z",
      reason: "boredom" }, "removing.reason"],
    ["no start", { reason: "published" }, "removing.since"],
    ["a start that is a date", { since: "2026-12-06",
      reason: "published" }, "removing.since"],
    ["no reason", { since: "2026-12-06T09:00:00Z" }, "removing.reason"],
  ])("refuses removing with %s", (_l, v, at) => {
    expect(issuePath(MarketingMediaAsset, withPath(good, "removing", v)))
      .toBe(at);
  });
  it("refuses a removeBy reason outside the list", () => {
    expect(issuePath(MarketingMediaAsset, withPath(good, "removeBy",
      { date: "2027-01-01", reason: "boredom" }))).toBe("removeBy.reason");
  });
});

describe("platform read", () => {
  checkRecord("platform-read", MarketingPlatformRead, [
    ["a service outside the list", "by", "orchestrator"],
    ["an operation outside the list", "operation", "delete"],
    ["no time", "at", undefined],
    ["a platform outside the list", "platform", "myspace"],
    ["an id in capitals", "id", ID.toUpperCase()],
    ["a field of its own", "note", "x", ""],
  ]);
  it.each(["tool-host", "sync", "worker"])("takes %s", (by) => {
    expect(issuePath(MarketingPlatformRead,
      withPath(product("platform-read"), "by", by))).toBeNull();
  });
});

describe("platform invoice", () => {
  checkRecord("platform-invoice", MarketingPlatformInvoice, [
    ["no invoice id", "invoiceIdData", undefined],
    ["an invoice id with a control character", "invoiceIdData", "a\u0007"],
    ["a period that is a date", "period", "2026-11-30"],
    ["an amount that is not money", "amount", "12"],
    ["a currency in lower case", "currency", "aed"],
    ["a currency of two letters", "currency", "AE"],
    ["an issue day that is a time", "issuedOn", "2026-12-01T00:00:00Z"],
    ["no read time", "readAt", undefined],
    ["a field for the invoice id without Data", "invoiceId", "x", ""],
  ]);
  it("is keyed by platform and invoice id", () => {
    const a = product("platform-invoice") as any;
    expect(marketingPlatformInvoiceKey(a)).toBe("meta-ads/INV-2026-1234");
    expect(marketingPlatformInvoiceKey({ ...a, platform: "google-ads" }))
      .not.toBe(marketingPlatformInvoiceKey(a));
  });
});

describe("owner ids", () => {
  const users = (u: object[]) => ({ client: "sample-cafe", users: u });
  const list = users([
    { userId: "u-1", role: "client-owner" },
    { userId: "u-2", role: "client-member" },
    { userId: "u-3", role: "client-owner" },
  ]);
  it("lists the owners in order, not the members", () => {
    expect(MarketingClientUsers.safeParse(list).success).toBe(true);
    expect(marketingOwnerIds(list as any)).toEqual(["u-1", "u-3"]);
  });
  it("gives one owner, and none when there is none", () => {
    expect(marketingOwnerIds(users([
      { userId: "u-9", role: "client-owner" }] ) as any)).toEqual(["u-9"]);
    expect(marketingOwnerIds(users([
      { userId: "u-9", role: "client-member" }]) as any)).toEqual([]);
    expect(MarketingClientUsers.safeParse(users([
      { userId: "u-9", role: "client-member" }])).success).toBe(false);
  });
});
