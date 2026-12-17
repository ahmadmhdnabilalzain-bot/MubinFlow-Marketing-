// Rules that hold by how the code is built (LEDGER 4mb, 4lc): the
// Cloudflare write is reachable only through the grant gate, and the
// token reaches no log line. Each test reads the source.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dir = new URL("../src/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
const read = (f: string) => readFileSync(new URL(f, dir), "utf8");

describe("the write is behind the gate", () => {
  it("only connect-cloudflare.ts imports the writing call", () => {
    const users = files.filter((f) => /\bcfPut\b/.test(read(f)));
    expect(users.sort()).toEqual(["cloudflare.ts", "connect-cloudflare.ts"]);
  });
  it("and it asks the gate with the site rule before every write", () => {
    const src = read("connect-cloudflare.ts");
    const gate = src.indexOf("marketingRecordChange(");
    const write = src.indexOf("cfPut(cf");
    expect(gate).toBeGreaterThan(0);
    expect(write).toBeGreaterThan(gate);
    expect(src.slice(gate, write)).toContain("marketingSiteRule(");
    expect(src.slice(gate, write)).toMatch(/!r\.decision\.ok\) return/);
  });
  it("the package does not export the writing call", () => {
    expect(read("index.ts")).not.toMatch(/cfPut/);
  });
});

describe("the token stays out of sight", () => {
  it("nothing logs: no console outside the command line", () => {
    const lib = files.filter((f) => !f.startsWith("cli"));
    for (const f of lib) expect(read(f), f).not.toMatch(/console\./);
  });
  it("the token is scrubbed from every Cloudflare failure", () => {
    expect(read("cloudflare.ts")).toMatch(/scrub\(/);
  });
});
