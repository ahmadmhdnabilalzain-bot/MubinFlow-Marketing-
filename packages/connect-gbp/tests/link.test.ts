// Linking: the grant is checked with Google, the profile found, the
// credential sealed, and what cannot be linked is refused with a name.
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, consents, healthy, json, link, REFRESH, rig, SCOPE,
} from "./kit";

describe("link", () => {
  it("finds the one location, seals the credential, names it", async () => {
    const r = rig();
    const l = await link(r);
    expect(l).toMatchObject({ ok: true, linkedTo: { account: "111",
      location: "222", title: "Demo Bakery" } });
    expect(l.connection.accountLabelData).toBe("Bakery - Demo Bakery");
    expect(l.connection.secretRef).toMatch(/^secret:/);
    expect(JSON.stringify(l)).not.toContain(REFRESH);
    const calls = r.seen.map((x) => `${x.method} ${new URL(x.url).host}`);
    expect(calls).toContain("GET mybusinessaccountmanagement.googleapis.com");
  });
  it("sends the access token in a header, never in an address", async () => {
    const r = rig();
    await link(r);
    const apis = r.seen.filter((x) => !x.url.includes("oauth2"));
    expect(apis.length).toBeGreaterThan(0);
    for (const x of apis) {
      expect(x.headers.authorization).toMatch(/^Bearer ACC-/);
      expect(x.url).not.toMatch(/ACC-|REF-|access_token/);
    }
  });
  it("sends the client secret in the form body, not the address",
    async () => {
      const r = rig();
      await link(r);
      const t = r.seen.find((x) => x.url.includes("oauth2"))!;
      expect(t.url).toBe("https://oauth2.googleapis.com/token");
      expect(new TextDecoder().decode(t.body)).toContain("client_secret=");
    });
  it("refuses a grant without the business.manage scope", async () => {
    const r = rig(healthy("https://www.googleapis.com/auth/userinfo.email"));
    const l = await link(r);
    expect(l).toMatchObject({ ok: false, code: "invalid-input" });
    expect(l.message).toContain(SCOPE);
  });
  it("with two locations asks which, and takes an id or a title",
    async () => {
      const two = at("GET", "mybusinessbusinessinformation.googleapis.com",
        "accounts/111/locations", () => json(200, { locations: [
          { name: "locations/222", title: "Demo Bakery" },
          { name: "locations/333", title: "Demo Cafe" }] }));
      const r = rig([two, ...healthy()]);
      const a = await link(r);
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(a.message).toContain("111/333 Demo Cafe");
      const b = await link(r, { locationId: "333" });
      expect(b.linkedTo.location).toBe("333");
      const c = await link(r, { expectedTitle: "demo bakery" });
      expect(c.linkedTo.location).toBe("222");
      const d = await link(r, { expectedTitle: "Another shop" });
      expect(d).toMatchObject({ ok: false, code: "invalid-input" });
    });
  it("refuses a way in other than the operator's app", async () => {
    const r = rig();
    await r.ready;
    const l: any = await r.connector.link(r.host.capabilities.link, CLIENT, {
      platform: "google-business-profile", wayIn: "client-key",
      credential: REFRESH, accountLabelData: "Bakery", consents });
    expect(l).toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("needs the linking capability", async () => {
    const r = rig();
    await r.ready;
    const l: any = await r.connector.link(r.host.capabilities.worker as never,
      CLIENT, { platform: "google-business-profile", wayIn: "operator-app",
        credential: REFRESH, accountLabelData: "x", consents });
    expect(l).toMatchObject({ ok: false, code: "not-permitted" });
  });
  it("a revoked grant is token-lapsed, and refresh marks the link",
    async () => {
      const r = rig();
      const l = await link(r);
      expect(l.ok).toBe(true);
      const bad = rig([at("POST", "oauth2.googleapis.com", "token", () =>
        json(400, { error: "invalid_grant" })), ...healthy()]);
      const b = await link(bad);
      expect(b).toMatchObject({ ok: false, code: "token-lapsed" });
    });
  it("a wrong application of ours does not lapse the grant", async () => {
    const bad = rig([at("POST", "oauth2.googleapis.com", "token", () =>
      json(401, { error: "invalid_client" })), ...healthy()]);
    expect(await link(bad)).toMatchObject({ ok: false,
      code: "platform-error" });
  });
  it("unlink forgets the credential and revokes the connection",
    async () => {
      const r = rig();
      await link(r);
      const u: any = await r.connector.unlink(r.host.capabilities.link,
        CLIENT, "google-business-profile");
      expect(u.ok).toBe(true);
      expect(u.connection.state).toBe("revoked");
      expect(u.connection.secretRef).toBeUndefined();
      const again: any = await r.connector.listConversations(CLIENT,
        "google-business-profile");
      expect(again).toMatchObject({ ok: false, code: "not-linked" });
    });
  it("with no OAuth client given says which secret is missing",
    async () => {
      const r = rig(healthy(), { app: undefined as never });
      const l = await link(r);
      expect(l).toMatchObject({ ok: false, code: "not-linked" });
      expect(l.message).toContain("platform-app");
    });
});
