// No side door to Gemini (w-gemini-cache): source that names a
// Google or relay host, or the relay setting, may not call the bare
// `fetch` (every paid call goes through the usage gateway), and a
// live test may not read a Google key itself (the relay holds it).
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

const SKIP = new Set(["node_modules", ".next", "dist", ".git", "lab"]);
const walk = (d, out = []) => {
  if (!fs.existsSync(d)) return out;
  for (const n of fs.readdirSync(d)) {
    if (SKIP.has(n)) continue;
    const p = path.join(d, n);
    if (fs.statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};
const ROOTS = ["packages", "tools", "apps"];
const CODE = /\.(ts|tsx|mjs|js)$/;
const all = () => ROOTS.flatMap((r) => walk(r)).filter((f) => CODE
  .test(f));
const isTest = (f) => /(\.test\.|[\\/]tests?[\\/])/.test(f);
const HOST = new RegExp("generativelanguage|mf-gemini-relay|"
  + "mf-google-relay|GEMINI_RELAY|geminiRelay\\(");
const BARE_FETCH = /(^|[^\w.$])fetch\(/m;
const KEY = /GEMINI\w*KEY/;

/** The files of a tree that break the side-door rule. */
export const sideDoors = (files, read = (f) => fs.readFileSync(f,
  "utf8")) => files.filter((f) => !isTest(f)).filter((f) => {
  const t = read(f);
  return HOST.test(t) && BARE_FETCH.test(t);
});

/** The live tests that read a Google key themselves. */
export const keyReaders = (files, read = (f) => fs.readFileSync(f,
  "utf8")) => files.filter((f) => /live/i.test(path.basename(f))
  && /test/.test(f)).filter((f) => KEY.test(read(f)));

test("no source reaches a Gemini host with the bare fetch", () => {
  // the roots are relative: run elsewhere, the walk would see nothing
  assert.ok(all().length > 500, "the walk saw no source");
  assert.deepEqual(sideDoors(all()), []);
});

test("a planted bare fetch to a relay host is caught", () => {
  const fake = { "packages/x/src/a.ts":
    'const r = await fetch("https://mf-gemini-relay.x.dev/y");' };
  assert.deepEqual(sideDoors(Object.keys(fake), (f) => fake[f]),
    ["packages/x/src/a.ts"]);
  const ok = { "packages/x/src/a.ts":
    'const r = await gatedFetch("https://mf-gemini-relay.x.dev/y");' };
  assert.deepEqual(sideDoors(Object.keys(ok), (f) => ok[f]), []);
});

test("no live test reads a Google key itself", () => {
  assert.deepEqual(keyReaders(all()), []);
});

test("a planted key read in a live test is caught", () => {
  const fake = { "packages/x/tests/live.test.ts":
    "const k = process.env.GEMINI_API_KEY;" };
  assert.deepEqual(keyReaders(Object.keys(fake), (f) => fake[f]),
    ["packages/x/tests/live.test.ts"]);
});
