import { describe, expect, it } from "vitest";
import {
  MarketingBrandSource,
  marketingBrandKept,
  marketingBrandSourceProblems,
  marketingConceptBrandProblems,
  marketingDesignBrandProblems,
} from "../src/marketing-brand-source";
import { MarketingWebsiteDesign } from "../src/marketing-art-website-design";
import { checkConceptLoop } from "../src/marketing-landing-concepts";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

// LEDGER 4lu: an existing brand is kept; none means the logo job first.
const existing = {
  kind: "existing",
  logo: { file: "client/logo.svg", from: "client-upload" },
  colours: [{ hex: "0B3D91", from: "current-site" },
    { hex: "F2A900", from: "client-upload" }],
  fonts: [{ name: "Cairo", from: "current-site" }],
  tone: [{ note: "warm and plain", from: "current-site" }],
  confirmedByClient: true,
} as const;

describe("brand source", () => {
  it("accepts an existing brand and none", () => {
    expect(MarketingBrandSource.safeParse(existing).success).toBe(true);
    expect(MarketingBrandSource.safeParse({ kind: "none" }).success)
      .toBe(true);
  });
  it("refuses a brand with no logo or colour", () => {
    const { logo: _l, ...noLogo } = existing;
    expect(MarketingBrandSource.safeParse(noLogo).success).toBe(false);
    // a logo read off a site has colours to read with it
    const site = { ...existing,
      logo: { file: "client/logo.svg", from: "current-site" } };
    expect(MarketingBrandSource.safeParse({ ...site, colours: [] })
      .success).toBe(false);
  });
  it("takes an uploaded logo with no colours yet: the file has them", () => {
    const r = MarketingBrandSource.safeParse({ ...existing, colours: [] });
    expect(r.success).toBe(true);
    expect(marketingBrandKept(r.data!)).toMatchObject({ colours: [] });
  });
  it("lets a confirmed existing brand through", () => {
    expect(marketingBrandSourceProblems(existing)).toEqual([]);
  });
  it("refuses an existing brand the client has not confirmed", () => {
    expect(marketingBrandSourceProblems({ ...existing,
      confirmedByClient: false })).toHaveLength(1);
  });
  it("refuses none without an approved logo", () => {
    expect(marketingBrandSourceProblems({ kind: "none" })).toHaveLength(1);
    expect(marketingBrandSourceProblems({ kind: "none" },
      { delivered: true, approved: false })).toHaveLength(1);
  });
  it("lets none through with an approved logo", () => {
    expect(marketingBrandSourceProblems({ kind: "none" },
      { delivered: true, approved: true, file: "logo.svg" })).toEqual([]);
  });
  it("refuses a source that is not recorded", () => {
    expect(marketingBrandSourceProblems(undefined)).toHaveLength(1);
  });
});

const kept = marketingBrandKept(MarketingBrandSource.parse(existing))!;

describe("the brand is kept by a concept", () => {
  const c = { id: "c1", palette: ["0B3D91", "F2A900", "FFFFFF"],
    logo: "client/logo.svg" };
  it("passes when the logo and colours are carried", () => {
    expect(marketingConceptBrandProblems(c, kept)).toEqual([]);
  });
  it("refuses a palette that drops a brand colour", () => {
    const r = marketingConceptBrandProblems({ ...c,
      palette: ["0B3D91", "FFFFFF"] }, kept);
    expect(r.join()).toMatch(/F2A900.*an existing brand is kept/);
  });
  it("refuses another logo, and no logo", () => {
    expect(marketingConceptBrandProblems({ ...c, logo: "new.svg" }, kept)
      .join()).toMatch(/replaces the logo/);
    const { logo: _l, ...none } = c;
    expect(marketingConceptBrandProblems(none, kept).join())
      .toMatch(/does not carry the recorded logo/);
  });
  it("derives the brand to keep from an approved logo for none", () => {
    expect(marketingBrandKept({ kind: "none" })).toBeNull();
    expect(marketingBrandKept({ kind: "none" }, { delivered: true,
      approved: true, file: "l.svg", colours: ["112233"] }))
      .toEqual({ logo: "l.svg", colours: ["112233"] });
  });
});

