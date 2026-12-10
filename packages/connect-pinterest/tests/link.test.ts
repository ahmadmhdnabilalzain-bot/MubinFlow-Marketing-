// Linking and the records: the connection and capability records pass
// the contract's schemas (with a listed id swapped in, since the
// contract has no `pinterest` yet), the token is sealed, unlink forgets
// it, and what the port names but this connector lacks is refused.
import { describe, expect, it } from "vitest";
import { MarketingCapability, MarketingConnection } from
  "@payroll/contract";
import { CLIENT, START, consents, link, rig } from "./kit";
import { capabilityRecords } from "../src";

describe("link", () => {
  it("checks the account, seals the token, keeps a valid record",
    async () => {
      const r = rig();
      const a: any = await link(r);
      expect(a).toMatchObject({ ok: true, linkedTo: { id: "7777",
        username: "demobakery" } });
      expect(a.connection).toMatchObject({ platform: "pinterest",
        state: "linked", accountLabelData: "Bakery - @demobakery" });
      expect(JSON.stringify(a)).not.toContain(r.token);
      expect(MarketingConnection.safeParse({ ...a.connection,
        platform: "x" }).success).toBe(true);
      const state: any = await r.connector.accountState(CLIENT,
        "pinterest");
      expect(state).toMatchObject({ ok: true, state: { client: CLIENT,
        platform: "pinterest", restricted: false } });
      expect(JSON.stringify(r.seen)).not.toContain("accountLabel");
    });
  it("a second link replaces the first and forgets its secret",
    async () => {
      const r = rig();
      const a: any = await link(r);
      const b: any = await link(r, { credential: r.token + "-2" });
      expect(b.connection.secretRef).not.toBe(a.connection.secretRef);
      const old = await r.host.ports.secrets.open(CLIENT,
        a.connection.secretRef, r.host.capabilities.adapter);
      expect(old.ok).toBe(false);
    });
  it("refuses a short credential, another platform, no capability",
    async () => {
      const r = rig();
      expect(await link(r, { credential: "short" })).toMatchObject({
        code: "invalid-input" });
      expect(await link(r, { platform: "x" })).toMatchObject({
        code: "invalid-input" });
      expect(await link(r, { consents: [{ wording: "w" }] }))
        .toMatchObject({ code: "invalid-input" });
      expect(await r.connector.link(r.host.capabilities.worker as never,
        CLIENT, {})).toMatchObject({ code: "not-permitted" });
      expect(r.seen.length).toBe(1);
    });
  it("a token Pinterest does not know is not kept", async () => {
    const r = rig([]);
    const a: any = await link(r);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(await r.connector.accountState(CLIENT, "pinterest"))
      .toMatchObject({ code: "not-linked" });
  });
  it("unlink forgets the secret and revokes the record", async () => {
    const r = rig();
    const a: any = await link(r);
    const u: any = await r.connector.unlink(r.host.capabilities.link,
      CLIENT);
    expect(u.connection).toMatchObject({ state: "revoked" });
    expect(u.connection.secretRef).toBeUndefined();
    const old = await r.host.ports.secrets.open(CLIENT,
      a.connection.secretRef, r.host.capabilities.adapter);
    expect(old.ok).toBe(false);
    expect(await r.connector.accountState(CLIENT, "pinterest"))
      .toMatchObject({ code: "not-linked" });
    expect(await r.connector.unlink(r.host.capabilities.worker as never,
      CLIENT)).toMatchObject({ code: "not-permitted" });
  });
});

describe("records and refusals", () => {
  it("every capability record passes the contract's schema", () => {
    const recs = capabilityRecords();
    expect(recs.length).toBeGreaterThan(10);
    for (const c of recs) {
      expect(MarketingCapability.safeParse({ ...c, platform: "x" })
        .success, JSON.stringify(c)).toBe(true);
      if (c.offered) expect(c.source?.page).toMatch(
        /^https:\/\/developers\.pinterest\.com\//);
    }
    const on = recs.filter((c) => c.offered).map((c) =>
      `${c.operation}:${c.contentKind ?? ""}`);
    expect(on).toEqual(["publish:image", "publish:short-video",
      "removePost:"]);
  });
  it("capabilities come by the port, for this platform only", async () => {
    const r = rig();
    const a: any = await r.connector.capabilities(CLIENT, "pinterest");
    expect(a.capabilities).toEqual(capabilityRecords());
    const b: any = await r.connector.capabilities(CLIENT, "x");
    expect(b.capabilities).toEqual([]);
  });
  it("what the port names and this connector lacks is refused",
    async () => {
      const r = rig();
      const w = r.host.capabilities.worker;
      const c = r.connector as any;
      for (const n of ["read", "readResults", "readSpend", "reply",
        "listConversations", "createCampaign", "boost", "handleCallback"]) {
        expect(await c[n](w, CLIENT, {}), n).toMatchObject({
          ok: false });
      }
      expect(await c.read(CLIENT, {})).toMatchObject({
        code: "operation-not-offered" });
      expect(await c.boost(r.host.capabilities.link, CLIENT, {}))
        .toMatchObject({ code: "not-permitted" });
      expect(await c.refresh(r.host.capabilities.link, CLIENT,
        "pinterest")).toMatchObject({ code: "operation-not-offered" });
      expect(START).toBeTruthy();
      expect(consents).toHaveLength(1);
    });
});
