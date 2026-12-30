// The folders two programs share are named, never guessed: a server and a
// web app started from different folders must meet on the same files.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { keptFolder } from "../src/kept-folder";

const source = (f: string) => readFileSync(
  fileURLToPath(new URL(`../../../${f}`, import.meta.url)), "utf8");

describe("a kept folder", () => {
  it.each([undefined, "", "zips", "./zips"])("refuses %j", (value) => {
    const was = process.env["MARKETING_ZIPS_DIR"];
    if (value === undefined) delete process.env["MARKETING_ZIPS_DIR"];
    else process.env["MARKETING_ZIPS_DIR"] = value;
    expect(() => keptFolder("MARKETING_ZIPS_DIR"))
      .toThrow(/MARKETING_ZIPS_DIR/);
    process.env["MARKETING_ZIPS_DIR"] = was;
  });

  // what one program writes and another reads never falls back to the
  // folder a program happened to start in
  it.each(["packages/worker-service/src/zip-store.ts",
    "apps/web/src/server/build-gate.ts",
    "apps/web/src/server/job-delivery.ts"])("%s asks for it", (file) => {
    const text = source(file);
    expect(text).toContain("keptFolder(");
    expect(text).not.toMatch(/cwd\(\),\s*"(zips|builds)"/);
    expect(text).not.toContain("MARKETING_RUN_FOLDER");
  });
});
