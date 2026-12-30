// A verdict is the seat's object said alone. A reader that allows words
// beside the object (madeOf, madeJson, a first-to-last-brace pattern or a
// brace scanner) reads only what is listed here, with who judges it next.
// A new one, or one more read in a listed file, is red. Covers tools/ and
// every package's sources.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../../..");
/** The patterns and the brace scanners. An anchored test reads nothing. */
const DIGS = new RegExp([
  String.raw`(?<!\^)\\\{(\[\\s\\S\]|\[\^\]|\(\.\|\\n\))\*`,
  String.raw`(?:indexOf|lastIndexOf)\(\s*["'\`][{}]`,
].join("|"), "g");
/** A file that takes a made-content reader, and each use of one there:
 * a call, or the reader handed on by name. */
const TAKES = new RegExp(String.raw`import \{[^}]*\bmade(Of|Json)\b[^}]*\}`);
const USES = /(?<!function |\.)\bmade(?:Of|Json)\b/g;
const uses = (s: string) => (s.replace(/^import [^;]*;|^\s*\/[/*].*$/gm, "")
  .match(USES) ?? []).length;

// tools/: made content that another seat or a gate judges next
const TOOLS: Record<string, [number, string]> = {
  "tools/app-judge/tokens.mjs": [1, "no seat: a stylesheet"],
  "tools/lib/answer-arrived.mjs":
    [1, "whether a paid answer came at all; its step checks it"],
  "tools/lib/app-look/seat.mjs":
    [1, "the directions brief; the director reviews the set"],
  "tools/lib/captions-loudness.mjs": [2, "no seat: ffmpeg's report"],
  "tools/lib/card-meaning.mjs":
    [1, "a card corrected; the meaning read reads it again"],
  "tools/lib/card-prompt-write.mjs":
    [1, "a drafted prompt and its crops; the second reading"],
  "tools/lib/card-steps.mjs": [1, "a card mended; the rule read reads it"],
  "tools/lib/cast-of.mjs":
    [1, "the cast fields; the picture judge reads the picture"],
  "tools/lib/chat-seat.mjs":
    [1, "the maker's outcomes; the reviewer reads the reply"],
  "tools/lib/concept-bar-talk.mjs":
    [1, "concepts reworked; the concept bar judges them"],
  "tools/lib/concept-cards.mjs":
    [1, "four concept cards; the concept judge scores them"],
  "tools/lib/concept-wire.mjs":
    [1, "website concepts; the concept judge and bar score them"],
  "tools/lib/document-sheet.mjs":
    [1, "a document sheet; the checker seat reads it"],
  "tools/lib/endless-loops.mjs": [1, "no seat: source code"],
  "tools/lib/film-remake.mjs":
    [1, "a shot written again; the film bar judges the film"],
  "tools/lib/gen-loop-record.mjs":
    [2, "the adjusted draft; the delivery check and review"],
  "tools/lib/gen-loop-session.mjs":
    [1, "the outcomes of an adjust; the reviewer"],
  "tools/lib/logo-correct.mjs":
    [1, "the corrected sheet; the logo review judges it"],
  "tools/lib/logo-routes.mjs":
    [1, "logo routes; the idea and route checks, then the pick"],
  "tools/lib/own-module-step.mjs":
    [3, "a browser module; the build and the site review"],
  "tools/lib/prompt-set.mjs":
    [2, "drafted and mended prompts; the reading of the set"],
  "tools/lib/read-back-talk.mjs":
    [1, "the page of the brief; the account manager takes it"],
  "tools/lib/recipe-check.mjs": [1, "no seat: source code"],
  "tools/lib/reference-consumers.mjs": [1, "no seat: source code"],
  "tools/lib/site-build/design.mjs":
    [1, "the design system; the site review judges it"],
  "tools/lib/site-build/pages/index.mjs": [1, "no seat: a stylesheet"],
  "tools/lib/site-seat.mjs":
    [1, "website pages (talk steps are strict); the gate and review"],
  "tools/lib/social-direct.mjs":
    [1, "picture scenes; the piece review judges the picture"],
  "tools/lib/social-directions.mjs":
    [1, "design directions; the creative director picks"],
  "tools/lib/social-film-script.mjs":
    [1, "a film script; the buyer reads it (readScript)"],
  "tools/lib/social-genfilm-mend.mjs":
    [1, "a shot mended; the take judge looks again"],
  "tools/lib/social-genfilm-parts.mjs":
    [1, "the list of parts; the film judge reads the film"],
  "tools/lib/social-layout.mjs":
    [1, "a layout or a list; the layout checks and review"],
  "tools/lib/social-lock.mjs":
    [1, "the main person of a take; the maker confirms the take"],
  "tools/lib/social-monitors.mjs":
    [1, "where the screens are; the piece review"],
  "tools/lib/strategy-statements.mjs":
    [1, "statements; the statement gates and review"],
  "tools/lib/studies-choice.mjs":
    [1, "website studies; the studies gates and the director"],
  "tools/lib/ui-bans-css.mjs": [2, "no seat: a stylesheet"],
  "tools/lib/web-guide.mjs":
    [2, "a guide in fixed fields; code checks each field"],
  "tools/lib/website-interaction.mjs":
    [1, "the interaction build; its review seat"],
  "tools/lib/website-motion-film.mjs":
    [1, "a film plan; the site review judges the film"],
  "tools/lib/website-motion-maker.mjs":
    [1, "the scenes; the site review judges the motion"],
  "tools/social-briefing-grade.mjs":
    [1, "the brief read out; code and the grade seat check"],
};

/** Who may: how many such reads, and the seat or gate that judges. */
const MADE: Record<string, [number, string]> = {
  ...TOOLS,
  "packages/host-prod/src/ads-bidder.ts": [1, "the cap-seat colleague"],
  "packages/host-prod/src/ads-maker.ts": [1, "the blind panel reader"],
  "packages/host-prod/src/read-back-talk.ts": [1, "the checker"],
  "packages/host-prod/src/search-doors.ts": [1, "the senior approver"],
  "packages/marketing/src/marketing/services/council-fields.ts":
    [1, "the round's review and the bench judge"],
  "packages/marketing/src/marketing/services/council-prompts.ts":
    [1, "the chair's review, the distinct judge and the bench"],
  "packages/marketing/src/marketing/services/floor-guide-prompts.ts":
    [1, "the guide checker"],
  "packages/viewer-av/src/report.ts": [1, "the beat gate reads the film"],
  "packages/worker-service/src/watch-after-hook.ts":
    [1, "the watching account manager"],
  // a program's own output: no seat wrote it
  "packages/domain-connect/src/cli-guide.ts": [1, "no seat: a command"],
  "packages/studio/src/audio.ts": [2, "no seat: ffmpeg's report"],
  "packages/studio/src/sound/render.ts": [3, "no seat: ffmpeg's report"],
};
/** Calls of the named readers built on them, by file. */
const CALLS: [string, string, number][] = [
  ["packages/host-prod/src/search-doors.ts", "replyOf", 1],
  ["packages/host-prod/src/read-back-talk.ts", "pageOf", 1],
  ["packages/marketing/src/marketing/services/council-prompts.ts",
    "jsonOf", 2],
  ["packages/marketing/src/marketing/services/council-round.ts",
    "jsonOf", 2],
  ["packages/marketing/src/marketing/services/floor-guide-prompts.ts",
    "floorJson", 4],
  ["packages/viewer-av/src/describe.ts", "objectIn", 1],
];

const SKIP = /^(node_modules|dist|tests|talk-probes|fixtures|\.next)$/;
const NOT = /\.test\.|testkit|-kit\.|standin|stand-in|strict-answer\./;
const sources = (dir: string): string[] => fs.readdirSync(dir,
  { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return SKIP.test(e.name) ? [] : sources(p);
  return /\.(ts|tsx|mts|mjs|js)$/.test(e.name) && !NOT.test(e.name)
    ? [p] : [];
});
const PACKAGES = path.join(ROOT, "packages");
const files = [path.join(ROOT, "tools"), ...fs.readdirSync(PACKAGES)
  .map((n) => path.join(PACKAGES, n, "src"))
  .filter((d) => fs.existsSync(d))].flatMap(sources);
const code = (f: string) => fs.readFileSync(f, "utf8");
const reads = (s: string) => (s.match(DIGS) ?? []).length
  + (TAKES.test(s) ? uses(s) : 0);

test("only the listed readers allow words beside the object", () => {
  const found = Object.fromEntries(files.map((f) =>
    [path.relative(ROOT, f), reads(code(f))] as const)
    .filter(([, n]) => n > 0));
  expect(files.length).toBeGreaterThan(1000);
  expect(found).toEqual(Object.fromEntries(Object.entries(MADE)
    .map(([f, [n]]) => [f, n])));
});

test.each(CALLS)("%s calls %s no more than listed", (f, name, n) => {
  const calls = code(path.join(ROOT, f))
    .match(new RegExp(`(?<!function |\\.)\\b${name}\\(`, "g")) ?? [];
  expect(calls.length).toBe(n);
});

test("the readers are caught, and an anchored test is not", () => {
  const made = 'import { madeOf } from "x";\nmadeOf(t)';
  expect(reads(made)).toBe(1);
  expect(reads('import { madeOf } from "x";\nconst r = madeOf;')).toBe(1);
  expect(reads(String.raw`/\{[\s\S]*\}/.exec(t)`)).toBe(1);
  expect(reads(String.raw`t.match(/\{[^]*\}/)`)).toBe(1);
  expect(reads(`t.slice(t.indexOf("{"))`)).toBe(1);
  expect(reads(String.raw`/^\{[\s\S]*\}$/.test(w)`)).toBe(0);
});
