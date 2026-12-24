// LEDGER 5bf: every text of a website copy is held by language code and
// holds the chosen codes only.
import { describe, expect, it } from "vitest";
import { MarketingWebsiteCopyBody }
  from "../src/marketing-art-website-copy";
import { marketingCopyByLanguage }
  from "../src/marketing-website-copy-languages";
import { loadFixture } from "./marketing-fixture";

type Any = any; // the fixture is walked as plain JSON
const two = () => marketingCopyByLanguage(
  (loadFixture("website-copy") as Any).body) as Any;

/** The body with every by-code map cut to `code`. */
const only = (code: string, node: Any): Any => {
  if (Array.isArray(node)) return node.map((n) => only(code, n));
  if (!node || typeof node !== "object") return node;
  if ("en" in node || "ar" in node) return { [code]: node[code] };
  return Object.fromEntries(Object.entries(node)
    .filter(([k]) => !(code === "en" && (k === "gloss" || k === "arabic")))
    .map(([k, v]) => [k, only(code, v)]));
};

const issues = (b: unknown) => {
  const r = MarketingWebsiteCopyBody.safeParse(b);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
};

describe("a website copy by language code", () => {
  it.each(["en", "ar"])("takes %s alone", (code) => {
    expect(issues(only(code, two()))).toEqual([]);
  });
  it("takes both", () => {
    expect(issues(two())).toEqual([]);
  });
  it("refuses a label in a language the pages do not have", () => {
    const b = only("ar", two());
    b.pages[0].callsToAction[0].label.en = "Book";
    expect(issues(b)).toContain("pages.0.callsToAction.0.label");
  });
  it("refuses a page that lacks one of the languages", () => {
    const b = two();
    delete b.pages[1].text.ar;
    expect(issues(b)).toContain("pages.1.text");
  });
});

it("takes an English-only legal page with its Arabic notice (5bf)", () => {
  const b = two();
  b.pages.push({ ...structuredClone(b.pages[1]), path: "/privacy",
    englishOnly: true, evidence: [] });
  expect(issues(b)).toEqual([]);
});
