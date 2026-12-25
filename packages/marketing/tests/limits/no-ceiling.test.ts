// Owner rule: no talk ends and no words are lost because a number was
// reached. Every turn or step figure and every ceiling on a length has a
// row here saying what it does; a new one fails until it has one.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "../../../..");

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) {
      return e.name === "node_modules" ? [] : sources(path);
    }
    return /\.tsx?$/.test(e.name) ? [path] : [];
  });
}

const FILES = readdirSync(join(ROOT, "packages"), { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .flatMap((e) => {
    try { return sources(join(ROOT, "packages", e.name, "src")); }
    catch { return []; }
  }).concat(sources(join(ROOT, "apps/web/src")))
  .map((p) => p.slice(ROOT.length + 1));

const TURNS = /\bmax(?:Turns|Steps)\b[^,;{}\n]*\d/;
const LENGTH = new RegExp("^(?:export )?const (\\w*(?:CHARS|LENGTH|_LINES|"
  + "WORDS_MAX|MAX_WORDS)\\w*) *= *\\d", "gm");

/** Files that name a number of turns or steps, under what it does. */
const TURN_ROWS: [string, string[]][] = [
  ["an expected figure: a longer run is noted and goes on", [
    "apps/web/src/server/chat-people.ts", "packages/host-prod/src/build.ts",
    "packages/host-prod/src/queue.ts", "packages/pilot/src/host.ts",
    "packages/reader-panel/src/panel.ts",
    "packages/reader-panel/src/ruler.ts",
    "packages/runner/src/council-members.ts",
    "packages/runner/src/floor-seats.ts",
    "packages/stranger-test/src/viewers.ts",
    "packages/viewer-frames/src/viewer.ts",
  ]],
  ["an exam or practice run, no client's talk", [
    "packages/e2e-agency/src/practice/ask.ts",
    "packages/e2e-agency/src/practice/plain.ts",
    "packages/e2e-agency/src/practice/planted.ts",
    "packages/e2e-agency/src/practice/round.ts",
    "packages/eval-run/src/pairwise.ts", "packages/eval-run/src/run.ts",
  ]],
  ["one answer with no tools: there is no second turn", [
    "packages/intake-reader/src/sdk-see.ts",
    "packages/runner/src/council-member.ts",
    "packages/runner/src/sorter.ts",
  ]],
  ["a usability test's own measure of a visitor's steps", [
    "packages/task-visitor/src/panel.ts",
    "packages/task-visitor/src/visitor.ts",
  ]],
  ["the flips of an animation", [
    "packages/site-runtime/src/fx/text-swap/flap.ts",
  ]],
];

/** Every ceiling on a length, under what it does. */
const LENGTH_ROWS: [string, string[]][] = [
  ["the rule that a lesson quotes no more of outside words", [
    "packages/contract/src/marketing-lesson.ts:MARKETING_LESSON_QUOTE_CHARS",
  ]],
  ["abuse guard: past it nothing is read, and the person is told", [
    "packages/client-api/src/limits.ts:CLIENT_WORDS_MAX",
    "packages/contract/src/primitives.ts:MARKETING_RUNAWAY_CHARS",
  ]],
  ["a long read is served in parts, all of it", [
    "packages/contract/src/marketing-tools.ts:MARKETING_ANSWER_CHARS",
    "packages/marketing/src/marketing/services/floor-guide-check.ts:"
      + "MARKETING_FLOOR_CHECK_BATCH_CHARS",
    "packages/marketing/src/marketing/services/floor-guide-parts.ts:"
      + "MARKETING_FLOOR_BATCH_CHARS",
    "packages/marketing/src/marketing/services/floor-guide-parts.ts:"
      + "MARKETING_FLOOR_ONE_CALL_CHARS",
    "packages/marketing/src/marketing/services/floor-guide-write.ts:"
      + "MARKETING_FLOOR_PAGE_LINES",
  ]],
  ["an aim in the schema, not a ceiling: the runaway guard is the max", [
    "packages/contract/src/marketing-consult.ts:MARKETING_TALK_TURN_CHARS",
    "packages/contract/src/marketing-meeting.ts:"
      + "MARKETING_MEETING_AGENDA_CHARS",
    "packages/contract/src/marketing-meeting.ts:MARKETING_MEETING_TEXT_CHARS",
    "packages/contract/src/marketing-meeting.ts:MARKETING_MEETING_IDEA_CHARS",
    "packages/contract/src/marketing-lesson.ts:MARKETING_LESSON_RULE_CHARS",
  ]],
  ["what is shown to a model or a cost estimate, the record is whole", [
    "packages/marketing/src/marketing/services/concept-pick.ts:MAX_LINES",
    "packages/marketing/src/marketing/services/floor-guide-pre.ts:"
      + "MAX_PROMPT_CHARS",
    "packages/marketing/src/marketing/services/floor-guide-talk-cost.ts:"
      + "CASE_CHARS",
    "packages/marketing/src/marketing/services/floor-guide-talk-cost.ts:"
      + "LINE_CHARS",
    "packages/marketing/src/marketing/services/toolhost-shape.ts:"
      + "MAX_ISSUE_CHARS",
  ]],
  ["a format, a name or a measure, not a person's words", [
    "packages/contract/src/marketing-bounds.ts:MARKETING_PATH_CHARS",
    "packages/contract/src/marketing-bounds.ts:MARKETING_URL_CHARS",
    "packages/engine/src/marketing/arabic-compare.ts:MAX_WORDS",
    "packages/engine/src/marketing/arabic-text-terms.ts:MAX_WORDS",
    "packages/engine/src/marketing/ad-script-shapes.ts:"
      + "MAX_WORDS_PER_SECOND",
    "packages/intake-reader/src/pdf.ts:MIN_CHARS",
    "packages/marketing/src/marketing/services/"
      + "intake-chat-positioning.ts:DAY_CHARS",
    "packages/runner/src/budget.ts:CHARS_PER_TOKEN",
    "packages/runner/src/positioning-seat.ts:DAY_CHARS",
    "packages/runner/src/positioning-seat.ts:NAME_CHARS",
    "packages/runner/src/schema-compact.ts:MIN_CHARS",
  ]],
];

/** Ceilings named MAX; tries, rounds and steps are no-count-end's. */
const MAX = new RegExp("^(?:export )?const (MAX_\\w+|\\w+_MAX) *= *\\d",
  "gm");
const OTHER = new RegExp("CHARS|LENGTH|_LINES|WORDS|_TRIES|ROUNDS|ASKS|"
  + "STEPS|RESTARTS|DEFERRALS");
const MAX_ROWS: [string, string[]][] = [
  ["the image maker's own prompt limit: said, nothing cut", [
    "packages/media-gen/src/film-chain.ts:SHEET_PROMPT_MAX",
  ]],
  ["split into parts of this size, all kept", [
    "packages/marketing/src/marketing/services/intake-sort.ts:STATEMENT_MAX",
  ]],
  ["abuse or memory guard on a file, a request or a tree", [
    "packages/marketing/src/marketing/services/worker-answer.ts:MAX_DEPTH",
    "packages/marketing/src/marketing/services/worker-answer.ts:MAX_ITEMS",
    "packages/marketing/src/marketing/services/worker-answer.ts:MAX_TEXT",
    "packages/marketing/src/marketing/services/worker-answer.ts:MAX_BYTES",
    "packages/runner/src/packs.ts:MAX_BYTES",
    "packages/host-prod/src/threads-signin.ts:MAX_BYTES",
    "packages/intake-reader/src/zip.ts:MAX_ENTRIES",
    "packages/intake-reader/src/zip.ts:MAX_ENTRY",
    "packages/media-gen/src/runpod-studio-film.ts:MAX_SITE",
    "apps/web/src/server/api-v1.ts:MAX_BODY",
    "apps/web/src/server/rate-limit.ts:MAX_KEYS",
    "packages/engine/src/marketing/arabic-compare.ts:MAX_TEXT",
    "packages/contract/src/marketing-product-action.ts:ANSWER_MAX",
  ]],
  ["an aim in the schema, not a ceiling: the runaway guard is the max", [
    "packages/contract/src/marketing-positioning.ts:SAY_MAX",
    "packages/contract/src/marketing-positioning.ts:SOURCE_MAX",
    "packages/contract/src/marketing-positioning.ts:DECIDES_MAX",
    "packages/contract/src/marketing-positioning.ts:FINDING_MAX",
    "packages/contract/src/marketing-positioning.ts:NAME_MAX",
    "packages/contract/src/marketing-art-website-copy.ts:LEGAL_MAX",
  ]],
  ["a page or batch size: the rest next, listed or refused aloud", [
    "packages/marketing/src/marketing/services/"
      + "chat-words.ts:MARKETING_TURN_MAX",
    "packages/marketing/src/marketing/services/support-answer.ts:MAX_PER_PASS",
    "packages/marketing/src/marketing/services/"
      + "intake-sort.ts:MARKETING_SORT_MAX",
    "packages/marketing/src/marketing/services/toolhost-shape.ts:MAX_ISSUES",
    "packages/runner/src/packs.ts:MAX_HITS",
    "packages/runner/src/preload.ts:MAX_SECTIONS",
    "packages/worker-service/src/search-placements.ts:MAX_TARGETS",
    "packages/host-prod/src/study-order.ts:MAX_RIVALS",
    "packages/host-prod/src/ads-zernio-find.ts:MAX_PAGES",
    "packages/engine/src/marketing/ai-answer-run.ts:MAX_RUNS",
    "packages/engine/src/marketing/utm-names.ts:MAX_CAMPAIGN",
    "packages/engine/src/marketing/regulated.ts:MAX_ACTIVITIES",
    "packages/contract/src/marketing-tools.ts:MAX_READ_PARAMS",
    "packages/contract/src/marketing-tools.ts:MAX_READ_METRICS",
    "packages/contract/src/marketing-tools-parts.ts:MARKETING_SEND_MAX",
  ]],
  ["the owner's product number", [
    "packages/worker-service/src/logo-order.ts:MAX_SETS",
    "packages/contract/src/marketing-concept-pick.ts:MARKETING_PICK_MAX",
  ]],
  ["what a good answer holds, told to its maker", [
    "packages/contract/src/marketing-council.ts:MARKETING_COUNCIL_DRAFTS_MAX",
    "packages/contract/src/marketing-landing-concepts.ts:MARKETING_SCREEN_MAX",
    "packages/contract/src/"
      + "marketing-floor-verdict.ts:MARKETING_FLOOR_ABSENT_MAX",
    "packages/contract/src/"
      + "marketing-floor-guidelines.ts:MARKETING_FLOOR_SITES_MAX",
    "packages/contract/src/"
      + "marketing-floor-guidelines.ts:MARKETING_FLOOR_GENERAL_MAX",
    "packages/contract/src/"
      + "marketing-floor-guidelines.ts:MARKETING_FLOOR_SECTOR_MAX",
    "packages/media-gen/src/takes-rate.ts:MAX_LINE_FACTOR",
    "packages/media-gen/src/take-check.ts:WER_MAX",
  ]],
  ["hands the work on past it: a come-back or the managing director", [
    "packages/marketing/src/marketing/services/"
      + "floor-guide-limits.ts:MARKETING_FLOOR_GATE_FIXES_MAX",
    "packages/contract/src/marketing-council.ts:MARKETING_COUNCIL_FAILURES_MAX",
    "packages/contract/src/marketing-council.ts:MARKETING_COUNCIL_REFILLS_MAX",
  ]],
];

/** A ceiling named HELD: what a record was said to hold. */
const HELD = /^(?:export )?const (\w*_HELD|HELD) *= *\d/gm;
const HELD_ROWS: [string, string[]][] = [
  ["the task note's ceiling: being removed by its own unit", [
    "packages/marketing/src/marketing/services/"
      + "orchestrator-todo.ts:OWN_HELD",
    "packages/marketing/src/marketing/services/"
      + "orchestrator-todo.ts:TODO_HELD",
  ]],
  ["split or listed past it, all kept and said", [
    "packages/marketing/src/marketing/services/intake-chat.ts:SUMMARY_HELD",
    "packages/marketing/src/marketing/services/intake-parts.ts:PARTS_HELD",
  ]],
  ["past it the file or part is held or listed, and said", [
    "packages/marketing/src/marketing/services/intake-chat.ts:UPLOADS_HELD",
    "packages/marketing/src/marketing/services/intake-file.ts:FIELDS_HELD",
    "packages/marketing/src/marketing/services/intake-parts.ts:CLAIMS_HELD",
    "packages/marketing/src/marketing/services/intake-file.ts:PAGE_HELD",
  ]],
];

const listed = (rows: [string, string[]][]) =>
  rows.flatMap(([, ids]) => ids).sort();
const read = (n: string) => readFileSync(join(ROOT, n), "utf8");
/** Where a talk, an order or a client's words are handled. */
const HANDLED = new RegExp("^(apps/web/src/|packages/(marketing|runner|queue|"
  + "worker-service|host-prod|engine|contract|client-api|intake-reader|pilot|"
  + "media-gen)/src/)");

describe("the ceiling rules see one", () => {
  it("sees a turn figure and a length", () => {
    expect(TURNS.test("{ maxTurns: 4, maxSeconds: 1 }")).toBe(true);
    expect(TURNS.test("maxTurns: c.maxTurns,")).toBe(false);
    expect([..."const NOTE_CHARS = 700;".matchAll(LENGTH)]).toHaveLength(1);
  });
  it("lists every turn or step figure", () => {
    expect(FILES.filter((n) => TURNS.test(read(n))).sort())
      .toEqual(listed(TURN_ROWS));
  });
  it("lists every ceiling on a length", () => {
    const found = FILES.filter((n) => HANDLED.test(n)).flatMap((n) =>
      [...read(n).matchAll(LENGTH)].map((m) => `${n}:${m[1]}`));
    expect(found.sort()).toEqual(listed(LENGTH_ROWS));
  });
  it("lists every HELD ceiling", () => {
    const found = FILES.filter((n) => HANDLED.test(n)).flatMap((n) =>
      [...read(n).matchAll(HELD)].map((m) => `${n}:${m[1]}`));
    expect(found.sort()).toEqual(listed(HELD_ROWS));
  });
  it("lists every other MAX ceiling", () => {
    const found = FILES.filter((n) => HANDLED.test(n)).flatMap((n) =>
      [...read(n).matchAll(MAX)].filter((m) => !OTHER.test(m[1]!))
        .map((m) => `${n}:${m[1]}`));
    expect(found.sort()).toEqual(listed(MAX_ROWS));
  });
});
