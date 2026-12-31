// One line for one fact, and an answer others hang on reopens them
// when it changes (the cold reader's rulings on LEDGER 5dq).
import { describe, expect, it } from "vitest";
import { marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";
import { marketingLinesMissing, marketingReopened }
  from "../../../src/marketing/services/intake-lines";

const ids = () =>
  marketingIntakeSet("website").stages.flatMap((x) => x.questions);
const words = (id: string) => ids().find((q) => q.id === id)!
  .en.join(" ");
const open = (site: string) => marketingLinesMissing({
  service: "website", sector: "software",
  floor: { site: { value: site, at: "", said: "0" } } } as never);

describe("one line for one fact", () => {
  it("asks each service once: stories, or what the site leaves out", () => {
    expect(open("none")).toContain("serviceStories");
    expect(open("none")).not.toContain("serviceDetail");
    expect(open("demo.ae")).toContain("serviceDetail");
    expect(open("demo.ae")).not.toContain("serviceStories");
  });
  it("asks prices, pictures and the date once on a website", () => {
    expect(words("serviceStories")).not.toMatch(/price/);
    expect(words("serviceDetail")).not.toMatch(/price/);
    expect(ids().map((q) => q.id)).not.toContain("realPictures");
    expect(words("pictures")).toMatch(/screenshots/);
    expect(words("assets")).not.toMatch(/logo|photo/);
    expect(words("dateAgreed")).not.toMatch(/What start date/);
  });
});

describe("an answer others hang on", () => {
  it.each([["rebrand", ["tradeName", "nameSpelling", "domain"]],
    ["domain", ["mailbox", "publicEmail"]],
    ["logoFiles", ["brandColours"]]])("a new %s opens what hangs on it",
    (line, hang) => {
      const at = (value: string) => ({ value, at: "", said: "0" });
      const was = Object.fromEntries([line, ...hang]
        .map((f) => [f, at("before")]));
      const r = marketingReopened("website", was as never,
        { ...was, [line]: at("after") } as never, new Set([line]));
      expect(r.opened.sort()).toEqual([...hang].sort());
    });
});
