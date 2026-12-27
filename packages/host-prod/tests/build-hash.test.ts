// The content of a built site as one hash: the bytes and the paths
// count, the time of a file does not.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildHash } from "../src/build-hash";

const site = (files: Record<string, string>) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "build-hash-"));
  for (const [f, words] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), words);
  }
  return dir;
};
const SITE = { "index.html": "<p>AED 90</p>", "a/b.css": "p{}" };

describe("the hash of a built site", () => {
  it("is the same for the same files at another time", () => {
    const one = site(SITE), two = site(SITE);
    fs.utimesSync(path.join(two, "index.html"), 1, 1);
    expect(buildHash(one)).toMatch(/^[0-9a-f]{64}$/);
    expect(buildHash(two)).toBe(buildHash(one));
  });
  it.each([
    ["other words", { ...SITE, "index.html": "<p>AED 80</p>" }],
    ["another name", { "index.html": SITE["index.html"], "a/c.css": "p{}" }],
    ["a file more", { ...SITE, "x.txt": "" }],
  ])("differs with %s", (_, files) => {
    expect(buildHash(site(files))).not.toBe(buildHash(site(SITE)));
  });
  it("is none where nothing was built", () => {
    expect(buildHash("/no/such/folder")).toBeNull();
    expect(buildHash(site({}))).toBeNull();
  });
});
