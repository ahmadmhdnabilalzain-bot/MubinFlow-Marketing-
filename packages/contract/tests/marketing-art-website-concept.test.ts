import { describe, expect, it } from "vitest";
import {
  MarketingWebsiteConcept,
} from "../src/marketing-art-website-concept";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("website-concept");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingWebsiteConcept, withPath(good, p, v));
const at = (i: number, k: string, v: unknown, doc = good) =>
  withPath(doc, `body.landingConcepts.${i}.${k}`, v);
const first = (doc: unknown) => firstIssuePath(MarketingWebsiteConcept, doc);
const ok = (doc: unknown) => MarketingWebsiteConcept.safeParse(doc).success;
const L = "body.landingConcepts";
const set = (doc: typeof good, k: string, f: (i: number) => unknown) => {
  let d = doc;
  for (let i = 0; i < 5; i++) d = at(i, k, f(i), d);
  return d;
};

describe("website-concept", () => {
  it("accepts the pack's example", () => {
    const r = MarketingWebsiteConcept.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["seven concepts written", L, good.body.landingConcepts.slice(0, 7),
      L],
    ["two approved concepts with one headline", `${L}.1.headline`,
      "From bean to cup", `${L}.1.headline`],
    ["two approved concepts with one idea", `${L}.2.centralIdea`,
      "A bean travels down one long page to the cup.",
      `${L}.2.centralIdea`],
    ["an approved concept that is not fit", `${L}.1.fit`, "not fit",
      `${L}.1.status`],
    ["a comment still open on an approved concept",
      "body.conceptComments.0.status", "open", `${L}.0.status`],
    ["a comment answered with no answer", "body.conceptComments.1.answer",
      undefined, "body.conceptComments.1.answer"],
    ["a rejected concept with no reason", `${L}.5.rejectedWhy`, undefined,
      `${L}.5.rejectedWhy`],
    ["a concept that cites no strategy", "body.sourcesRead",
      good.body.sourcesRead.slice(1), "body.sourcesRead"],
    ["a client job that shows its concepts to the client",
      "body.conceptReview.shownToClient", true,
      "body.conceptReview.shownToClient"],
    ["lessons shown that are not listed", "body.lessonsShown", undefined,
      "body.lessonsShown"],
    ["a missing big idea", "body.theIdea.bigIdea", undefined, undefined],
    ["a colour that is not HEX", "body.lookAndMotion.colourUse.0.hex",
      "brown", undefined],
    ["a page language that is not listed", "body.pageMap.0.languages",
      ["fr"], "body.pageMap.0.languages.0"],
  ] as [string, string, unknown, string | undefined][])(
    "rejects %s, at its path", (_n, p, value, where) => {
    expect(path(p, value)).toBe(where ?? p);
  });
});

describe("a concept is a whole page design (LEDGER 4lj, 4ll)", () => {
  it.each(["lookAndFeel", "layout", "type", "palette", "heroTreatment",
    "suite", "productAndWork", "motion", "pagePicture", "message",
    "leadBelief", "headline", "statement"])(
    "refuses a concept with no %s", (k) => {
      expect(first(at(0, k, undefined))).toBe(`${L}.0.${k}`);
    });
  it("needs a picture prompt aimed at the full landing page", () => {
    expect(first(at(0, "pagePicture", { target: "hero scene",
      prompt: "a hero" }))).toBe(`${L}.0.pagePicture.target`);
  });
  it("needs a layout of sections in order, and a palette in HEX", () => {
    expect(first(at(0, "layout", ["Hero"]))).toBe(`${L}.0.layout`);
    expect(first(at(0, "palette", ["brown", "tan"])))
      .toBe(`${L}.0.palette.0`);
  });
});

