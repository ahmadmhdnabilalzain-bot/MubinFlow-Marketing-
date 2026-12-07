// Linking: what the token reaches, what is missing, and that the
// token is only ever in a header and in the sealed secret.
import { describe, expect, it } from "vitest";
import {
  ALL, CLIENT, healthy, json, link, on, PAGES, rig,
} from "./kit";

describe("link", () => {
  it("finds the Page and the Instagram account, names nothing missing",
    async () => {
      const r = rig();
      const l = await link(r);
      expect(l).toMatchObject({ ok: true, missing: [] });
      expect(l.connection).toMatchObject({ platform: "instagram",
        state: "linked" });
      expect(l.connection.accountLabelData).toBe(
        "Bakery - Demo Bakery @demobakery");
      const c: any = await r.host.ports.store.get(CLIENT, "connection",
        "instagram");
      expect(c.ok).toBe(true);
      expect(JSON.stringify(c.record)).not.toContain(r.token);
      expect(JSON.stringify(c.record)).not.toContain("2001");
    });
  it("sends the token in the Authorization header, never in an address",
    async () => {
      const r = rig();
      await link(r);
      expect(r.seen.length).toBe(2);
      for (const c of r.seen) {
        expect(c.headers.authorization).toBe(`Bearer ${r.token}`);
        expect(c.url).not.toContain(r.token);
        expect(new URL(c.url).searchParams.has("access_token"))
          .toBe(false);
        expect(c.url.startsWith("https://graph.facebook.com/v27.0/"))
          .toBe(true);
      }
    });
  it("names the permissions the token lacks", async () => {
    const r = rig(healthy(["instagram_basic", "pages_show_list"]));
    const l = await link(r);
    expect(l.missing).toEqual(["instagram_manage_insights",
      "pages_read_engagement"]);
    expect(l.connection.accountLabelData).toContain(
      "| missing: instagram_manage_insights, pages_read_engagement");
    const s: any = await r.connector.accountState(CLIENT, "instagram");
    expect(s.state).toMatchObject({ restricted: true });
  });
  it("asks which Page when two fit, and takes pageId", async () => {
    const two = { data: [...PAGES.data, { ...PAGES.data[0]!, id: "1002",
      name: "Second", instagram_business_account: { id: "2002",
        username: "second" } }] };
    const r = rig([on("me/permissions", () => json(200,
      { data: [] })), on("me/accounts", () => json(200, two))]);
    const a = await link(r);
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(a.message).toContain("pageId");
    const b = await link(r, "instagram", { pageId: "1002" });
    expect(b.ok).toBe(true);
    expect(b.connection.accountLabelData).toContain("@second");
  });
  it("says so when no Instagram account is behind the Page", async () => {
    const bare = { data: [{ id: "1001", name: "Demo Bakery",
      access_token: "x" }] };
    const r = rig([on("me/permissions", () => json(200,
      { data: [] })), on("me/accounts", () => json(200, bare))]);
    expect(await link(r)).toMatchObject({ ok: false, code: "not-found" });
    expect((await link(r, "facebook")).ok).toBe(true);
  });
  it("refuses a token Meta does not accept, in Meta's words",
    async () => {
      const r = rig([on("me/permissions", () => json(400, { error: {
        code: 190, message: "Invalid OAuth access token." } }))]);
      const l = await link(r);
      expect(l).toMatchObject({ ok: false, code: "token-lapsed" });
      expect(l.message).toContain("Invalid OAuth access token.");
      expect(l.message).not.toContain(r.token);
    });
  it("is the linking service's alone", async () => {
    const r = rig();
    const l = await r.connector.link(r.host.capabilities.worker as any,
      CLIENT, { platform: "instagram", wayIn: "operator-app",
        credential: r.token, accountLabelData: "Bakery", consents: [] });
    expect(l).toMatchObject({ ok: false, code: "not-permitted" });
  });
  it("refresh checks again; a lapsed token marks the link lapsed",
    async () => {
      let lapsed = false;
      const r = rig([on("me/permissions", () => lapsed
        ? json(400, { error: { code: 190, message: "expired" } })
        : json(200, { data: [] })), on("me/accounts",
        () => json(200, PAGES))]);
      await link(r);
      const cap = r.host.capabilities.link;
      expect((await r.connector.refresh(cap, CLIENT, "instagram")).ok)
        .toBe(true);
      lapsed = true;
      expect(await r.connector.refresh(cap, CLIENT, "instagram"))
        .toMatchObject({ ok: false, code: "token-lapsed" });
      expect(await r.connector.readResults(CLIENT, { platform:
        "instagram", from: "2026-12-01", to: "2026-12-02" }))
        .toMatchObject({ ok: false, code: "token-lapsed" });
    });
  it("unlink forgets the secret and revokes the link", async () => {
    const r = rig();
    await link(r);
    const u: any = await r.connector.unlink(r.host.capabilities.link,
      CLIENT, "instagram");
    expect(u.connection).toMatchObject({ state: "revoked" });
    expect(u.connection.secretRef).toBeUndefined();
    expect(await r.connector.accountState(CLIENT, "instagram"))
      .toMatchObject({ ok: false, code: "not-linked" });
  });
  it("lists what it offers: reading, publishing, comments; not ads",
    async () => {
    const r = rig();
    const c: any = await r.connector.capabilities(CLIENT, "instagram");
    const by = (o: string) => c.capabilities.find((x: any) =>
      x.operation === o);
    expect(by("readResults")).toMatchObject({ offered: true });
    expect(by("readResults").source.date).toBe("2026-12-06");
    const kinds = c.capabilities.filter((x: any) =>
      x.operation === "publish").map((x: any) => x.contentKind);
    expect(kinds).toEqual(["image", "carousel", "short-video", "story"]);
    expect(by("removePost")).toMatchObject({ offered: false });
    expect(by("reply")).toMatchObject({ offered: true });
    expect(by("boost")).toMatchObject({ offered: false });
    expect(ALL.length).toBeGreaterThan(0);
  });
});
