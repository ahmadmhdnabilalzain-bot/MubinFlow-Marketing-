// Rules that hold by how the code is built (LEDGER 4lc): no token
// reaches a log line. That nothing writes DNS is review-dns.test.ts.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dir = new URL("../src/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
const read = (f: string) => readFileSync(new URL(f, dir), "utf8");

describe("the token stays out of sight", () => {
  it("nothing logs: no console outside the command line", () => {
    const lib = files.filter((f) => !f.startsWith("cli"));
    for (const f of lib) expect(read(f), f).not.toMatch(/console\./);
  });
});
