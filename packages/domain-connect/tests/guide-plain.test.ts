// LEDGER 4nf: a domain guide is written for the least technical client.
// The real guides pass the plain check in both languages; each rule is
// shown to fail on a step that breaks it.
import { describe, expect, it } from "vitest";
import { MARKETING_GUIDES } from "../src/guide";
import {
  actionsIn, marketingPlainProblems, PLAIN_MAX_WORDS, stepProblems,
} from "../src/guide-plain-check";
import { plainScreensOnDisk } from "../src/guide-pictures";
import type { Guide, GuideStep, Lang } from "../src/guide-types";

const known = plainScreensOnDisk();
const PLAIN = ["cloudflare", "godaddy", "tasjeel"]
  .map((id) => MARKETING_GUIDES.find((g) => g.id === id) as Guide);
const withStep = (g: Guide, id: string, f: (s: GuideStep) => GuideStep) =>
  ({ ...g, steps: g.steps.map((s) => s.id === id ? f(s) : s) });
const say = (en: string, ar = "اضغط «Save».") => ({ en, ar });

describe("the plain guides pass the plain check", () => {
  it.each(PLAIN.flatMap((g) => (["en", "ar"] as Lang[]).map((l) =>
    [g.id, l] as [string, Lang])))("%s (%s)", (id, lang) => {
    const g = PLAIN.find((x) => x.id === id) as Guide;
    expect(marketingPlainProblems(g, lang, known)).toEqual([]);
  });
});

describe("each plain rule fails on a step that breaks it", () => {
  const cf = PLAIN.find((g) => g.id === "cloudflare") as Guide;
  const bad = (en: string, ar?: string) =>
    marketingPlainProblems(withStep(cf, "add-save",
      (s) => ({ ...s, text: say(en, ar) })), "en", known);
  it("a sentence over the word limit", () => {
    const long = Array(PLAIN_MAX_WORDS + 1).fill("word").join(" ");
    expect(bad(`Click "Save". ${long}.`).join()).toMatch(/over 15 words/);
    expect(stepProblems(`${long}.`, "ar").join()).toMatch(/over 15/);
  });
  it("two actions in one step", () => {
    expect(bad('Click "Save", then click "Cancel".').join())
      .toMatch(/more than one action/);
    expect(actionsIn("اضغط «Save» ثم اضغط «Cancel».", "ar")).toBe(2);
  });
  it("a term used before it is explained", () => {
    const g = withStep({ ...cf, steps: cf.steps.slice(1) }, "log-in",
      (s) => ({ ...s, text: say("Log in. The TTL is the wait time.") }));
    expect(marketingPlainProblems(g, "en", known).join())
      .toMatch(/"record" is used before it is explained/);
    const h = withStep(cf, "log-in",
      (s) => ({ ...s, text: say("Log in. You will see the TTL.") }));
    expect(marketingPlainProblems(h, "en", known).join())
      .toMatch(/"TTL" is used before it is explained/);
  });
  it("a step that has a screen but does not show it", () => {
    const g = withStep(cf, "check-list", ({ pic: _p, ...s }) => s);
    expect(marketingPlainProblems(g, "en", known).join())
      .toMatch(/its screen exists but the step does not show it/);
  });
  it("a picture without its red box, or one that is not masked", () => {
    const a = withStep(cf, "check-list", (s) => ({ ...s,
      pic: { screen: "cloudflare.check-list" } }));
    expect(marketingPlainProblems(a, "en", known).join())
      .toMatch(/without a red box/);
    const b = withStep(cf, "check-list", (s) => ({ ...s,
      pic: { screen: "cloudflare.check-list", mark: "nowhere" } }));
    expect(marketingPlainProblems(b, "en", known).join())
      .toMatch(/no masked picture/);
  });
  it("a screen we hold that no step shows", () => {
    const g = { ...cf, steps: cf.steps.filter((s) =>
      s.pic?.screen !== "cloudflare.check-list") };
    expect(marketingPlainProblems(g, "en", known).join())
      .toMatch(/cloudflare\.check-list: a picture no step shows/);
  });
});
