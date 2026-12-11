import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, describe, expect, it } from "vitest";
import { forgetRobots } from "@payroll/marketing-web-read";
import { hitsOf, liveSearch, liveSites, type SearchHit } from "../src";

const stamps: number[] = [];
const server: Server = createServer((req, res) => {
  const p = req.url ?? "/";
  if (p === "/robots.txt") {
    res.writeHead(200, { "content-type": "text/plain" });
    return void res.end("User-agent: *\nDisallow: /private\n");
  }
  stamps.push(Date.now());
  res.writeHead(200, { "content-type": "text/html" });
  res.end("<html><head><title>Little Haven</title></head><body><main>"
    + "<p>Cots and cribs for Dubai nurseries, delivered across the "
    + "emirates with care and a free assembly visit in every order.</p>"
    + "<a href='/collections/cots'>Cots</a>"
    + "<a href='/collections/cribs'>Cribs</a>"
    + "<a href='https://other.example/collections/x'>Other</a>"
    + "</main></body></html>");
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
afterAll(() => { server.closeAllConnections(); server.close(); });

describe("live site reader", () => {
  it("is off without a key", async () => {
    await expect(liveSites(undefined).read(base)).rejects.toThrow(/off/);
  });

  it("reads a local site and names its product lines", async () => {
    forgetRobots();
    const f = await liveSites("k", { allowLocal: true, gapMs: 0 })
      .read(`${base}/`);
    expect(f?.name).toBe("Little Haven");
    expect(f?.categories).toEqual(["Cots", "Cribs"]);
    expect(f?.text).toContain("Dubai nurseries");
  });

  it("obeys robots.txt", async () => {
    forgetRobots();
    const before = stamps.length;
    const f = await liveSites("k", { allowLocal: true, gapMs: 0 })
      .read(`${base}/private/x`);
    expect(f).toBeUndefined();
    expect(stamps.length).toBe(before);
  });

  it("asks for a one-second gap by default", async () => {
    let seen: number | undefined; let robots: boolean | undefined;
    const page = async (_u: string, o: { gapMs?: number;
      obeyRobots?: boolean }) => { seen = o.gapMs; robots = o.obeyRobots;
      throw new Error("stop"); };
    await liveSites("k", { page: page as never }).read(`${base}/`);
    expect(seen).toBe(1000);
    expect(robots).toBe(true);
  });

  it("paces two reads of one host", async () => {
    forgetRobots(); stamps.length = 0;
    const s = liveSites("k", { allowLocal: true, gapMs: 150 });
    await s.read(`${base}/a`); await s.read(`${base}/b`);
    expect(stamps[1]! - stamps[0]!).toBeGreaterThanOrEqual(140);
  });
});

describe("live search", () => {
  const reply = JSON.stringify({ content: [
    { type: "text", text: "ok" },
    { type: "web_search_tool_result", content: [
      { type: "web_search_result", url: "https://littlehaven.example/",
        title: "Little Haven" },
      { type: "web_search_result", url: "https://cotandcrib.ae/",
        title: "Cot & Crib" }] }] });

  it("is off without a key", async () => {
    await expect(liveSearch(undefined).search("x")).rejects.toThrow(/off/);
  });

  it("asks once for the query and returns the hits", async () => {
    const sent: string[] = [];
    const s = liveSearch("k", { post: async (r) => {
      sent.push(r.body); return { status: 200, body: reply }; } });
    const h: SearchHit[] = await s.search("baby cot dubai");
    expect(h.map((x) => x.url)).toEqual(["https://littlehaven.example/",
      "https://cotandcrib.ae/"]);
    expect(sent[0]).toContain("baby cot dubai");
    expect(hitsOf(JSON.stringify({ content: [] }))).toEqual([]);
  });

  it("reports a refused call", async () => {
    const s = liveSearch("k", { post: async () => ({ status: 429,
      body: "" }) });
    await expect(s.search("x")).rejects.toThrow(/429/);
  });
});
