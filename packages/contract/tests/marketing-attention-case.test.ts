import { describe, expect, it } from "vitest";
import { MarketingContentCalendar }
  from "../src/marketing-art-content-calendar";
import { MarketingCreativeBrief } from "../src/marketing-art-creative-brief";
import { MarketingCopyDeliverable }
  from "../src/marketing-art-copy-deliverable";
import { MarketingVideoBrief } from "../src/marketing-art-video-brief";
import { MarketingDesignDeliverable }
  from "../src/marketing-art-design-deliverable";
import { MarketingVideoDeliverable }
  from "../src/marketing-art-video-deliverable";
import { MarketingCreativeDirection }
  from "../src/marketing-art-creative-direction";
import { MarketingProductionPlan }
  from "../src/marketing-art-production-plan";
import { loadFixture, withPath } from "./marketing-fixture";

type S = { safeParse(v: unknown): { success: boolean; error?: any } };
const issues = (s: S, v: unknown) => {
  const r = s.safeParse(v);
  return r.success ? [] : (r.error.issues as { path: unknown[];
    message: string }[]).map((i) => ({ path: i.path.join("."),
    message: i.message }));
};
const first = (s: S, v: unknown) => issues(s, v)[0]?.path ?? "";
const A = "body.attentionCase";

describe("the case is written once, in the creative brief", () => {
  const good = loadFixture("creative-brief") as any;
  const at = (p: string, v: unknown) =>
    issues(MarketingCreativeBrief, withPath(good, `${A}.case.${p}`, v));
  it("accepts the example", () => {
    expect(issues(MarketingCreativeBrief, good)).toEqual([]);
  });
  it("refuses two routes, an unknown choice, a case of another route", () => {
    const routes = good.body.attentionCase.routes;
    expect(first(MarketingCreativeBrief,
      withPath(good, `${A}.routes`, routes.slice(0, 2)))).toBe(`${A}.routes`);
    expect(first(MarketingCreativeBrief,
      withPath(good, `${A}.chosen`, "Other"))).toBe(`${A}.chosen`);
    expect(first(MarketingCreativeBrief,
      withPath(good, `${A}.chosen`, routes[1].route)))
      .toBe(`${A}.case.hook`);
  });
  it("refuses a hook missing in a language of the piece", () => {
    const both = withPath(withPath(good, "body.toneAndVoice.language",
      "both"), "body.toneAndVoice.languageMix", "English first, then Arabic");
    expect(first(MarketingCreativeBrief, both)).toBe(`${A}.case.hook.ar`);
    const ar = withPath(good, "body.toneAndVoice.language", "arabic");
    expect(first(MarketingCreativeBrief,
      withPath(ar, "body.toneAndVoice.languageMix", undefined)))
      .toBe(`${A}.case.hook.ar`);
  });
  it("refuses two fields that say the same", () => {
    const o = good.body.attentionCase.case.origin;
    const r = at("origin.thisIsNot", ` ${o.competitorsPost.toUpperCase()}. `);
    expect(r[0]?.path).toBe(`${A}.case.origin.thisIsNot`);
    const w = good.body.attentionCase.case.whoStops;
    expect(at("whoStops.named", w.who.toUpperCase())[0]?.path)
      .toBe(`${A}.case.whoStops.named`);
    const y = good.body.attentionCase.case.whyStay;
    expect(at("whyStay.staysFor", y.takeaway)[0]?.path)
      .toBe(`${A}.case.whyStay.takeaway`);
  });
  it("refuses a bare none, and all of share, save, comment empty", () => {
    for (const bare of ["none", "N/A", "-", "engagement", "تفاعل"]) {
      expect(at("share", bare)[0]?.path).toBe(`${A}.case.share`);
    }
    expect(at("share", { none: "a reason" })).toEqual([]);
    expect(at("share", { none: "none" })[0]?.path)
      .toBe(`${A}.case.share.none`);
    const all = withPath(withPath(withPath(good, `${A}.case.share`,
      { none: "private by design" }), `${A}.case.save`,
    { none: "nothing to keep" }), `${A}.case.comment`,
    { none: "closed by the platform" });
    expect(issues(MarketingCreativeBrief, all)[0]?.message)
      .toMatch(/at least one/);
  });
  it("refuses a finding that points nowhere, or at the document itself", () => {
    const f = `${A}.case.origin.findingRef`;
    expect(first(MarketingCreativeBrief,
      withPath(good, `${f}.version`, 9))).toBe(f);
    expect(first(MarketingCreativeBrief,
      withPath(good, `${f}.artifact`, "competitor-watch"))).toBe(f);
    expect(first(MarketingCreativeBrief,
      withPath(good, `${f}.artifact`, "creative-brief"))).toBe(`${f}.artifact`);
  });
  it("refuses a hook that makes a claim and names no proof", () => {
    const hook = { en: "Only 5 slots left this week.", ar: "بقيت 5 أماكن." };
    const bad = withPath(withPath(good, `${A}.case.hook`, hook),
      `${A}.routes.0.hook`, hook);
    const m = issues(MarketingCreativeBrief, bad).map((i) => i.message);
    expect(m.some((x) => /scarcity or a deadline/.test(x))).toBe(true);
    const ok = withPath(bad, `${A}.case.claims`,
      [{ claim: "Only 5 slots left, by the dispatch sheet", proof:
        "the dispatch sheet of this week, held by the client" }]);
    expect(issues(MarketingCreativeBrief, ok).filter((i) =>
      /proof/.test(i.message))).toEqual([]);
  });
  it("refuses a price in a hook with no claim row, and a superlative", () => {
    const price = withPath(good, `${A}.case.hook.en`, "From AED 190 only");
    expect(issues(MarketingCreativeBrief, price).some((i) =>
      /a price or currency/.test(i.message))).toBe(true);
    const best = withPath(good, `${A}.case.hook.en`, "The best tax advice");
    expect(issues(MarketingCreativeBrief, best).some((i) =>
      /a superlative/.test(i.message))).toBe(true);
  });
  it("refuses a promise of reach, in English and Arabic, naming it", () => {
    const e = at("whyStay.takeaway", "It will go viral for sure.");
    expect(e[0]?.message).toMatch(/go viral/);
    const a = at("whyStay.takeaway", "سينتشر هذا المنشور");
    expect(a[0]?.message).toMatch(/سينتشر/);
  });
  it("is built from the brand guidelines", () => {
    const rest = good.envelope.builtFrom
      .filter((r: any) => r.artifact !== "brand-guidelines");
    expect(first(MarketingCreativeBrief,
      withPath(good, "envelope.builtFrom", rest))).toBe("envelope.builtFrom");
  });
});

