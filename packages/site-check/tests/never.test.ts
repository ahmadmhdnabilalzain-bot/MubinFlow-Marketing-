import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { A11Y_NEVER, BAR_NEVER } from "../src/never";

const dir = join(__dirname, "../../../skills/web-developer/checklists");
const listed = new Set(["anti-patterns.md", "anti-patterns-2.md"]
  .flatMap((f) => [...readFileSync(join(dir, f), "utf8")
    .matchAll(/^### ([A-Z]\d+)\./gm)].map((m) => m[1]!)));

describe("the never-list ids", () => {
  it("reads the ids of both checklist files", () => {
    expect(listed.has("L7")).toBe(true);
    expect(listed.has("D5")).toBe(true);
  });

  it("names only items that are on the list", () => {
    const used = [...Object.values(BAR_NEVER), ...Object.values(A11Y_NEVER)]
      .flat();
    expect(used.length).toBeGreaterThan(8);
    for (const id of used) expect(listed, id).toContain(id);
  });

  it("covers every check the bar makes", () => {
    for (const id of ["voids", "font sizes", "type ratio", "overflow",
      "covered controls", "states", "placeholders", "timing", "arabic",
      "first frame"]) expect(Object.keys(BAR_NEVER)).toContain(id);
  });
});
