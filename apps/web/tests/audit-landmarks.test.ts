// The client layout holds the page's one main landmark; the views
// inside it add no second one.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("one main landmark a page", () => {
  it.each(["month-view", "profile-view", "learnt-view"])("%s", (name) => {
    const s = readFileSync(new URL(
      `../src/components/client/${name}.tsx`, import.meta.url), "utf8");
    expect(s).not.toMatch(/<\/?main\b/);
  });
});