describe("the five differ as whole designs (LEDGER 4ku, 4ll)", () => {
  it.each([["message", "Hero 3: message"], ["leadBelief",
    "Every bean has a path"], ["heroTreatment", "hero 0: a bean travels "
    + "down one long page to the cup."]])(
    "refuses a shared %s", (k, v) => {
      const doc = at(1, k, v, at(0, k, v));
      expect(first(doc)).toBe(`${L}.1.${k}`);
    });
  it("refuses one layout order with one palette, not one alone", () => {
    const g = good.body.landingConcepts;
    const same = at(1, "palette", g[0]!.palette, at(1, "layout",
      g[0]!.layout));
    expect(first(same)).toBe(`${L}.1.layout`);
    expect(ok(at(1, "layout", g[0]!.layout))).toBe(true);
    expect(ok(at(1, "palette", g[0]!.palette))).toBe(true);
  });
  it("refuses five concepts that carry only two statements", () => {
    expect(first(set(good, "statement", (i) => `S${i % 2}`))).toBe(L);
    expect(ok(set(good, "statement", (i) => `S${i % 3}`))).toBe(true);
    expect(first(at(0, "statement", "strategy")))
      .toBe(`${L}.0.statement`);
  });
  it("lets a screen be in two concepts, and refuses it in three", () => {
    const two = set(good, "screenIds", (i) => (i < 2 ? ["card"] : []));
    expect(ok(two)).toBe(true);
    expect(first(at(2, "screenIds", ["card"], two))).toBe(L);
  });
});

describe("the suite is shown, not one product (LEDGER 4lk)", () => {
  it("refuses a concept that covers one product", () => {
    expect(first(at(0, "suite", { live: ["Roasted beans"], coming: [],
      how: "one band" }))).toBe(`${L}.0.suite.live`);
  });
  it("accepts live products with none coming", () => {
    expect(ok(at(0, "suite", { live: ["A", "B"], coming: [],
      how: "a band each" }))).toBe(true);
  });
});

describe("no build rule at the idea stage (LEDGER 4ll)", () => {
  it("approves a concept with no real screen at all", () => {
    expect(ok(set(good, "screenIds", () => []))).toBe(true);
  });
  it("approves a concept that uses glass, orbs and floating cards", () => {
    expect(ok(at(0, "heroTreatment", "Glass orbs and floating cards "
      + "around a monolith."))).toBe(true);
  });
  it("records what a concept shows, and checks no floor on it", () => {
    expect(ok(set(good, "shows", () => "none"))).toBe(true);
    expect(ok(set(good, "shows", (i) => (i ? "output" : "product"))))
      .toBe(true);
    expect(first(at(0, "shows", "app screen"))).toBe(`${L}.0.shows`);
  });
  it("has no sector check or product floor in the schema", () => {
    expect(JSON.stringify(good)).not.toMatch(/sectorCheck|sampleData/);
    expect(first(at(0, "sectorCheck", { passed: false, note: "x" })))
      .toBe(L + ".0");
  });
});

describe("a round can be stored before five are approved (E)", () => {
  const early = (st: string, doc: typeof good = good) => withPath(
    withPath(doc, "envelope.signOff", undefined), "envelope.status", st);
  const review = early("in-review");
  const fewer = (doc: typeof good, n: number) => {
    let d = doc;
    for (let i = n; i < 5; i++) {
      d = at(i, "status", "rejected", at(i, "rejectedWhy", "no", d));
    }
    return d;
  };
  it("stores zero approved while in review or changes asked", () => {
    for (const st of ["in-review", "changes-requested", "draft"]) {
      const doc = fewer(early(st), 0);
      expect(ok(doc)).toBe(true);
    }
  });
  it("needs exactly five once signed off", () => {
    expect(first(fewer(good, 4))).toBe(L);
    expect(first(fewer(good, 0))).toBe(L);
  });
  it("needs exactly five once awaiting the owner's go, and the bench", () => {
    const own = (g: object) => withPath(review, "body.conceptReview",
      { job: "agency-only", awaitingGo: true, ...g });
    expect(first(fewer(own({ bench: "bench.json" }), 4))).toBe(L);
    expect(first(own({}))).toBe("body.conceptReview.bench");
    expect(ok(own({ bench: "bench.json" }))).toBe(true);
  });
  it("still refuses a stored round whose approved ones are twins", () => {
    const twin = at(1, "headline", "From bean to cup", review);
    expect(first(fewer(twin, 2))).toBe(`${L}.1.headline`);
  });
  it("needs the site-wide sections only when signed", () => {
    const noMap = withPath(good, "body.pageMap", undefined);
    expect(first(noMap)).toBe("body.pageMap");
    expect(ok(early("in-review", noMap))).toBe(true);
  });
});