describe("the brand is kept by the design", () => {
  it("passes with the logo and every colour", () => {
    expect(marketingDesignBrandProblems({ logo: "client/logo.svg",
      colours: ["0B3D91", "F2A900", "000000"] }, kept)).toEqual([]);
  });
  it("refuses a missing colour and a replaced logo", () => {
    const r = marketingDesignBrandProblems({ logo: "x.svg",
      colours: ["0B3D91"] }, kept);
    expect(r).toHaveLength(2);
  });
  it("is checked inside the design document", () => {
    const good = loadFixture("website-design");
    const at = (v: unknown) => firstIssuePath(MarketingWebsiteDesign,
      withPath(good, "body.brand", v));
    expect(at({ logo: "client/logo.svg", colours: ["0B3D91", "F2A900"],
      kept })).toBe("");
    expect(at({ logo: "client/logo.svg", colours: ["0B3D91"], kept }))
      .toBe("body.brand");
  });
});

describe("the concept loop refuses a concept that drops the brand", () => {
  it("is wired into checkConceptLoop", () => {
    const issues: string[] = [];
    const ctx = { addIssue: (i: { message: string }) =>
      issues.push(i.message) } as never;
    const one = { id: "c1", status: "approved", fit: "fit",
      headline: "h", centralIdea: "i", layout: ["a", "b", "c"],
      message: "m", leadBelief: "b", heroTreatment: "t", screenIds: [],
      statement: "S1", palette: ["AA0000", "BB0000"] } as never;
    checkConceptLoop([one], [], false, [], ctx, kept);
    expect(issues.join()).toMatch(/an existing brand is kept/);
  });
});

// am-9: a kept logo may be one file or a list; a joined string is read
// (legacy) but refused at signing.
import {
  marketingLogoFiles, marketingLogoKept, marketingLogoSignProblems,
} from "../src/marketing-brand-source";

const JOINED = "a-ink.svg, a-paper.svg, favicon.svg, app-icon.png";
describe("am-9: the kept logo files", () => {
  it("reads one file, a list, a joined string and spaces", () => {
    expect(marketingLogoFiles("x.svg")).toEqual(["x.svg"]);
    expect(marketingLogoFiles(["x.svg", "y.svg"])).toEqual(["x.svg",
      "y.svg"]);
    expect(marketingLogoFiles(JOINED)).toEqual(["a-ink.svg",
      "a-paper.svg", "favicon.svg", "app-icon.png"]);
    expect(marketingLogoFiles(" x.svg ;y.svg,, x.svg")).toEqual(["x.svg",
      "y.svg"]);
  });
  it("keeps the primary first and accepts any kept file", () => {
    const src = { ...existing, logo: { file: JOINED, from:
      "client-upload" } };
    expect(MarketingBrandSource.safeParse(src).success).toBe(true);
    const k = marketingBrandKept(src as never)!;
    expect(k.logo).toBe("a-ink.svg");
    expect(marketingLogoKept("favicon.svg", k)).toBe(true);
    expect(marketingLogoKept("a-ink.svg", k)).toBe(true);
    expect(marketingLogoKept("other.svg", k)).toBe(false);
    expect(marketingConceptBrandProblems({ id: "c", palette:
      ["0B3D91", "F2A900"], logo: "other.svg" }, k).join())
      .toMatch(/replaces the logo/);
  });
  it("refuses a joined string at signing, not a list or one name", () => {
    const f = (file: unknown) => marketingLogoSignProblems({
      ...existing, logo: { file, from: "client-upload" } });
    expect(f(JOINED).join()).toMatch(/logo-file-joined/);
    expect(f(["a.svg", "b.svg"])).toEqual([]);
    expect(f("one.svg")).toEqual([]);
  });
});
