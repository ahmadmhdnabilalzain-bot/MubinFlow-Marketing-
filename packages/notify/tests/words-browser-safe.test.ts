// words.ts is bundled into client screens (the bell, the opt-in): an
// import of the marketing barrel broke that build (W-ACCEPT-REOPEN).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("the notification words", () => {
  it("do not import the marketing barrel", () => {
    const src = readFileSync(new URL("../src/words.ts", import.meta.url),
      "utf8");
    expect(src).not.toMatch(/from "@payroll\/marketing\/marketing"/);
  });
});
