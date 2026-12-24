// W-GATES-REACH 1: every pack check runs where the work is made, and
// none can answer "not run".
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MARKETING_PACK_ADAPTERS, MARKETING_PACK_GATES, marketingRunPackGates,
  marketingRunSiteGates,
} from "../../../src/marketing/services/toolhost-pack-gates";

const at = (f: string) => readFileSync(new URL(
  `../../../src/marketing/services/${f}`, import.meta.url), "utf8");
const campaign = (platform: string, o: { daily?: string; bid?: string;
  match?: string[]; negatives?: unknown[] } = {}) => ({
  account: { platform, conversions: [{ action: "lead", role: "primary" }],
    economics: { allowedCost: "200.00" } },
  campaigns: { campaigns: [{ name: "c", bidStrategy: o.bid
    ?? "Maximise conversions", dailyBudget: o.daily ?? "300.00" }] },
  targeting: { keywords: [{ keyword: "ac repair",
    matchTypes: o.match ?? ["exact"] }], negatives: o.negatives ?? [] },
  ads: { ads: [{ headlines: [{ text: "One" }, { text: "Two" },
    { text: "Three" }], descriptions: [{ text: "a" }, { text: "b" }] }] },
});

describe("reach 1: no gate can say not run", () => {
  it("no runner has a way to say it", () => {
    expect(at("pack-gate-words.ts") + at("pack-gate-other.ts")
      + at("toolhost-pack-gates.ts")).not.toMatch(/missing|not run/i);
  });
  it("every gate has a runner and a step", () => {
    for (const g of MARKETING_PACK_GATES) {
      expect(MARKETING_PACK_ADAPTERS[g.script], g.script).toBeTruthy();
      expect(g.artifacts.length + (g.at === "site-build" ? 1 : 0),
        g.script).toBeGreaterThan(0);
    }
  });
  it("a Google build is held to its match types and budget", async () => {
    const r = await marketingRunPackGates("campaign-build", campaign(
      "Google Ads", { match: ["broad"], bid: "Manual clicks" }));
    expect(r.faults.join()).toMatch(/Broad match needs Smart Bidding/);
    expect(r.faults.join()).toMatch(/no negative list/i);
  });
  it("a TikTok build under the daily minimum is refused", async () => {
    const r = await marketingRunPackGates("campaign-build",
      campaign("TikTok Ads", { daily: "50.00" }));
    expect(r.faults.join()).toMatch(/under the USD 50 minimum/);
  });
  it("a Meta build that buys too little is told", async () => {
    const r = await marketingRunPackGates("campaign-build",
      campaign("Meta Ads", { daily: "20.00" }));
    expect(r.advice.join()).toMatch(/learning needs 50/);
  });
  it("a sound build of any platform is not refused", async () => {
    for (const p of ["Google Ads", "TikTok Ads", "Meta", "Snapchat",
      "LinkedIn Ads"]) {
      const r = await marketingRunPackGates("campaign-build", campaign(p));
      expect(r.faults, p).toEqual([]);
    }
  });
  it("a measurement plan's key events and retention are read", async () => {
    const r = await marketingRunPackGates("measurement-plan", {
      consentPrivacy: { retentionMonths: 2 }, events: { list: [{ keyEvent: true,
        event: `lead_${"x".repeat(40)}` }] } });
    expect(r.faults.join()).toMatch(/over 40 characters/);
    expect(r.advice.join()).toMatch(/Retention is 2/);
  });
  it("a built page meets the page checks", async () => {
    const r = await marketingRunSiteGates([
      { path: "index.html", content: "<html><body><img src=a.png>"
        + "</body></html>" },
      { path: "a.css", content: "a { transition: width 2s; }" },
      { path: "_headers", content: "/*\n  Content-Security-Policy: "
        + "script-src 'unsafe-eval'\n" }]);
    const all = [...r.faults, ...r.advice].join("\n");
    expect(all).toMatch(/no lang attribute/);
    expect(all).toMatch(/unsafe-eval/);
    expect(all).toMatch(/a\.css/);
  });
  it("a caption with no platform is still measured", async () => {
    const r = await marketingRunPackGates("copy-deliverable", { assets: [
      { heading: "Caption", placement: "feed", headline: [], body: [
        { words: "#a #b #c #d #e #f" }], callToAction: { label: "x" } }] });
    expect(r.faults.join()).toMatch(/too many hashtags/);
  });
});

describe("reach 4: an Arabic headline on a picture", () => {
  it("is counted as Arabic words, not English ones", async () => {
    const r = await marketingRunPackGates("copy-deliverable", {
      assets: [{ heading: "Instagram static post", headline: [{ words:
        "واحد اثنان ثلاثة أربعة خمسة ستة سبعة ثمانية" }] }] });
    const said = [...r.faults, ...r.advice].join();
    expect(said).not.toMatch(/English has/);
    expect(said).toMatch(/Arabic has 8 words/);
  });
});

describe("reach live: a redirect page is not a page", () => {
  it("is not held to a heading or a viewport", async () => {
    const r = await marketingRunSiteGates([{ path: "index.html", content:
      '<html><head><meta http-equiv="refresh" content="0; url=/en/">'
      + "</head></html>" }]);
    expect(r.faults.join()).not.toMatch(/index\.html/);
  });
});
