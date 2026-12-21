import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src/records";
import {
  DEFAULT_MINUTES, SEED_MINUTES, TARGET_MINUTES, fileStepTime, isSlow,
  loadTable, median, minutesFor, tableFrom, timePhrase,
} from "../src/step-times";
import { AUTO_STEPS } from "../src/order-steps";

const AFTER_PICK = ["website-visuals", "website-design", "website-motion",
  "website-build"];

describe("the measured step times", () => {
  it("every automatic website step has minutes", () => {
    for (const s of Object.keys(AUTO_STEPS)) {
      expect(SEED_MINUTES[s], s).toBeGreaterThan(0);
    }
  });
  it("the website after the concept is approved is 30 to 60 minutes", () => {
    const m = minutesFor(AFTER_PICK);
    expect(m).toBeGreaterThanOrEqual(TARGET_MINUTES.min);
    expect(m).toBeLessThanOrEqual(TARGET_MINUTES.max);
  });
  it("an unknown step gets the short default, never a day", () => {
    expect(minutesFor(["nothing-like-it"])).toBe(DEFAULT_MINUTES);
  });
  it("says minutes, then hours", () => {
    expect(timePhrase(1)).toBe("about 1 minute");
    expect(timePhrase(0)).toBe("a few minutes");
    expect(timePhrase(38)).toBe("about 38 minutes");
    expect(timePhrase(60)).toBe("about 1 hour");
    expect(timePhrase(95)).toBe("about 1 hour 35 minutes");
  });
  it("keeps the seed until three runs are in, then the median", () => {
    expect(tableFrom({ "website-build": [30, 40] })["website-build"])
      .toBe(SEED_MINUTES["website-build"]);
    expect(tableFrom({ "website-build": [30, 20, 40, 100] })
      ["website-build"]).toBe(35);
    expect(median([5, 1, 3])).toBe(3);
    expect(median([])).toBe(0);
  });
  it("learns from each finished run's own timing", async () => {
    const r = memoryRecords();
    for (const m of [22, 18, 20]) await fileStepTime(r, "website-build", m);
    expect((await loadTable(r))["website-build"]).toBe(20);
    expect((await loadTable(r))["website-design"])
      .toBe(SEED_MINUTES["website-design"]);
  });
  it("a step is slow past double its time and a margin", () => {
    expect(isSlow(15, 15)).toBe(false);
    expect(isSlow(24, 15)).toBe(false);
    expect(isSlow(31, 15)).toBe(true);
    expect(isSlow(9, 3)).toBe(false);
    expect(isSlow(14, 3)).toBe(true);
  });
});
