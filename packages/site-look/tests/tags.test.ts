import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../src/chromium";
import { inspectTags } from "../src/tags-inspect";
import { LOCAL_RULES, serveTags, type TagSite } from "./kit-tags";

const d = findChromium() !== null ? describe : describe.skip;
let site: TagSite;
beforeAll(async () => { site = await serveTags(); });
afterAll(async () => { await site.close(); });

const run = (path: string) => inspectTags({ allowLocal: true,
  seconds: 20, rules: LOCAL_RULES, settleMs: 700,
  files: undefined as never }, `${site.url}${path}`, [site.host]);
const row = (r: Awaited<ReturnType<typeof run>>, v: string) =>
  r.tags.find((t) => t.vendor === v);
const codes = (r: Awaited<ReturnType<typeof run>>) =>
  r.issues.map((i) => i.code);

d("the tag inspector on a small local site", () => {
  it("finds hits before consent, after accept and after reject",
    async () => {
      const r = await run("/leaky");
      expect(r.banner).toMatchObject({ present: true, firstLayer: {
        accept: true, reject: true, manage: true } });
      expect(row(r, "meta")).toMatchObject({ ids: ["111"],
        events: ["PageView", "Purchase"], beforeChoice: true,
        afterAccept: true, afterReject: false });
      expect(row(r, "snapchat")).toMatchObject({ ids: ["snap-9"],
        beforeChoice: false, afterAccept: true });
      expect(row(r, "google")).toMatchObject({ libraryLoaded: true,
        afterReject: true });
      expect(codes(r)).toEqual(expect.arrayContaining([
        "fires-before-choice", "fires-after-reject",
        "no-consent-mode"]));
      expect(r.note).toMatch(/within the rules we hold/);
    });

  it("a clean page fires nothing before and nothing after reject",
    async () => {
      const r = await run("/clean");
      expect(row(r, "meta")).toMatchObject({ ids: ["222"],
        beforeChoice: false, afterAccept: true, afterReject: false });
      expect(row(r, "tiktok")).toMatchObject({ ids: ["TT1"],
        afterAccept: true });
      expect(r.consentMode.declared).toBe(true);
      expect(codes(r).filter((c) => c.startsWith("fires-"))).toEqual([]);
    });

  it("reads an Arabic banner's choices", async () => {
    const r = await run("/ar");
    expect(r.banner.firstLayer).toEqual({ accept: true, reject: true,
      manage: true });
    expect(row(r, "meta")).toMatchObject({ afterAccept: true });
  });

  it("flags tags with no banner, and a banner with no reject",
    async () => {
      const n = await run("/nobanner");
      expect(row(n, "meta")).toMatchObject({ beforeChoice: true,
        libraryLoaded: true });
      expect(codes(n)).toEqual(expect.arrayContaining([
        "tags-without-banner", "fires-before-choice"]));
      const o = await run("/onlyaccept");
      expect(o.banner.firstLayer.reject).toBe(false);
      expect(codes(o)).toContain("no-reject-first-layer");
    });

  it("sees every event and delivers none of them", async () => {
    await run("/leaky");
    const sent = site.paths.filter((p) =>
      /^\/(tr|p|g\/collect|api\/v2\/pixel)\?/.test(p));
    expect(sent).toEqual([]);
    expect(site.paths.some((p) => p.startsWith("/gtag/js"))).toBe(true);
  });
});
