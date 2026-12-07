import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { LEAVES, cityById } from "@payroll/marketing-field-library";
import { bound, createDoor, makeFetchHttp, pageSpeed, placesSource,
  youtubeFigures } from "../src";
import { withTimeout } from "../src/http";
import { json, rig, scripted } from "./kit";

const leaf = LEAVES[0]!;
const city = cityById("dubai")!;
const NOW = "2026-12-06T10:00:00Z";

describe("a transport error's words are never passed on", () => {
  it("answers a fixed sentence", async () => {
    const { options, key } = await rig();
    const http = async () => { throw new Error(
      `Headers.append: "${key}" is an invalid header value`); };
    const r: any = await createDoor({ ...options, http }).begin()
      .post("places", "https://places.googleapis.com/v1/p", {}, "x");
    expect(r.code).toBe("provider-error");
    expect(r.message).toBe("google places: the call went out and no "
      + "answer came");
    expect(JSON.stringify(r)).not.toContain(key);
  });
});

describe("the real seam", () => {
  let srv: Server; let base = ""; let hits: string[] = [];
  beforeAll(async () => {
    srv = createServer((req, res) => {
      hits.push(req.url ?? "");
      if (req.url === "/redirect") {
        res.writeHead(302, { location: "/target" }); res.end(); return;
      }
      if (req.url === "/big") { res.end("x".repeat(1000)); return; }
      if (req.url === "/hang") return;
      res.end("ok");
    });
    await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
    base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
  });
  afterAll(() => { srv.closeAllConnections(); srv.close(); });
  const get = (u: string) => ({ method: "GET" as const, url: base + u,
    headers: { "x-goog-api-key": "k" } });
  it("does not follow a redirect", async () => {
    hits = [];
    const r = await makeFetchHttp()(get("/redirect"));
    expect(r.status).toBe(302);
    expect(hits).toEqual(["/redirect"]);
  });
  it("refuses a redirect with the status and no Location", async () => {
    const { options } = await rig();
    const s = scripted(() => json(302, {}, { location:
      "https://evil.test/steal" }));
    const r: any = await createDoor({ ...options, http: s.http }).begin()
      .post("places", "https://places.googleapis.com/v1/p", {}, "x");
    expect(r.message).toContain("HTTP 302");
    expect(r.message).not.toContain("evil");
  });
  it("reads under a cap", async () => {
    await expect(makeFetchHttp(100)(get("/big"))).rejects.toThrow();
    const ok = await makeFetchHttp(100)(get("/ok"));
    expect(new TextDecoder().decode(ok.body)).toBe("ok");
  });
  it("the door refuses an answer over the cap", async () => {
    const { options } = await rig();
    const s = scripted(() => json(200, { a: "x".repeat(200) }));
    const r: any = await createDoor({ ...options, http: s.http,
      maxBytes: 50 }).begin().post("places", "https://p.test/", {}, "x");
    expect(r.message).toContain("over 50 bytes");
  });
  it("the time limit ends the request", async () => {
    let aborted = false;
    const h = withTimeout(async (r) => new Promise(() => {
      r.signal?.addEventListener("abort", () => { aborted = true; });
    }), 20);
    await expect(h(get("/hang"))).rejects.toThrow("timed out");
    expect(aborted).toBe(true);
  });
});

describe("the bound belongs to one operation", () => {
  it("a second search is not refused for the first", async () => {
    const { options } = await rig();
    const s = scripted(() => json(200, { places: [] }));
    const src = placesSource({ ...options, http: s.http, maxCalls: 1 });
    await src.gather(leaf, city, "2026-12-06");
    const c = await src.gather(leaf, city, "2026-12-06");
    expect(s.seen).toHaveLength(2);
    expect(c.note).not.toContain("no more were made");
  });
  it("a bad bound is the default", () => {
    for (const v of [0, -1, NaN, 2.5, Infinity, "3", undefined]) {
      expect(bound(v, 20)).toBe(20);
    }
    expect(bound(4, 20)).toBe(4);
  });
});

