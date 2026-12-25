// Owner rule: no talk ends because a number was reached. Every count of
// tries or rounds in the talk and order code has a row here saying what
// its end is; a new one fails until it has one. A model run is not armed
// with a clock over its whole length: it is watched for silence
// (`quietWatch`), and its turns and seconds are expected
// figures. A new run clock fails here unless listed with its reason.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "../../../..");

/** Files that may still arm one, and why. */
const LISTED: Record<string, string> = {
  "packages/eval-run/src/bare.ts": "an exam run, no talk",
  "packages/eval-run/src/judge.ts": "an exam run, no talk",
  "packages/eval-run/src/pairwise-judge.ts": "an exam run, no talk",
  "packages/eval-run/src/graded.ts": "an exam run, no talk",
};

/** Every count of tries or rounds, under the reason it may stand. */
const COUNTS: [string, string[]][] = [
  ["sold term (row 25)", [
    "packages/contract/src/marketing-product-job.ts:MARKETING_REVISION_ROUNDS",
    "packages/engine/src/marketing/revisions.ts:REVISION_ROUNDS",
    "packages/engine/src/marketing/revisions.ts:SOCIAL_REVISION_ROUNDS",
    "packages/worker-service/src/logo-order.ts:MAX_ROUNDS",
  ]],
  ["the owner's three rounds, then the manager or a told hold", [
    "packages/contract/src/marketing-floor-verdict.ts:"
      + "MARKETING_FLOOR_ROUNDS_MAX",
    "packages/contract/src/marketing-floor-guidelines.ts:"
      + "MARKETING_FLOOR_ROUNDS_BACK_MAX",
    "packages/contract/src/marketing-rounds.ts:MARKETING_TALK_ROUNDS",
    "packages/marketing/src/marketing/services/talks-unclosed.ts:"
      + "MARKETING_TALK_UNCLOSED_TURNS",
  ]],
  ["the judge's rounds, then the managing director decides", [
    "packages/marketing/src/marketing/services/council-run.ts:DISTINCT_ROUNDS",
    "packages/marketing/src/marketing/services/council-worst.ts:JUDGE_ROUNDS",
  ]],
  ["asks of one field; the seat's answer then counts as a slip", [
    "packages/marketing/src/marketing/services/council-fields.ts:FIELD_TRIES",
    "packages/marketing/src/marketing/services/council-fields.ts:FIELD_ROUNDS",
  ]],
  ["the specialist's asks, then the performance lead", [
    "packages/worker-service/src/ads-bid.ts:OWN_ASKS",
  ]],
  ["the owner's two paid takes (4k), then the manager decides", [
    "packages/media-gen/src/narration-types.ts:MAX_TRIES",
  ]],
  ["a send or read fault: retried, then told or handed over", [
    "packages/host-prod/src/form-tidy.ts:ROUNDS",
    "packages/host-prod/src/runner-mail.ts:MAX_TRIES",
    "packages/host-prod/src/read-back-order.ts:TRIES",
    "packages/host-prod/src/stopped.ts:STUCK_TRIES",
    "packages/host-prod/src/stopped.ts:STEP_TRIES",
    "packages/marketing/src/marketing/services/support-answer.ts:MAX_DEFERRALS",
    "packages/worker-service/src/ads-commerce.ts:MAX_TRIES",
    "packages/worker-service/src/ads-replies.ts:SEND_TRIES",
    "packages/worker-service/src/ads-core.ts:MAX_TRIES",
    "packages/worker-service/src/schedule-core.ts:MAX_TRIES",
    "packages/worker-service/src/schedule-core.ts:POST_TRIES",
  ]],
  ["paid makes, not changed without a ruling", [
    "packages/media-gen/src/lock-stress.ts:CHARACTER_TRIES",
  ]],
  ["a provider's passing fault; the unit is retried", [
    "packages/queue/src/metered-session.ts:SLOW_TRIES",
    "packages/queue/src/metered-session.ts:FAULT_TRIES",
  ]],
  ["a loop guard for one tick; the next goes on", [
    "packages/worker-service/src/website-order.ts:MAX_STEPS",
  ]],
  ["a least number, not a ceiling", [
    "packages/contract/src/marketing-art-website-grade.ts:"
      + "MIN_PREMIUM_ROUNDS",
  ]],
  ["says so and ends nothing", [
    "packages/contract/src/marketing-consult.ts:MARKETING_TALK_MANY_TURNS",
    "packages/runner/src/long-run.ts:LONG_TURNS",
    "apps/web/src/server/chat-desk-state.ts:TOLD_AFTER_FAILS",
  ]],
  ["words wait for the running turn; client told", [
    "apps/web/src/server/chat-desk-state.ts:MAX_RESTARTS",
  ]],
  ["wrong sign-in words: security", [
    "apps/web/src/server/auth.ts:MAX_TRIES",
  ]],
];
const COUNTED = ["marketing", "runner", "queue", "worker-service",
  "host-prod", "engine", "contract", "media-gen", "pilot", "client-api",
  "intake-reader"].map((p) => `packages/${p}/src/`).concat("apps/web/src/");