describe("the concept is built from the brief and the website study", () => {
  it("is not built from a creative-direction", () => {
    const from = good.envelope.builtFrom.map((r: { artifact: string }) =>
      r.artifact);
    expect(from).not.toContain("creative-direction");
    expect(first(withPath(good, "envelope.builtFrom",
      good.envelope.builtFrom.slice(0, 1)))).toBe("envelope.builtFrom");
    expect(first(withPath(good, "envelope.builtFrom",
      good.envelope.builtFrom.slice(1)))).toBe("envelope.builtFrom");
  });
});

const FP = "7746eb63a07fd";
const own = (go: object | undefined) => withPath(good, "body.conceptReview",
  { job: "agency-only", bench: "bench.json",
    ...(go ? { ownerGo: go } : {}) });
const go = (o: object = {}) => ({ sheet: "sheets/five.pdf",
  set: ["bean-path", "drum-glow", "quoz-map", "cup-layers", "sack-skyline"],
  fingerprint: FP, by: { name: "The owner", role: "owner" },
  date: "2026-12-19", ...o });

describe("who sees the five concepts (LEDGER 4ld)", () => {
  it("our own site: the owner's go is on the five, and a go is needed", () => {
    expect(MarketingWebsiteConcept.safeParse(own(go())).success).toBe(true);
    expect(firstIssuePath(MarketingWebsiteConcept, own(undefined)))
      .toBe("body.conceptReview");
  });
  it("our own site: a go on another set is refused", () => {
    expect(firstIssuePath(MarketingWebsiteConcept, own(go({ set: ["bean-path",
      "drum-glow", "quoz-map", "cup-layers", "roast-clock"] }))))
      .toBe("body.conceptReview.ownerGo.set");
  });
  it("our own site: a concept changed after the go needs a new go", () => {
    const changed = withPath(own(go()),
      "body.landingConcepts.0.pagePicture",
      { target: "full landing page", prompt: "a different prompt" });
    expect(firstIssuePath(MarketingWebsiteConcept, changed))
      .toBe("body.conceptReview.ownerGo.fingerprint");
  });
  it("only the owner gives the go", () => {
    expect(firstIssuePath(MarketingWebsiteConcept, own(go({ by: { name: "x",
      role: "client" } })))).toBe("body.conceptReview.ownerGo.by.role");
  });
  it("a client job needs no go and shows nothing to the client", () => {
    expect(MarketingWebsiteConcept.safeParse(good).success).toBe(true);
    expect(good.body.conceptReview).toEqual({ job: "client",
      shownToClient: false });
  });
  it("a client job records no go and no client comment on concepts", () => {
    const go = withPath(good, "body.conceptReview", { job: "client",
      shownToClient: false, ownerGo: { sheet: "s", set: [], fingerprint: "x",
        by: { name: "n", role: "client" }, date: "2026-12-19" } });
    expect(firstIssuePath(MarketingWebsiteConcept, go)).toBeTruthy();
    const comment = withPath(good, "body.conceptComments.0.by", "client");
    expect(firstIssuePath(MarketingWebsiteConcept, comment))
      .toBe("body.conceptComments.0.by");
  });
  it("lets the owner drop a concept, kept with its reason", () => {
    const dropped = withPath(withPath(good,
      "body.landingConcepts.5.status", "dropped"),
    "body.landingConcepts.5.rejectedWhy", "The owner does not like it.");
    expect(MarketingWebsiteConcept.safeParse(dropped).success).toBe(true);
    const noReason = withPath(good, "body.landingConcepts.5.rejectedWhy",
      undefined);
    expect(firstIssuePath(MarketingWebsiteConcept, noReason))
      .toBe("body.landingConcepts.5.rejectedWhy");
  });
});
