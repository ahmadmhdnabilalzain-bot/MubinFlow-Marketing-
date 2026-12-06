import { describe, expect, it } from "vitest";
import { z } from "zod";
import type { MarketingEntry } from "../src";
import {
  exampleProblems,
  outsideFences,
  templateProblems,
  titleBlock,
} from "./marketing-pack-checks";

const schema = z.object({ body: z.object({ a: z.string(), b: z.string() }) });
const entry = (over: Partial<MarketingEntry> = {}): MarketingEntry => ({
  schema, sections: { "1. A": "a", "2. B": "b" }, header: [], ...over,
});
const tpl = (b: string) => "intro\n```\n# Brief (`client-brief`)\n"
  + `${b}\n\`\`\`\n`;
const body = "## 1. A\nx\n## 2. B\ny\n## Open items\n## Hand-off\n";

describe("titleBlock and outsideFences", () => {
  it("finds the block with the title line and no other", () => {
    const text = "```\n## Side\n```\n" + tpl(body);
    expect(titleBlock(text, "client-brief")).toContain("## 1. A");
    expect(titleBlock(text, "client-brief")).not.toContain("## Side");
  });
  it("finds nothing when there is no fence", () => {
    expect(titleBlock("# Brief (`client-brief`)\n## 1. A\n", "client-brief"))
      .toBeUndefined();
  });
  it("outsideFences drops the fenced text", () => {
    expect(outsideFences("a\n```\n## in\n```\n## out\n")).not.toContain("in");
  });
});

describe("templateProblems", () => {
  it("accepts a template that matches both ways", () => {
    expect(templateProblems("client-brief", entry(), tpl(body))).toEqual([]);
  });
  it("reports a template without a fenced title block", () => {
    expect(templateProblems("client-brief", entry(),
      "# Brief (`client-brief`)\n" + body)).toHaveLength(1);
  });
  it("reports a heading that is not a key", () => {
    const e = entry({ sections: { "1. A": "a" } });
    expect(templateProblems("client-brief", e, tpl(body)).join())
      .toMatch(/2\. B/);
  });
  it("reports a section value that is not a body key", () => {
    const e = entry({ sections: { "1. A": "a", "2. B": "zz" } });
    expect(templateProblems("client-brief", e, tpl(body)).join())
      .toMatch(/zz/);
  });
  it("reports a body key that is neither a section nor header", () => {
    const e = entry({ sections: { "1. A": "a", "2. B": "a" } });
    expect(templateProblems("client-brief", e, tpl(body)).join())
      .toMatch(/body key b/);
    const ok = entry({ sections: { "1. A": "a", "2. B": "a" },
      header: ["b"] });
    expect(templateProblems("client-brief", ok, tpl(body))).toEqual([]);
  });
  it("ignores only Open items and Hand-off", () => {
    const extra = body + "## Notes\n";
    expect(templateProblems("client-brief", entry(), tpl(extra)).join())
      .toMatch(/Notes/);
  });
});

describe("exampleProblems", () => {
  const raw = (b: object, from = "skills/client-onboarding/examples/x.md") =>
    ({ _from: from, body: b });
  it("needs _from under the producer's examples", () => {
    expect(exampleProblems("client-brief", { body: {} }, body, entry()))
      .toHaveLength(1);
    expect(exampleProblems("client-brief", raw({}, "skills/x/y.md"), body,
      entry()).join()).toMatch(/not under/);
  });
  it("accepts an example whose headings are mapped and filled", () => {
    expect(exampleProblems("client-brief", raw({ a: "x", b: ["y"] }), body,
      entry())).toEqual([]);
  });
  it("reports a heading that is not a key", () => {
    expect(exampleProblems("client-brief", raw({ a: "x", b: "y" }),
      body + "## 3. C\n", entry()).join()).toMatch(/3\. C/);
  });
  it.each([[""], [[]], [{}], [null]])(
    "reports an empty body value %j", (v) => {
      expect(exampleProblems("client-brief", raw({ a: "x", b: v }), body,
        entry()).join()).toMatch(/body\.b is empty/);
    });
  it("ignores headings inside fenced blocks", () => {
    const text = "```\n## Frame only\n```\n" + body;
    expect(exampleProblems("client-brief", raw({ a: "x", b: "y" }), text,
      entry())).toEqual([]);
  });
});