const COUNT = new RegExp("^(?:export )?const ((?:\\w+_)?(?:TRIES|ATTEMPTS|"
  + "ROUNDS|ASKS|RESTARTS|STEPS|TURNS|DEFERRALS|TOLD_AFTER)(?:_\\w+)?) *= *\\d",
"gm");
export const countsIn = (text: string): string[] =>
  [...text.matchAll(COUNT)].map((m) => m[1]!);

const LONG = "(?:maxSeconds|maxMs|limitMs|LIMIT_MS)";
const CLOCK = new RegExp("(setTimeout\\([\\s\\S]{0,200}?(?:abort|kill)"
  + "[\\s\\S]{0,200}?" + LONG + "|AbortSignal\\.timeout\\([^)]*" + LONG + ")");
export const armsClock = (text: string): boolean => CLOCK.test(text);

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
  }).concat(sources(join(ROOT, "apps/web/src")));

/** A talk or a list of answers kept only in part. */
const LAST = /\b(turns|answers|said)\b[^;\n]*\]?\.slice\(-/;

describe("the clock rule sees what the review found", () => {
  it("sees a whole run's limit and a killed process", () => {
    expect(armsClock("setTimeout(() => r.ctl.abort(), r.limitMs);"))
      .toBe(true);
    expect(armsClock("setTimeout(() => { p.kill(); }, limitMs);"))
      .toBe(true);
  });
});

/** A person's own words cut at a length: by `slice`, or by a form
 * reader given a ceiling. */
const CUT = new RegExp("\\b(?:text|words|say|note|comments?|why|feedback|idea|"
  + "change|answer|request)(?:\\.trim\\(\\))?\\.slice\\(0, *\\d[\\d_]+\\)|"
  + "\\b(?:text|field)\\((?:f|form), *\"(?:text|words|say|note|comments|why|"
  + "change|answer|request|message)\", *\\d");
/** Where a client's words come in. */
const DOORS = ["apps/web/src/", "packages/client-api/src/"];
/** What is cut there and is not a person's words being kept, and why. */
const CUTS: Record<string, string> = {
  "apps/web/src/components/client/profile-line.tsx":
    "the label of a fold; the line itself is shown whole under it",
  "apps/web/src/owner/records.ts": "the subject of a row; the whole is kept",
};

describe("no words cut at a length", () => {
  it("sees a cut and a reader with a ceiling", () => {
    expect(CUT.test("text: text.trim().slice(0, 300) },")).toBe(true);
    expect(CUT.test('const say = text(f, "say", 1200);')).toBe(true);
    expect(CUT.test("m: r.message.slice(0, 200)")).toBe(false);
  });
  it("finds none beyond those listed", () => {
    const cut = FILES.map((p) => p.slice(ROOT.length + 1))
      .filter((n) => DOORS.some((d) => n.startsWith(d))
        && CUT.test(readFileSync(join(ROOT, n), "utf8"))).sort();
    expect(cut).toEqual(Object.keys(CUTS).sort());
  });
});

describe("no talk kept only in its last lines", () => {
  it("finds none", () => {
    const cut = FILES.filter((p) => LAST.test(readFileSync(p, "utf8")))
      .map((p) => p.slice(ROOT.length + 1));
    expect(cut).toEqual([]);
  });
});

describe("no run clock over a model run", () => {
  it("sees one armed either way", () => {
    expect(armsClock("setTimeout(() => ctl.abort(),\n  l.maxSeconds)"))
      .toBe(true);
    expect(armsClock("AbortSignal.timeout(o.maxSeconds * 1000)"))
      .toBe(true);
    expect(armsClock("setTimeout(() => ctl.abort(), w.timeoutMs);"))
      .toBe(false);
  });
  it("finds none beyond those listed", () => {
    const armed = FILES.filter((p) => armsClock(readFileSync(p, "utf8")))
      .map((p) => p.slice(ROOT.length + 1)).sort();
    expect(armed).toEqual(Object.keys(LISTED).sort());
  });
});

describe("no count without a row", () => {
  it("sees a new count of tries or rounds", () => {
    expect(countsIn("export const MAX_TRIES = 3;\nconst ROUNDS = 2;"))
      .toEqual(["MAX_TRIES", "ROUNDS"]);
    expect(countsIn("const MAX_ROWS = 3;")).toEqual([]);
  });
  it("has one row for each, and no row without one", () => {
    const found = FILES.flatMap((p) => {
      const name = p.slice(ROOT.length + 1);
      return COUNTED.some((d) => name.startsWith(d))
        ? countsIn(readFileSync(p, "utf8")).map((c) => `${name}:${c}`) : [];
    }).sort();
    expect(found).toEqual(COUNTS.flatMap(([, rows]) => rows).sort());
  });
});
