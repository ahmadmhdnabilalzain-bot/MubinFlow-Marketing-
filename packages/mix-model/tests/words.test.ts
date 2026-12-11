import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { MixOutput, summarise } from "../src";

const raw = JSON.parse(readFileSync(
  new URL("./fixtures/result.json", import.meta.url), "utf8"));

describe("output schema", () => {
  it("accepts a recorded job answer", () => {
    expect(MixOutput.parse(raw).channels).toHaveLength(2);
  });

  it("refuses an answer with no range", () => {
    const bad = structuredClone(raw);
    delete bad.channels[0].roas.lo;
    expect(() => MixOutput.parse(bad)).toThrow();
  });

  it("refuses an answer with no trust verdict", () => {
    const bad = structuredClone(raw);
    delete bad.trust;
    expect(() => MixOutput.parse(bad)).toThrow();
  });
});

describe("summarise", () => {
  it("states the ranges and the method", () => {
    const text = summarise(MixOutput.parse(raw)).join("\n");
    expect(text).toMatch(/range/);
    expect(text).toMatch(/not a lift test/);
  });

  it("warns first when the data is too short", () => {
    const short = MixOutput.parse({
      ...raw, weeks: 14,
      trust: { level: "do_not_trust", reasons: [
        "Only 14 weeks of data; under 26 weeks is too short."] },
    });
    expect(summarise(short)[0]).toMatch(/^Do not act on this yet/);
  });

  it("holds when the gain is not clear", () => {
    const hold = MixOutput.parse({
      ...raw, reallocation: { ...raw.reallocation, action: "hold" },
    });
    expect(summarise(hold).join(" ")).toMatch(/hold the split/);
  });
});
