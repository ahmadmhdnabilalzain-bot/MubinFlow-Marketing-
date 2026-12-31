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
  ["rulings given at once; the next waits, none is refused (5dg)", [
    "packages/contract/src/marketing-rounds.ts:MARKETING_TALK_ROUNDS",
  ]],
  ["at the count the team gets a row whose goOn goes on (5dg)", [
    "packages/contract/src/marketing-floor-verdict.ts:"
      + "MARKETING_FLOOR_ROUNDS_MAX",
  ]],
  ["council: not yet ruled", [
    "packages/marketing/src/marketing/services/council-run.ts:DISTINCT_ROUNDS",
    "packages/marketing/src/marketing/services/council-worst.ts:JUDGE_ROUNDS",
    "packages/marketing/src/marketing/services/council-fields.ts:FIELD_TRIES",
    "packages/marketing/src/marketing/services/council-fields.ts:FIELD_ROUNDS",
  ]],
  ["an order's count: not yet ruled", [
    "packages/host-prod/src/form-tidy.ts:ROUNDS",
    "packages/host-prod/src/runner-mail.ts:MAX_TRIES",
    "packages/host-prod/src/stopped.ts:STUCK_TRIES",
    "packages/host-prod/src/stopped.ts:STEP_TRIES",
    "packages/marketing/src/marketing/services/support-answer.ts:MAX_DEFERRALS",
    "packages/media-gen/src/narration-types.ts:MAX_TRIES",
    "packages/worker-service/src/ads-commerce-rest.ts:MAX_TRIES",
    "packages/worker-service/src/ads-replies.ts:SEND_TRIES",
    "packages/worker-service/src/ads-core.ts:MAX_TRIES",
    "packages/worker-service/src/ads-bid.ts:ASKS",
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
  ["words wait for the running turn; client told", [
    "apps/web/src/server/chat-desk-state.ts:MAX_RESTARTS",
  ]],
  ["wrong sign-in words: security", [
    "apps/web/src/server/auth.ts:MAX_TRIES",
  ]],
  ["ends at a person; nothing is taken as a yes", [
    "packages/marketing/src/marketing/services/consent-asks.ts:ASKS",
  ]],
  ["it only tells the team", [
    "packages/host-prod/src/reply-wait-step.ts:TRIES",
    "packages/worker-service/src/order-net.ts:SILENT_ASKS",
  ]],
  ["last safety of a talk (5dp), goes up to the next manager", [
    "packages/contract/src/marketing-rounds.ts:MARKETING_TALK_ASKS",
    "packages/contract/src/marketing-rounds.ts:MARKETING_TALK_RULING_ASKS",
    "packages/contract/src/marketing-rounds.ts:MARKETING_ARABIC_RULER_ASKS",
    "packages/engine/src/marketing/talk-asked.ts:ASKS",
  ]],
  ["guard of the door / health sign, no talk", [
    "apps/web/src/server/data/support.ts:CHAT_TRIES_TIMES",
    "apps/web/src/server/desk-health.ts:HUNG_ROUNDS",
  ]],
];
const COUNTED = ["marketing", "runner", "queue", "worker-service",
  "host-prod", "engine", "contract", "media-gen", "pilot", "client-api",
  "intake-reader"].map((p) => `packages/${p}/src/`).concat("apps/web/src/");
const COUNT = new RegExp("^(?:export )?const ((?:\\w+_)?(?:TRIES|ATTEMPTS|"
  + "ROUNDS|ASKS|RESTARTS|STEPS|DEFERRALS|TOLD_AFTER)(?:_\\w+)?) *= *\\d",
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
