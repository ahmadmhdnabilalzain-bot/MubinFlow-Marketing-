import { describe, expect, it } from "vitest";
import { CLIENT, rig } from "./kit";

describe("the free site check", () => {
  it("says who we are and what the site offers", async () => {
    const { wp } = await rig();
    expect(await wp.siteCheck(CLIENT)).toMatchObject({ ok: true,
      name: "Demo Bakery", user: "editor", canEdit: true,
      redirects: true, yoast: false, rankMath: false });
  });
  it("refuses with no password, naming what to ask for", async () => {
    const { wp, fake } = await rig({ noToken: true });
    const r: any = await wp.siteCheck(CLIENT);
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
    expect(r.message).toContain("Application Passwords");
    expect(fake.log).toHaveLength(0);
  });
  it("refuses a lapsed password and an unknown client", async () => {
    const { wp } = await rig({ opts: { site: () => undefined } });
    expect(await wp.siteCheck(CLIENT)).toMatchObject({
      code: "not-connected" });
    const b = await rig();
    expect(await b.wp.siteCheck("someone-else")).toMatchObject({
      code: "not-connected" });
  });
  it("refuses a bad address before any call", async () => {
    for (const baseUrl of ["http://demo.example", "https://u:p@a.ae",
      "https://a.ae/blog", "not a url"]) {
      const { wp, fake } = await rig({ opts: { allowLoopback: false,
        site: () => ({ baseUrl, user: "e", tokenRef: "x" }) } });
      expect(await wp.siteCheck(CLIENT)).toMatchObject({
        code: "not-connected" });
      expect(fake.log).toHaveLength(0);
    }
  });
  it("maps a refused login to token-lapsed", async () => {
    const { wp } = await rig({ user: "nobody" });
    expect(await wp.siteCheck(CLIENT)).toMatchObject({
      ok: false, code: "token-lapsed" });
  });
  it("never lets the password out in a message", async () => {
    const { wp, pw } = await rig({ fake: { echoPassword: true } });
    const r: any = await wp.readPages(CLIENT);
    expect(r).toMatchObject({ ok: false, code: "platform-error" });
    expect(r.message).toContain("[key]");
    const b64 = Buffer.from(`editor:${pw}`).toString("base64");
    expect(JSON.stringify(r)).not.toContain(pw);
    expect(JSON.stringify(r)).not.toContain(b64);
  });
});

describe("reads", () => {
  it("pages, with headings, seo and a cursor", async () => {
    const { wp } = await rig();
    const a: any = await wp.readPages(CLIENT, { perPage: 1 });
    expect(a.ok).toBe(true);
    expect(a.items[0]).toMatchObject({ id: 1, title: "About us",
      headings: [{ level: 2, text: "Our story" }],
      seo: { plugin: "yoast", description: "Bakery in Dubai" } });
    expect(a.items[0].content).toBeUndefined();
    expect(a.next).toBe(2);
    const b: any = await wp.readPages(CLIENT, { perPage: 1, page: 2 });
    expect(b.items[0].id).toBe(2);
    expect(b.next).toBeNull();
    const c: any = await wp.readPages(CLIENT, { content: true });
    expect(c.items[0].content).toContain("<h2>");
  });
  it("posts, media, one record and menus", async () => {
    const { wp } = await rig();
    expect((await wp.readPosts(CLIENT) as any).items[0].seo.plugin)
      .toBeNull();
    expect((await wp.readMedia(CLIENT) as any).items[0]).toMatchObject({
      id: 5, alt: "", mime: "image/jpeg" });
    expect((await wp.readRecord(CLIENT, { type: "media", id: 5 }) as any)
      .item.url).toContain("a.jpg");
    expect(await wp.readMenus(CLIENT)).toMatchObject({ ok: true,
      menus: [{ id: 3, name: "Main", items: [{ title: "Shop" }] }] });
  });
  it("reads the SEO fields, and says when none are shown", async () => {
    const { wp } = await rig();
    expect(await wp.readSeo(CLIENT, { type: "page", id: 1 }))
      .toMatchObject({ ok: true, seo: { plugin: "yoast",
        descKey: "_yoast_wpseo_metadesc", titleKey: null } });
    expect((await wp.readSeo(CLIENT, { type: "post", id: 7 }) as any)
      .seo.plugin).toBeNull();
  });
  it("checks input before a call", async () => {
    const { wp, fake } = await rig();
    for (const i of [{ perPage: 0 }, { perPage: 51 }, { page: 0 },
      { search: "a\nb" }]) {
      expect(await wp.readPages(CLIENT, i)).toMatchObject({
        code: "invalid-input" });
    }
    expect(await wp.readRecord(CLIENT, { type: "user", id: 1 }))
      .toMatchObject({ code: "invalid-input" });
    expect(fake.log).toHaveLength(0);
  });
  it("answers not-found for a record the site lacks", async () => {
    const { wp } = await rig();
    expect(await wp.readRecord(CLIENT, { type: "page", id: 99 }))
      .toMatchObject({ code: "not-found" });
  });
});
