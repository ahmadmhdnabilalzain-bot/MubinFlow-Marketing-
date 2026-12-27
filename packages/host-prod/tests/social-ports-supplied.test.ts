// Every door the social order's runner calls is supplied on the production
// host: by the book ports, and where they take it from the product's
// seams, by the seams. A door declared and never supplied does nothing,
// silently.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");
const all = (dir: string, of: RegExp) => fs.readdirSync(path.join(ROOT, dir))
  .filter((f) => of.test(f)).map((f) => read(`${dir}/${f}`)).join("\n");

const RUNNER = all("packages/worker-service/src", /^social-.*\.ts$/);
const BOOK = read("packages/host-prod/src/social-ports.ts");
const RECORDS = read("packages/worker-service/src/social-order-store.ts");
const SEAMS = all("tools/lib", /^social-order-.*\.mjs$/);

const has = (text: string, name: string) =>
  new RegExp(`(^|[\\s{,])(async )?${name}\\s*[:(,]`, "m").test(text);

describe("the social order's doors on the production host", () => {
  it("are all supplied", () => {
    const called = [...new Set([...RUNNER.matchAll(/\bc\.p\.(\w+)/g)]
      .map((m) => m[1]!))].sort();
    expect(called.length).toBeGreaterThan(10);
    const missing = called.filter((name) => {
      const fromSeams = BOOK.includes(`seams.${name}`);
      if (fromSeams) return !has(SEAMS, name);
      return !has(BOOK, name) && !has(RECORDS, name);
    });
    expect(missing).toEqual([]);
  });
});