describe("the calendar: a short case per post and per reserve post", () => {
  const good = loadFixture("content-calendar") as any;
  const C = MarketingContentCalendar;
  it("accepts the example", () => expect(issues(C, good)).toEqual([]));
  it("refuses a reserve post with no case", () => {
    expect(first(C, withPath(good, "body.reservePosts.reservePosts.0.case",
      undefined))).toBe("body.reservePosts.reservePosts.0.case");
  });
  it("refuses a post with no case and a hook that is not its message's", () => {
    const rows = good.body.postAttentionCase.slice(1);
    expect(first(C, withPath(good, "body.postAttentionCase", rows)))
      .toBe("body.postAttentionCase");
    expect(first(C, withPath(good,
      "body.postAttentionCase.0.case.hook.en", "Another hook entirely")))
      .toBe("body.postAttentionCase.0.case.hook");
  });
  it("refuses a post in both languages with one hook", () => {
    expect(first(C, withPath(good, "body.postAttentionCase.0.case.hook",
      { en: good.body.postMessage[0].hook })))
      .toBe("body.postAttentionCase.0.case.hook.ar");
  });
  it("refuses a finding the calendar is not built from, and reach", () => {
    const p = "body.postAttentionCase.1.case.origin.findingRef";
    expect(first(C, withPath(good, `${p}.artifact`, "research-dossier")))
      .toBe(p);
    expect(issues(C, withPath(good, "body.postAttentionCase.1.case.whoStops",
      "this will trend everywhere"))[0]?.message).toMatch(/will trend/);
  });
});