describe("the address to test", () => {
  it("refuses private, local, ported, named and long ones", async () => {
    const { options } = await rig();
    const s = scripted();
    const p = pageSpeed({ ...options, http: s.http, now: () => NOW,
      headerRead: { pagespeed: true } });
    const bad = ["http://127.0.0.1/", "http://10.0.0.5/",
      "http://localhost/", "http://printer.local/", "https://shop.test:8443/",
      "https://u:p@shop.test/", `https://shop.test/${"a".repeat(2000)}`];
    for (const address of bad) {
      expect(await p.run("c", { address, view: "mobile" }))
        .toMatchObject({ ok: false, code: "invalid-input" });
    }
    expect(s.seen).toHaveLength(0);
  });
});

describe("untrusted answers are bounded and cleaned", () => {
  it("places", async () => {
    const { options } = await rig();
    const s = scripted(() => json(200, { places: [
      { id: "A", displayName: { text: `Na\u0000me‮${"z".repeat(500)}` },
        rating: 4, userRatingCount: 1.5, websiteUri: "javascript:alert(1)",
        types: Array.from({ length: 50 }, () => "t".repeat(200)) },
      { id: "B", rating: 7 }, { id: "C", rating: -1 }] }));
    const c: any = await placesSource({ ...options, http: s.http })
      .gather(leaf, city, "2026-12-06");
    expect(c.places).toHaveLength(1);
    const p = c.places[0];
    expect(p.name.length).toBeLessThanOrEqual(200);
    expect(p.name).not.toMatch(/[\u0000‮]/);
    expect(p.website).toBeNull();
    expect(p.reviews).toBeNull();
    expect(p.types).toHaveLength(20);
    expect(p.types[0].length).toBe(60);
    expect(c.note).toContain("a rating out of range");
    expect(c.note).toContain("website");
    expect(c.note).toContain("review count");
  });
  it("youtube", async () => {
    const { options } = await rig();
    const s = scripted(
      (r) => r.url.includes("/channels?") ? json(200, { items: [{
        snippet: { title: `T\u0007${"y".repeat(900)}` }, statistics: {},
        contentDetails: { relatedPlaylists: { uploads: "UUx" } } }] })
        : undefined,
      (r) => r.url.includes("/playlistItems?") ? json(200, { items: [
        { contentDetails: { videoId: "v1" } },
        { contentDetails: { videoId: "../x?y" } }] }) : undefined,
      (r) => r.url.includes("/videos?") ? json(200, { items: [
        { id: "v1", snippet: { publishedAt: "2026-12-01T00:00:00Z",
          title: `${"q".repeat(900)}` }, statistics: {} },
        { id: "v2", snippet: { publishedAt: "not a date" } }] })
        : undefined);
    const f = youtubeFigures({ ...options, http: s.http, now: () => NOW,
      headerRead: { youtube: true } });
    const a: any = await f.account("c", { platform: "youtube",
      handle: "madeup" });
    expect(a.account.nameData.length).toBe(200);
    expect(a.account.nameData).not.toContain("\u0007");
    const p: any = await f.posts("c", { platform: "youtube",
      handle: "madeup", since: "2020-01-01T00:00:00Z", max: 10 });
    expect(p.posts).toHaveLength(1);
    expect(p.posts[0].captionData.length).toBe(200);
    expect(s.seen.some((r) => r.url.includes("..%2Fx"))).toBe(false);
  });
  it("pagespeed names come only from its own list", async () => {
    const { options } = await rig();
    const s = scripted(() => json(200, { id: "javascript:x",
      analysisUTCTimestamp: "junk", loadingExperience: { metrics: {
        __proto__x: { percentile: 1 }, constructor: { percentile: 2 },
        LARGEST_CONTENTFUL_PAINT_MS: { percentile: 2400,
          category: "<b>FAST</b>" } }, overall_category: "OTHER" } }));
    const r: any = await pageSpeed({ ...options, http: s.http,
      now: () => NOW, headerRead: { pagespeed: true } }).run("c",
      { address: "https://shop.test/", view: "desktop" });
    const f = r.report.field;
    expect(Object.keys(f.metrics)).toEqual(["LARGEST_CONTENTFUL_PAINT_MS"]);
    expect(f.metrics.LARGEST_CONTENTFUL_PAINT_MS).toEqual({
      percentile: 2400 });
    expect(f.overall).toBeUndefined();
    expect(r.report.finalAddress).toBeUndefined();
    expect(r.report.analysedAt).toBeUndefined();
    expect(r.report.notRead.map((n: any) => n.what)).toContain(
      "2 real-visitor metrics");
  });
});
