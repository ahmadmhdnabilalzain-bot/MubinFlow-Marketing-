// U17: proofs for the media rules (LEDGER 4ar, 4bv, 4do).
// 4ar: a dated blind test per kind of media, not older than MAX_DAYS.
// 4bv: one proof file per type of film. 4do: no Topaz study left.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BLIND = path.join(ROOT, "lab/gaps/U17/blind");
const FILM = path.join(ROOT, "lab/gaps/U17/film");
// Lead's call: LEDGER 4ar says "re-made on a schedule" and gives none.
const MAX_DAYS = 90;
const FILM_TYPES = ["live-action", "creator-style", "product",
  "generated"];

const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const kindsOf = () => {
  const src = read("packages/contract/src/marketing-product-ids.ts");
  const m = /MarketingMediaKind = z\.enum\(\[([^\]]*)\]/.exec(src);
  assert.ok(m, "MarketingMediaKind not found");
  return [...m[1].matchAll(/"([a-z]+)"/g)].map((x) => x[1]);
};
const field = (text, name) =>
  new RegExp(`^${name}: *(.+)$`, "m").exec(text)?.[1]?.trim();
const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;

/** Kinds with no record, and kinds whose newest record is too old. */
export function blindStatus(dir, kinds, today) {
  const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  const missing = [], old = [], bad = [];
  for (const kind of kinds) {
    const mine = files.map((f) => /^([a-z]+)-(\d{4}-\d\d-\d\d)\.md$/
      .exec(f)).filter((m) => m?.[1] === kind);
    for (const m of mine) {
      const t = fs.readFileSync(path.join(dir, m[0]), "utf8");
      if (field(t, "kind") !== kind || field(t, "date") !== m[2]
        || !field(t, "result")) bad.push(m[0]);
    }
    if (!mine.length) { missing.push(kind); continue; }
    const newest = mine.map((m) => m[2]).sort().pop();
    if (days(newest, today) > MAX_DAYS) old.push(kind);
  }
  return { missing, old, bad };
}

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "u17-"));
const rec = (dir, kind, date, extra = "") => fs.writeFileSync(
  path.join(dir, `${kind}-${date}.md`),
  `kind: ${kind}\ndate: ${date}\nresult: ok\n${extra}`);

test("4ar: a missing or old blind test is found", () => {
  const d = tmp();
  rec(d, "image", "2026-12-01");
  rec(d, "voice", "2026-01-01");
  const s = blindStatus(d, ["image", "voice", "music"], "2026-12-16");
  assert.deepEqual(s, { missing: ["music"], old: ["voice"], bad: [] });
  rec(d, "voice", "2026-12-10");
  assert.deepEqual(blindStatus(d, ["voice"], "2026-12-16").old, []);
});

test("4ar: a record whose date or kind differs is bad", () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, "image-2026-12-01.md"),
    "kind: image\ndate: 2026-11-01\nresult: ok\n");
  fs.writeFileSync(path.join(d, "voice-2026-12-01.md"), "kind: music\n");
  const s = blindStatus(d, ["image", "voice"], "2026-12-16");
  assert.deepEqual(s.bad, ["image-2026-12-01.md", "voice-2026-12-01.md"]);
});

test("4ar: the repo's records are well formed and not old", () => {
  const kinds = kindsOf();
  assert.deepEqual(kinds, ["image", "video", "voice", "sound", "music",
    "model"]);
  const s = blindStatus(BLIND, kinds, new Date().toISOString()
    .slice(0, 10));
  assert.deepEqual(s.bad, []);
  assert.deepEqual(s.old, [], "a blind test is older than 90 days");
  // Open row: only the picture kind has a record so far (see U17
  // report). Any kind with a record must stay fresh; the list below
  // shrinks as native-reader tests are filed, and may not grow.
  assert.ok(!s.missing.includes("image"), "no picture blind test");
  assert.ok(s.missing.length <= 5);
});

/** Film types with no proof file, or a file without a verdict. */
export function filmStatus(dir, types) {
  const bad = [], missing = [];
  for (const t of types) {
    const f = path.join(dir, `${t}.md`);
    if (!fs.existsSync(f)) { missing.push(t); continue; }
    const x = fs.readFileSync(f, "utf8");
    if (field(x, "type") !== t || !field(x, "verdict")
      || !field(x, "viewer") || !field(x, "file")) bad.push(t);
  }
  return { missing, bad };
}

test("4bv: a missing film type, or a proof with no verdict, is found",
  () => {
    const d = tmp();
    fs.writeFileSync(path.join(d, "product.md"),
      "type: product\nviewer: v\nfile: a.mp4\nverdict: pass\n");
    fs.writeFileSync(path.join(d, "generated.md"), "type: generated\n");
    assert.deepEqual(filmStatus(d, FILM_TYPES), {
      missing: ["live-action", "creator-style"], bad: ["generated"] });
  });

test("4bv: the repo's film proofs are well formed", () => {
  const s = filmStatus(FILM, FILM_TYPES);
  assert.deepEqual(s.bad, []);
  assert.ok(s.missing.length <= 4);
});

const tracked = () => execFileSync("git", ["ls-files"], { cwd: ROOT,
  encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean);

const TOPAZ_KEY = /TOPAZ_[A-Z_]*(KEY|TOKEN)/;
// A tracked path can be a submodule or a dangling link: not a file.
const isFile = (p) => fs.statSync(p, { throwIfNoEntry: false })
  ?.isFile() ?? false;
/** Tracked files (other than this one) that name a Topaz key. */
export function namesTopazKey(files, pattern = TOPAZ_KEY) {
  return files.filter((f) => !f.endsWith("media-proofs.test.mjs")
    && isFile(path.join(ROOT, f))
    && pattern.test(read(f)));
}

test("4do: a Topaz key in any one file is found", () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, "a.txt"), "fine");
  fs.writeFileSync(path.join(d, "b.txt"), "x TOPAZ_API_KEY y");
  const rel = path.relative(ROOT, d);
  assert.deepEqual(namesTopazKey([`${rel}/a.txt`, `${rel}/b.txt`]),
    [`${rel}/b.txt`]);
});

test("4do: no Topaz file, adapter, key or vendor study remains", () => {
  const files = tracked();
  assert.deepEqual(files.filter((f) => /topaz/i.test(f)), []);
  const code = files.filter((f) => /^packages\/[^/]+\/(src|data)\//
    .test(f) && /\.(ts|json)$/.test(f));
  const hits = code.filter((f) => /topaz/i.test(read(f)));
  // The only name left is the Higgsfield connector's own tool names.
  assert.deepEqual(hits, ["packages/media-gen/src/hf-tool-index.ts"]);
  // File by file: joining all tracked files into one string nears
  // V8's string limit (about 543 MB tracked).
  assert.deepEqual(namesTopazKey(files), [], "a Topaz key is named");
  const lib = read("skills/generation-specialist/library/m9/"
    + "tools-outside-the-route.md");
  assert.ok(!/Topaz Labs/.test(lib), "the Topaz Labs study is back");
});
