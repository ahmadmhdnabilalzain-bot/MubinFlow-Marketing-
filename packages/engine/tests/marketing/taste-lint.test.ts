// Taste lint: invented stand-in lines only; no client text.
import { describe, expect, it } from "vitest";
import {
  MARKETING_TASTE_ENTRIES, marketingTasteLint,
} from "../../src/marketing/taste-lint";

const lint = (text: string, extra: object = {}) => {
  const r = marketingTasteLint({ text, ...extra });
  if (!r.ok) throw new Error(r.message);
  return r.result;
};
const ids = (text: string, extra: object = {}) =>
  lint(text, extra).findings.map((f) => f.id);

describe("entries", () => {
  it("gives every entry a reason and a fix", () => {
    for (const e of MARKETING_TASTE_ENTRIES) {
      expect(e.reason.length).toBeGreaterThan(8);
      expect(e.fix.length).toBeGreaterThan(5);
    }
  });
  it("has unique ids", () => {
    const all = MARKETING_TASTE_ENTRIES.map((e) => e.id);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("English", () => {
  it("finds a staged contrast with its place and reason", () => {
    const t = "Our van is not just a van, but a promise.";
    const f = lint(t).findings.find((x) => x.id === "en-not-just")!;
    expect(t.slice(f.start, f.end)).toBe(f.excerpt);
    expect(f.reason).toContain("contrast");
    expect(lint(t).verdict).toBe("fix");
  });
  it("finds stock verbs and adjectives", () => {
    expect(ids("Unlock a seamless experience.")).toEqual(
      ["en-stock-verb", "en-stock-adjective"]);
  });
  it("passes plain copy", () => {
    const r = lint("The shop opens at 9. Two bakers start at 4.");
    expect(r.verdict).toBe("clean");
    expect(r.findings).toEqual([]);
  });
  it("lets one weak tell watch, three together fix", () => {
    expect(lint("It is truly warm.").verdict).toBe("watch");
    const r = lint("It is truly, incredibly, absolutely warm.");
    expect(r.verdict).toBe("fix");
    expect(r.open).toBe(3);
  });
  it("finds chat residue and placeholders", () => {
    expect(ids("Certainly! Your company name here.")).toEqual(
      ["en-chat-residue", "en-placeholder"]);
  });
  it("finds three sentences with the same opener", () => {
    const t = "We bake. We sell. We deliver. Done at noon.";
    expect(ids(t)).toContain("en-same-opener");
  });
  it("flags dashes used as the joint", () => {
    const t = "One — two — three — four.";
    expect(ids(t)).toContain("en-dash-joint");
  });
});

describe("Arabic", () => {
  it("finds a brochure phrase", () => {
    const f = lint("نقدم لكم تجربة استثنائية").findings;
    expect(f.map((x) => x.id)).toEqual(["ar-we-offer", "ar-exceptional"]);
    expect(f[0]!.excerpt).toBe("نقدم لكم");
  });
  it("matches through vowel marks and tatweel", () => {
    expect(ids("حُلُولٌ مُتَكَامِلَة")).toEqual(["ar-integrated"]);
    expect(ids("حلولـ متكاملة")).toEqual(["ar-integrated"]);
    expect(ids("حلول   متكاملة")).toEqual(["ar-integrated"]);
  });
  it("does not match inside a longer word", () => {
    expect(ids("هلالين")).toEqual([]);
  });
  it("flags full vowel marks on running copy", () => {
    const t = "كَتَبَ الْوَلَدُ الدَّرْسَ فِي الْبَيْتِ بَعْدَ الْمَدْرَسَةِ";
    expect(ids(t)).toContain("ar-over-vowelled");
  });
  it("flags three sentences opening with the same word", () => {
    const t = "إن الخبز طازج. إن الشاي ساخن. إن المكان قريب.";
    expect(ids(t)).toContain("ar-same-opener");
  });
  it("runs both sets on mixed text", () => {
    const f = ids("Unlock more. حلول متكاملة");
    expect(f).toEqual(["en-stock-verb", "ar-integrated"]);
  });
});

describe("Gulf cliches", () => {
  it("finds a skyline and a dune as cliches", () => {
    const r = lint("A drone over the skyline, then the dunes.");
    expect(r.findings.map((f) => f.kind)).toEqual(["cliche", "cliche"]);
    expect(r.verdict).toBe("fix");
  });
  it("lets a lantern stand in the season, not outside it", () => {
    expect(ids("A lantern on the table.")).toEqual(["gulf-en-lantern"]);
    expect(ids("A lantern on the table.", { season: "Ramadan" }))
      .toEqual([]);
  });
  it("finds the Arabic lantern and tradition line", () => {
    expect(ids("فانوس يجمع بين الأصالة والمعاصرة")).toEqual(
      ["gulf-ar-lantern", "gulf-ar-tradition"]);
  });
});

describe("reasons on file", () => {
  it("waives a tell with a reason, and keeps it listed", () => {
    const r = lint("Skyline at dusk.", { reasons: {
      "gulf-en-skyline": "The idea is the view from the client's office." } });
    expect(r.findings[0]!.waivedBy).toContain("client's office");
    expect(r.waived).toBe(1);
    expect(r.verdict).toBe("clean");
  });
  it("refuses a reason too short to be one", () => {
    const r = marketingTasteLint({ text: "x",
      reasons: { "en-hedge": "ok" } });
    expect(r.ok).toBe(false);
  });
  it("refuses input that is not text", () => {
    expect(marketingTasteLint({ text: 5 }).ok).toBe(false);
    expect(marketingTasteLint(null).ok).toBe(false);
  });
});
