// Linking: the channel behind a grant is found and kept, what is
// missing is named, tokens stay out of records, unlink revokes.
import { describe, expect, it } from "vitest";
import {
  ALL, APP_SECRET, channels, CHANNEL, CLIENT, json, link, at, rig,
} from "./kit";

const sealed = async (r: Awaited<ReturnType<typeof rig>>) => {
  const c: any = await r.host.ports.store.get(CLIENT, "connection",
    "youtube");
  return c.record;
};

describe("link", () => {
  it("finds the channel, keeps a record with no token in it",
    async () => {
      const r = await rig();
      const l = await link(r);
      expect(l).toMatchObject({ ok: true, missing: [],
        scopeKnown: false, linkedTo: { channel: { id: CHANNEL } } });
      const rec = JSON.stringify(await sealed(r));
      expect(rec).not.toContain(r.token);
      expect(rec).toContain("Bakery - Demo Bakery");
      const get = r.seen[0]!;
      expect(get.headers.authorization).toBe(`Bearer ${r.token}`);
      expect(get.url).not.toContain(r.token);
    });
  it("names the scopes the grant lacks", async () => {
    const r = await rig();
    const l = await link(r, { scope: ALL[0] });
    expect(l.ok).toBe(true);
    expect(l.missing).toHaveLength(3);
    expect((await sealed(r)).accountLabelData).toContain("missing:");
    const s: any = await r.connector.accountState(CLIENT, "youtube");
    expect(s.state.restricted).toBe(true);
  });
  it("two channels need a channelId", async () => {
    const r = await rig([channels(2)]);
    const a = await link(r);
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(a.message).toContain("channelId");
    expect((await link(r, { channelId: CHANNEL })).ok).toBe(true);
  });
  it("refuses a grant that is not the channel entered", async () => {
    const r = await rig();
    const a = await link(r, { expectedChannel: "Another Name" });
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("only the linking service links", async () => {
    const r = await rig();
    expect(await r.connector.link({} as never, CLIENT, {} as never))
      .toMatchObject({ ok: false, code: "not-permitted" });
  });
  it("a refusal comes back in the platform's own words", async () => {
    const r = await rig([at("GET", "youtube.googleapis.com",
      "/youtube/v3/channels", () => json(401, { error: { code: 401,
        message: "Invalid Credentials", errors: [{ reason:
          "authError" }] } }))]);
    const a = await link(r);
    expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
    expect(a.message).toContain("YouTube said:");
  });
  it("unlink revokes at Google, with the token in the body", async () => {
    let body = "";
    const r = await rig([channels(), at("POST", "oauth2.googleapis.com",
      "/revoke", (u, q) => {
        body = new TextDecoder().decode(q.body);
        expect(u.search).toBe("");
        return { status: 200, headers: {}, body: new Uint8Array(0) };
      })]);
    await link(r, { refreshToken: r.refresh });
    const o = await r.connector.unlink(r.host.capabilities.link, CLIENT,
      "youtube");
    expect(o.ok).toBe(true);
    expect(body).toBe(`token=${encodeURIComponent(r.refresh)}`);
    const rec = await sealed(r);
    expect(rec.state).toBe("revoked");
    expect(rec.secretRef).toBeUndefined();
    expect(JSON.stringify(rec)).not.toContain(APP_SECRET);
  });
  it("capabilities say what is offered and from which page",
    async () => {
      const r = await rig();
      const c: any = await r.connector.capabilities(CLIENT, "youtube");
      const on = c.capabilities.filter((x: any) => x.offered);
      expect(on.map((x: any) => x.operation + (x.contentKind ?? "")))
        .toEqual(expect.arrayContaining(["publishlong-video",
          "publishshort-video", "reply", "moderate", "removePost"]));
      for (const x of on) {
        expect(x.source.page).toMatch(/^https:\/\//);
        expect(x.source.date).toBe("2026-12-07");
      }
      expect(c.capabilities.find((x: any) => x.contentKind === "text"))
        .toMatchObject({ offered: false });
    });
});
