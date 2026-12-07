// Secrets stay in their place: no token or key is in any address, any
// answer, any record or the ledger; capability records are valid and
// say what is and is not offered.
import { describe, expect, it } from "vitest";
import { MarketingCapability } from "@payroll/contract";
import {
  ACCESS, APP_SECRET, at, CLIENT, json, linked, LOC, mkPost, REFRESH,
  V4,
} from "./kit";

const echo = (u: string) => json(400, { error: { code: 400, status:
  "INVALID_ARGUMENT", message: `echo ${u}` } });

describe("secrets", () => {
  it("are absent from every address, answer, record and ledger entry",
    async () => {
      const x = await linked([
        at("POST", V4, `${LOC}/localPosts`, () => json(200, { name:
          `${LOC}/localPosts/p1`, state: "LIVE" })),
        at("GET", V4, `${LOC}/reviews`, () => echo(`${ACCESS} ${REFRESH} `
          + `${APP_SECRET}`)),
      ]);
      const answers: unknown[] = [];
      answers.push(await x.publish(mkPost("image", ["a.jpg"], "Hi.")));
      answers.push(await x.r.connector.listConversations(CLIENT,
        "google-business-profile"));
      answers.push(await x.r.connector.accountState(CLIENT,
        "google-business-profile"));
      const rec = await x.r.host.ports.store.get(CLIENT, "connection",
        "google-business-profile");
      const everything = JSON.stringify([answers, rec,
        x.r.ledger.puts]);
      for (const s of [ACCESS, REFRESH, APP_SECRET]) {
        expect(everything).not.toContain(s);
        for (const q of x.r.seen) expect(q.url).not.toContain(s);
      }
      expect(everything).toContain("[secret]");
      const withToken = x.r.seen.filter((q) => q.headers.authorization);
      expect(withToken.length).toBeGreaterThan(3);
      for (const q of withToken) {
        expect(q.headers.authorization).toBe(`Bearer ${ACCESS}`);
      }
    });
  it("the refresh token is read from the sealed value, not a record",
    async () => {
      const x = await linked([]);
      const rec: any = await x.r.host.ports.store.get(CLIENT, "connection",
        "google-business-profile");
      expect(Object.keys(rec.record).sort()).toEqual(["accountLabelData",
        "client", "consents", "platform", "secretRef", "state",
        "updatedAt", "wayIn"]);
    });
});

describe("capabilities", () => {
  it("are valid records that name a page and the day it was read",
    async () => {
      const x = await linked([]);
      const c: any = await x.r.connector.capabilities(CLIENT,
        "google-business-profile");
      expect(c.ok).toBe(true);
      for (const r of c.capabilities) {
        expect(MarketingCapability.safeParse(r).success).toBe(true);
      }
      const on = (op: string) => c.capabilities.filter((r: any) =>
        r.operation === op);
      expect(on("publish").filter((r: any) => r.contentKind)
        .map((r: any) => r.contentKind).sort()).toEqual([
        "image", "short-video", "text"]);
      // the account's own quota (10 edits a minute for each profile)
      expect(on("publish").find((r: any) => r.placement
        === "each-profile").quota).toEqual({ amount: 10, per: "minute",
        heldBy: "account" });
      for (const op of ["removePost", "read", "readResults", "reply",
        "listConversations"]) expect(on(op)[0].offered).toBe(true);
      for (const op of ["moderate", "boost", "createCampaign",
        "readSpend"]) expect(on(op)[0].offered).toBe(false);
      expect(on("read")[0].source.date).toBe("2026-12-07");
      expect(on("read")[0].quota).toEqual({ amount: 300, per: "minute",
        heldBy: "application" });
      const other: any = await x.r.connector.capabilities(CLIENT,
        "instagram");
      expect(other.capabilities).toEqual([]);
    });
  it("accountState says no payment method was read", async () => {
    const x = await linked([]);
    const s: any = await x.r.connector.accountState(CLIENT,
      "google-business-profile");
    expect(s.state).toMatchObject({ paymentMethodPresent: false,
      restricted: false, platform: "google-business-profile" });
  });
});
