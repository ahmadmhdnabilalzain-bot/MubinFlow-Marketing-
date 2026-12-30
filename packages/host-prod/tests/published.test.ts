// LEDGER 5dq: every published output has its door; the rest say why
// they need none. A new artifact with neither fails here.
import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import { NOT_PUBLISHED, PUBLISHED } from "../src/published";

it("lists every artifact once, with a door or a reason", () => {
  const listed = [...Object.keys(PUBLISHED),
    ...Object.values(NOT_PUBLISHED).flat()];
  expect(listed.sort())
    .toEqual(MARKETING_ARTIFACTS.map((a) => a.id).sort());
});

it("each door it names does call the door", () => {
  const files = [...new Set(Object.values(PUBLISHED))];
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) {
    const code = fs.readFileSync(
      path.join(__dirname, "..", "src", file), "utf8");
    expect(code, file).toMatch(/publicDoor\(/);
  }
});
