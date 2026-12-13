import { describe, expect, it } from "vitest";
import { CLIENT, rig } from "./kit";

const writes = (f: { log: { method: string }[] }) =>
  f.log.filter((l) => l.method !== "GET");

describe("proposing changes", () => {
  it("builds a diff for each kind and writes nothing", async () => {
    const { wp, fake } = await rig();
    const r: any = await wp.proposeChanges(CLIENT, { changes: [
      { kind: "title", type: "page", id: 1, to: "About our bakery" },
      { kind: "meta-description", type: "page", id: 1,
        to: "Sourdough from Dubai" },
      { kind: "heading", type: "page", id: 1, level: 2,
        from: "Our story", to: "How we bake" },
      { kind: "alt-text", id: 5, to: "A loaf of sourdough" },
      { kind: "internal-link", type: "page", id: 1,
        anchor: "our shop", url: "/shop/" },
      { kind: "redirect", from: "/old", to: "/new" } ] });
    expect(r.ok).toBe(true);
    const c = r.set.changes;
    expect(c.map((x: any) => x.kind)).toEqual(["title",
      "meta-description", "heading", "alt-text", "internal-link",
      "redirect"]);
    expect(c[0]).toMatchObject({ before: "About us",
      after: "About our bakery", diff: "- About us\n+ About our bakery" });
    expect(c[1]).toMatchObject({ field: "meta:_yoast_wpseo_metadesc",
      before: "Bakery in Dubai" });
    expect(c[2].after).toContain("<h2>How we bake</h2>");
    expect(c[4].after).toContain('<a href="/shop/">our shop</a>');
    expect(c[5]).toMatchObject({ before: null, after: { code: 301 } });
    expect(r.set.digest).toMatch(/^[0-9a-f]{64}$/);
    expect(writes(fake)).toHaveLength(0);
  });
  it("chains two edits to one page's content", async () => {
    const { wp } = await rig();
    const r: any = await wp.proposeChanges(CLIENT, { changes: [
      { kind: "heading", type: "page", id: 1, level: 2,
        from: "Our story", to: "How we bake" },
      { kind: "internal-link", type: "page", id: 1, anchor: "our shop",
        url: "https://127.0.0.1/shop" } ] });
    expect(r.ok).toBe(false);
    const ok: any = await wp.proposeChanges(CLIENT, { changes: [
      { kind: "heading", type: "page", id: 1, level: 2,
        from: "Our story", to: "How we bake" },
      { kind: "internal-link", type: "page", id: 1, anchor: "our shop",
        url: "/shop/" } ] });
    expect(ok.set.changes[1].before).toBe(ok.set.changes[0].after);
    expect(ok.set.changes[1].after).toContain("How we bake");
  });
  it("refuses a description the site does not expose", async () => {
    const { wp } = await rig();
    expect(await wp.proposeChanges(CLIENT, { changes: [
      { kind: "meta-description", type: "post", id: 7, to: "x" }] }))
      .toMatchObject({ ok: false, code: "not-exposed" });
  });
  it("refuses a heading that is absent or repeated", async () => {
    const { wp, fake } = await rig();
    fake.db.get("page:2")!.content.raw = "<h2>A</h2><h2>A</h2>";
    for (const [id, from] of [[1, "Missing"], [2, "A"]]) {
      const r: any = await wp.proposeChanges(CLIENT, { changes: [
        { kind: "heading", type: "page", id, level: 2, from, to: "B" }] });
      expect(r).toMatchObject({ ok: false, code: "invalid-input" });
      expect(r.message).toContain("change 1");
    }
  });
  it("links only text outside links and tags, once", async () => {
    const { wp, fake } = await rig();
    fake.db.get("page:2")!.content.raw = '<p><a href="/x">our shop</a> '
      + '<img alt="our shop"> and our shop</p>';
    const r: any = await wp.proposeChanges(CLIENT, { changes: [
      { kind: "internal-link", type: "page", id: 2, anchor: "our shop",
        url: "/shop/" }] });
    expect(r.ok).toBe(true);
    expect(r.set.changes[0].after).toBe('<p><a href="/x">our shop</a> '
      + '<img alt="our shop"> and <a href="/shop/">our shop</a></p>');
  });
  it("keeps a link on the client's own site", async () => {
    const { wp } = await rig();
    for (const url of ["https://evil.example/", "//evil.example",
      "javascript:alert(1)"]) {
      expect(await wp.proposeChanges(CLIENT, { changes: [
        { kind: "internal-link", type: "page", id: 1,
          anchor: "our shop", url }] })).toMatchObject({
        code: "invalid-input" });
    }
  });
  it("names a redirect it cannot set, and one already there", async () => {
    const a = await rig({ fake: { namespaces: ["wp/v2"] } });
    const q = { changes: [{ kind: "redirect", from: "/old", to: "/n" }] };
    expect(await a.wp.proposeChanges(CLIENT, q)).toMatchObject({
      code: "no-plugin" });
    const b = await rig();
    b.fake.redirects.push({ id: 1, url: "/old" });
    expect(await b.wp.proposeChanges(CLIENT, q)).toMatchObject({
      code: "changed-since" });
    expect(await b.wp.proposeChanges(CLIENT, { changes: [{
      kind: "redirect", from: "old", to: "/n" }] })).toMatchObject({
      code: "invalid-input" });
  });
  it("checks the list and each request", async () => {
    const { wp } = await rig();
    for (const i of [null, {}, { changes: [] }, { changes: [{}] },
      { changes: [{ kind: "title", type: "page", id: 1, to: "" }] },
      { changes: Array(51).fill({ kind: "title" }) }]) {
      expect(await wp.proposeChanges(CLIENT, i as never)).toMatchObject({
        code: "invalid-input" });
    }
  });
});
