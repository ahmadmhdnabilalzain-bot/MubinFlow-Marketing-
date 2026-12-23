// The day the web pages work with is the UAE's, not the server's.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { uaeDayAt } from "../src/lib/uae-day";

const SRC = join(__dirname, "..", "src");
const files = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .filter((f) => /\.tsx?$/.test(f));

describe("the UAE day", () => {
  it("turns at midnight in the UAE", () => {
    expect(uaeDayAt(new Date("2026-12-31T19:59:59Z"))).toBe("2026-12-31");
    expect(uaeDayAt(new Date("2026-12-31T20:00:00Z"))).toBe("2027-01-01");
  });
  it("no page or server file takes today from UTC", () => {
    const utc = /(?:new Date|now)\(\)\s*\.toISOString\(\)\s*\.slice\(0, 10\)/;
    expect(files.filter((f) => utc.test(
      readFileSync(join(SRC, f), "utf8")))).toEqual([]);
  });
});
