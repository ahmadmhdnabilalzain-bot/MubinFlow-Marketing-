// Runs the real checkers on the held-out vetting set. Needs the tools
// of lab/w-arabic/setup.md (ARABIC_TOOLS_LIVE=1); it is not skipped
// by accident: without that variable the file says so and passes
// nothing else.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { vetAll, type VetSet } from "../src/vet";

const live = process.env["ARABIC_TOOLS_LIVE"] === "1";
const set = (f: string) => JSON.parse(fs.readFileSync(new URL(
  `../../../lab/w-arabic/vet/${f}`, import.meta.url), "utf8")) as VetSet;

describe.runIf(live)("the real checkers on known-bad Arabic", () => {
  it("keep their catch rate and their false alarms on the held-out set",
    async () => {
      const by = Object.fromEntries((await vetAll(set("set-heldout.json")))
        .map((s) => [s.tool, s]));
      expect(by["languagetool"]!.caughtAll[0]).toBeGreaterThanOrEqual(14);
      expect(by["camel"]!.caughtAll[0]).toBeGreaterThanOrEqual(12);
      expect(by["camel"]!.falseAlarms).toBeLessThanOrEqual(2);
      expect(by["rules"]!.falseAlarms).toBe(0);
      expect(by["all together"]!.caughtAll[0]).toBeGreaterThanOrEqual(21);
    }, 600_000);
});

describe.skipIf(live)("the real checkers (not installed here)", () => {
  it("are run by the lab vetting; set ARABIC_TOOLS_LIVE=1 to run them",
    () => { expect(live).toBe(false); });
});