describe("the copy points to the brief and adds its own part", () => {
  const good = loadFixture("copy-deliverable") as any;
  const C = MarketingCopyDeliverable;
  const row = "body.attentionCase.0";
  it("accepts the example", () => expect(issues(C, good)).toEqual([]));
  it("refuses a row that names no asset, or an unknown one", () => {
    expect(first(C, withPath(good, `${row}.assets`, [])))
      .toBe(`${row}.assets`);
    expect(first(C, withPath(good, `${row}.assets`, ["nope"])))
      .toBe(`${row}.assets.0`);
  });
  it("refuses an asset with no row, and twins with one hook", () => {
    expect(first(C, withPath(good, `${row}.assets`,
      [good.body.assets[0].assetId]))).toBe("body.attentionCase");
    expect(first(C, withPath(good, `${row}.hookAsWritten`,
      { en: "Only English hook" }))).toBe(`${row}.hookAsWritten.ar`);
  });
  it("refuses a case of a brief it is not built from", () => {
    expect(first(C, withPath(good, `${row}.caseOf.version`, 7)))
      .toBe(`${row}.caseOf`);
  });
  it("refuses a hook with a claim and no row of the claims log", () => {
    const hook = { en: "Booked for AED 190", ar: "احجز بـ 190 درهم" };
    const bad = withPath(good, `${row}.hookAsWritten`, hook);
    expect(issues(C, bad)[0]?.message).toMatch(/price or currency/);
    expect(first(C, withPath(bad, `${row}.claimIds`, ["nope"])))
      .toBe(`${row}.claimIds.0`);
    const log = withPath(bad, "body.claimsLog.0.id", "price");
    expect(issues(C, withPath(log, `${row}.claimIds`, ["price"])))
      .toEqual([]);
  });
});

describe("the others point to the brief and add the first frame", () => {
  const docs: [string, S][] = [["video-brief", MarketingVideoBrief],
    ["design-deliverable", MarketingDesignDeliverable],
    ["video-deliverable", MarketingVideoDeliverable]];
  it.each(docs)("%s: caseOf is in builtFrom; a first frame is given",
    (id, S) => {
      const good = loadFixture(id) as any;
      expect(issues(S, good)).toEqual([]);
      expect(first(S, withPath(good, `${A}.caseOf.version`, 7)))
        .toBe(`${A}.caseOf`);
      expect(first(S, withPath(good, `${A}.firstFrame`, undefined)))
        .toBe(`${A}.firstFrame`);
      expect(first(S, withPath(good, `${A}.copyAsset`, undefined)))
        .toBe(`${A}.copyAsset`);
      expect(issues(S, withPath(good, `${A}.firstFrame`,
        "guaranteed views for all"))[0]?.message).toMatch(/guaranteed views/);
    });
});

describe("the identity comes first in eight documents", () => {
  const all: [string, S][] = [["content-calendar", MarketingContentCalendar],
    ["creative-direction", MarketingCreativeDirection],
    ["creative-brief", MarketingCreativeBrief],
    ["video-brief", MarketingVideoBrief],
    ["copy-deliverable", MarketingCopyDeliverable],
    ["design-deliverable", MarketingDesignDeliverable],
    ["production-plan", MarketingProductionPlan],
    ["video-deliverable", MarketingVideoDeliverable]];
  it.each(all)("%s is built from the brand guidelines", (id, S) => {
    const good = loadFixture(id) as any;
    expect(issues(S, good)).toEqual([]);
    const rest = good.envelope.builtFrom
      .filter((r: any) => r.artifact !== "brand-guidelines");
    expect(first(S, withPath(good, "envelope.builtFrom", rest)))
      .toBe("envelope.builtFrom");
  });
});
