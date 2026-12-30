// A reader that digs an object out of a seat's words may read only made
// content that another seat judges next. A verdict is read with aloneOf.
// A new digging reader, or a new call of one, is red here.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");
/** The pattern, any-character twins of it, and the brace scanners. An
 * anchored test (`/^\{...\}$/`) reads nothing. */
const DIGS = new RegExp([
  String.raw`(?<!\^)\\\{(\[\\s\\S\]|\[\^\]|\(\.\|\\n\))\*`,
  String.raw`(?:indexOf|lastIndexOf)\(\s*["'\`][{}]`,
].join("|"), "g");
/** The digging readers that stand: how many digs, and who judges. */
const MADE: Record<string, [number, string]> = {
  "host-prod/src/ads-bidder.ts": [1, "click cap: the cap-seat colleague"],
  "host-prod/src/ads-maker.ts": [1, "ads: the blind panel reader"],
  "host-prod/src/read-back-talk.ts": [1, "page: the checker"],
  "host-prod/src/search-doors.ts": [1, "reply: the senior approver"],
  "marketing/src/marketing/services/council-fields.ts":
    [1, "field repair: the round's review and bench"],
  "marketing/src/marketing/services/council-prompts.ts":
    [2, "notes and concepts: the review, the judge and the bench"],
  "marketing/src/marketing/services/floor-guide-prompts.ts":
    [3, "draft and patch: the guide checker"],
  "viewer-av/src/report.ts": [2, "film description: its caller's gate"],
  "worker-service/src/watch-after-hook.ts":
    [1, "rewrite: the watching manager"],
  "domain-connect/src/cli-guide.ts": [1, "a command's output, no seat"],
  "studio/src/audio.ts": [2, "ffmpeg's loudness report, no seat"],
  "studio/src/sound/render.ts": [3, "ffmpeg's loudness report, no seat"],
};
/** Calls of those readers, by file. */
const CALLS: [string, string, number][] = [
  ["host-prod/src/search-doors.ts", "replyOf", 1],
  ["host-prod/src/read-back-talk.ts", "pageOf", 1],
  ["marketing/src/marketing/services/council-prompts.ts", "jsonOf", 2],
  ["marketing/src/marketing/services/council-round.ts", "jsonOf", 2],
  ["marketing/src/marketing/services/floor-guide-prompts.ts",
    "floorJson", 4],
  ["viewer-av/src/describe.ts", "objectIn", 1],
  ["worker-service/src/watch-after-hook.ts", "object", 1],
];

const sources = (dir: string): string[] => fs.readdirSync(dir,
  { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name);
  if (e.name === "node_modules") return [];
  return e.isDirectory() ? sources(p)
    : /\.(ts|tsx|mts|mjs|js)$/.test(e.name) && !e.name.includes(".test.")
      ? [p] : [];
});
const files = fs.readdirSync(ROOT).map((n) => path.join(ROOT, n, "src"))
  .filter((d) => fs.existsSync(d)).flatMap(sources);
const code = (f: string) => fs.readFileSync(f, "utf8");

test("only the listed made-content readers dig for an object", () => {
  const found = Object.fromEntries(files.map((f) =>
    [path.relative(ROOT, f), (code(f).match(DIGS) ?? []).length] as const)
    .filter(([, n]) => n > 0));
  expect(found).toEqual(Object.fromEntries(Object.entries(MADE)
    .map(([f, [n]]) => [f, n])));
});

test.each(CALLS)("%s calls %s no more than listed", (f, name, n) => {
  const calls = code(path.join(ROOT, f))
    .match(new RegExp(`(?<!function |\\.)\\b${name}\\(`, "g")) ?? [];
  expect(calls.length).toBe(n);
});

test("the pattern is caught, and an anchored test is not", () => {
  const hit = (s: string) => s.match(DIGS) !== null;
  expect(hit(String.raw`/\{[\s\S]*\}/.exec(t)`)).toBe(true);
  expect(hit(String.raw`t.match(/\{[^]*\}/)`)).toBe(true);
  expect(hit(`t.slice(t.indexOf("{"))`)).toBe(true);
  expect(hit(String.raw`/^\{[\s\S]*\}$/.test(w)`)).toBe(false);
});
