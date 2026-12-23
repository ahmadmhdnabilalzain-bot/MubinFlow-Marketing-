import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { normalise, parseEbur128 } from "../src";

/** Run in a child, so a loop that never ends fails instead of hanging. */
const inChild = (text: string): string => execFileSync(process.execPath,
  ["--max-old-space-size=256", "--import", "tsx", "-e",
    "import('./src/normalise.ts').then((m) => process.stdout.write("
    + `JSON.stringify((m.default ?? m).normalise(${JSON.stringify(text)},`
    + " 'ar'))))"],
  { cwd: new URL("..", import.meta.url), timeout: 30_000,
    stdio: ["ignore", "pipe", "ignore"] }).toString();

describe("read-back numbers", () => {
  it("reads an Arabic line that says one", () => {
    expect(JSON.parse(inChild("درهم واحد فقط"))).toEqual(["درهم", "1", "فقط"]);
    expect(JSON.parse(inChild("مرة واحدة"))).toEqual(["مره", "1"]);
    expect(JSON.parse(inChild("مئة وواحد"))).toEqual(["101"]);
  }, 100_000);

  it("keeps digits said one by one apart, in their order", () => {
    expect(normalise("one five", "en")).toEqual(["1", "5"]);
    expect(normalise("five one", "en")).toEqual(["5", "1"]);
    expect(normalise("twenty thirty", "en")).toEqual(["20", "30"]);
  });

  it("still joins a number said as one", () => {
    expect(normalise("twenty five", "en")).toEqual(["25"]);
    expect(normalise("twenty-five", "en")).toEqual(["25"]);
    expect(normalise("one hundred and five", "en")).toEqual(["105"]);
    expect(normalise("three hundred fifteen", "en")).toEqual(["315"]);
  });

  it("reads a silent summary as silence, not as no summary", () => {
    const log = "Summary:\n  I:  -inf LUFS\n  LRA:  0.0 LU\n"
      + "  True peak:\n    Peak:  -inf dBFS\n";
    expect(parseEbur128(log)).toMatchObject({ lufs: -Infinity,
      truePeakDb: -Infinity });
  });
});
