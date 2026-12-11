import { describe, expect, it } from "vitest";
import { buildQueries, findRivals, igFromProvider, liveSearch,
  nicheScore, uaeSignals } from "../src";
import { brief, recordedIg, recordedSearch, recordedSites, sites }
  from "./kit";

const now = new Date("2026-12-11T00:00:00Z");
const run = () => findRivals(brief, { search: recordedSearch(),
  sites: recordedSites(), instagram: recordedIg(), now });

describe("queries", () => {
  it("covers English, Arabic, places and Instagram", () => {
    const q = buildQueries(brief);
    expect(q).toContain("cribs Dubai");
    expect(q).toContain("cots UAE");
    expect(q.some((x) => x.startsWith("site:instagram.com"))).toBe(true);
    expect(q.some((x) => /[؀-ۿ]/u.test(x))).toBe(true);
  });
});

describe("niche", () => {
  it("scores a toy shop low and a cot shop high", () => {
    const toys = nicheScore(brief.categories, ["Baby toys", "Plush"]);
    const cots = nicheScore(brief.categories, ["Cribs", "Cots"]);
    expect(toys.score).toBe(0);
    expect(cots.score).toBeGreaterThan(0.4);
  });
});

describe("UAE signals", () => {
  it("counts phone, AED, address and domain", () => {
    expect(uaeSignals(sites["littlehaven.example"]!))
      .toEqual(["phone", "aed", "address"]);
    expect(uaeSignals(sites["cotandcrib.ae"]!))
      .toEqual(["phone", "address", "domain"]);
    expect(uaeSignals(sites["riyadhcribs.example"]!)).toEqual([]);
  });
});

describe("findRivals", () => {
  it("ranks furniture shops and rejects the wrong ones", async () => {
    const r = await run();
    expect(r.top.map((s) => s.host).sort())
      .toEqual(["cotandcrib.ae", "littlehaven.example"]);
    const why = Object.fromEntries(r.rejected.map((x) =>
      [x.host, x.reason]));
    expect(why["tinytoys.example"]).toMatch(/different line/);
    expect(why["riyadhcribs.example"]).toMatch(/not clearly UAE/);
    expect(why["unverified.example"]).toMatch(/not verified/);
    expect(why["unknownv.example"]).toMatch(/status unknown/);
    expect(why["nohandle.example"]).toMatch(/no Instagram handle/);
    expect(r.top.every((s) => s.verified === true)).toBe(true);
  });
  it("finds a handle by search when the site has no link", async () => {
    const r = await run();
    expect(r.top.find((s) => s.host === "cotandcrib.ae")?.handle)
      .toBe("cotandcribuae");
  });
  it("keeps evidence and posting counts", async () => {
    const r = await run();
    const lh = r.top.find((s) => s.host === "littlehaven.example")!;
    expect(lh.posts90d).toBe(20);
    expect(lh.nicheEvidence.length).toBeGreaterThan(0);
    expect(lh.uaeSignals.length).toBeGreaterThanOrEqual(2);
  });
  it("breaks a niche tie by followers then posting", async () => {
    const r = await findRivals(brief, { search: recordedSearch(),
      sites: recordedSites(), instagram: recordedIg(), now, top: 1,
      minNiche: 0.3 });
    expect(r.top).toHaveLength(1);
    expect(r.rejected.some((x) => /below the top/.test(x.reason)))
      .toBe(true);
  });
});

describe("providers", () => {
  it("live adapters are off without a key", async () => {
    await expect(liveSearch(undefined).search("x")).rejects.toThrow(/off/);
  });
  it("verified stays unknown when the provider omits it", async () => {
    const ig = igFromProvider({
      account: async () => ({ ok: true, account: { followers: 5 } }),
      posts: async () => ({ ok: true, posts: [1, 2] }) }, {});
    const p = await ig.profile("x");
    expect(p?.verified).toBeUndefined();
    expect(await ig.postsSince("x", "2026-01-01")).toBe(2);
  });
});
