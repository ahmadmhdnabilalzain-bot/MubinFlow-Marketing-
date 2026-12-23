// A file name with a space or a comma finds its own page: WordPress
// reads `slug=a b` as a list and would answer with page "a".
import { describe, expect, it } from "vitest";
import { wordpressAdapter } from "../src/adapters/wordpress";
import type { Http } from "../src/http";

/** As WordPress: `slug` is a list split on spaces and commas. */
function site(slugs: string[]) {
  const writes: { url: string; body: Record<string, unknown> }[] = [];
  const reply = (x: unknown) => ({ status: 200, headers: {},
    body: new TextEncoder().encode(JSON.stringify(x)) });
  const http: Http = async (r) => {
    const u = new URL(r.url);
    if (r.method !== "GET") {
      writes.push({ url: r.url, body: JSON.parse(String(r.body)) });
      return reply({ id: 99, link: "https://x/p" });
    }
    const asked = (u.searchParams.get("slug") ?? "").split(/[\s,]+/);
    return reply(slugs.filter((s) => asked.includes(s)).map((s) => ({
      id: slugs.indexOf(s) + 1, slug: s, status: "publish",
      content: { raw: "<p>old</p>" } })));
  };
  return { writes, adapter: wordpressAdapter({ http, secret: "s",
    facts: { siteUrl: "https://w.example.ae", wpUser: "u" } }) };
}

const file = (path: string) => ({ path,
  bytes: new TextEncoder().encode("<p>new</p>") });

describe("a WordPress page by its file name", () => {
  it("never takes another page for a name with a space or comma",
    async () => {
      for (const name of ["our team.html", "our,team.html"]) {
        const w = site(["our", "team"]);
        await w.adapter.deploy([file(name)], "live");
        expect(w.writes[0]!.url).toMatch(/\/pages$/);
        expect(w.writes[0]!.body["slug"]).toBe("our-team");
      }
    });
  it("finds the page the name stands for", async () => {
    const w = site(["our", "our-team"]);
    await w.adapter.deploy([file("our team.html")], "live");
    expect(w.writes[0]!.url).toMatch(/\/pages\/2$/);
  });
});
