import { describe, expect, it } from "vitest";
import {
  appRig, at, CLIENT, consents, healthy, json, link, ORG, rig,
} from "./kit";

describe("link", () => {
  it("links the Page the member administers and seals the token", async () => {
    const r = rig();
    const out = await link(r);
    expect(out.ok).toBe(true);
    expect(out.linkedTo).toEqual({ organization: "Demo Bakery" });
    const rec = JSON.stringify(out.connection);
    expect(rec).not.toContain(r.token);
    expect(out.connection.accountLabelData).toContain("Demo Bakery");
    // The token travels in a header, never in an address.
    for (const q of r.seen) {
      expect(q.url).not.toContain(r.token);
      expect(q.headers.authorization).toBe(`Bearer ${r.token}`);
      expect(q.headers["linkedin-version"]).toBe("202611");
      expect(q.headers["x-restli-protocol-version"]).toBe("2.0.0");
    }
  });

  it("refuses without the link capability", async () => {
    const r = rig();
    const out = await r.connector.link(r.host.capabilities.worker as never,
      CLIENT, { platform: "linkedin", wayIn: "operator-app",
        credential: r.token, accountLabelData: "x", consents });
    expect(out).toMatchObject({ ok: false, code: "not-permitted" });
  });

  it("refuses a member who administers no Page", async () => {
    const r = rig([at("GET", "organizationAcls",
      () => json(200, { elements: [] }))]);
    expect(await link(r)).toMatchObject({ ok: false, code: "not-found" });
  });

  it("asks which Page when two fit, and takes organizationId", async () => {
    const two = [at("GET", "organizationAcls", () => json(200, {
      elements: [ORG, "urn:li:organization:99"].map((o) => ({
        organization: o })) })),
    at("GET", /^organizations\//, () => json(200, { localizedName: "N" }))];
    const r = rig(two);
    expect(await link(r)).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect((await link(r, { organizationId: "99" })).ok).toBe(true);
  });

  it("reads the scopes when the application's id and secret are held",
    async () => {
      const r = await appRig([...healthy(), (_q, u) => u.pathname
        .endsWith("/introspectToken") ? json(200, { active: true, scope:
          "w_organization_social,r_organization_social" }) : undefined]);
      const out = await link(r);
      expect(out.ok).toBe(true);
      expect(out.missing).toEqual(["rw_organization_admin",
        "w_organization_social_feed", "r_organization_social_feed"]);
      expect(out.connection.accountLabelData).toContain("missing:");
      const body = new TextDecoder().decode(r.seen.find((q) => q.url
        .endsWith("/introspectToken"))!.body);
      expect(body).toContain("client_secret=");
    });

  it("without them says the scopes were not checked", async () => {
    const out = await link(rig());
    expect(out.missing).toEqual([]);
    expect(out.connection.accountLabelData).toContain(
      "scopes not checked");
  });

  it("marks the link lapsed when LinkedIn says the token is dead",
    async () => {
      let dead = false;
      const r = rig([(q, u) => dead && u.pathname.endsWith(
        "organizationAcls") ? json(401, { message: "Expired access "
        + "token", status: 401 }) : undefined, ...healthy()]);
      await link(r);
      dead = true;
      const c: any = await r.connector.refresh(
        r.host.capabilities.link, CLIENT, "linkedin");
      expect(c).toMatchObject({ ok: false, code: "token-lapsed" });
      const again: any = await r.connector.accountState(CLIENT,
        "linkedin");
      expect(again).toMatchObject({ ok: false, code: "token-lapsed" });
    });

  it("unlinks: forgets the sealed value and revokes", async () => {
    const r = rig();
    await link(r);
    const out = await r.connector.unlink(r.host.capabilities.link,
      CLIENT, "linkedin");
    expect(out).toMatchObject({ ok: true });
    expect((out as any).connection.state).toBe("revoked");
  });
});

