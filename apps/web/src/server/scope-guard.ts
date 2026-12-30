// A client who asks for something outside the five services gets one
// plain sentence: nothing is recorded as a change and no round is used.
// A real change in the same words goes on. The judgement is a model's,
// read against the services' own names; the gate here: what goes on is
// the client's own words, cut down, never words a model wrote.
import { marketingCardRefusal } from "@payroll/marketing/marketing";
import { tooLong } from "@payroll/marketing-client-api/limits";
import type {
  ScopeInput, ScopeReading,
} from "@payroll/marketing-runner";
import { NOT_OURS } from "@payroll/marketing-runner/five-services";
import { logError } from "@payroll/marketing-worker-service/error-log";
import { classifyChange } from "../lib/change-rules";
import { chatOn } from "./chat-on";
import { loadServer } from "./load";
import { serviceOfJob, withUsage } from "../../../../tools/lib/usage.mjs";

export type ScopeJudge = (i: ScopeInput) => Promise<ScopeReading>;
const slot = globalThis as unknown as { __mubinScope?: ScopeJudge | null };

/** The host, or a test's stand-in, sets who judges. */
export const setScopeJudge = (j: ScopeJudge | null) => {
  slot.__mubinScope = j;
};

async function judgeOf(): Promise<ScopeJudge | null> {
  if (slot.__mubinScope) return slot.__mubinScope;
  if (!chatOn()) return null;
  const m = await loadServer<typeof import("./chat-people")>(
    "chat-people.ts");
  return (slot.__mubinScope = m.runnerScopeJudgeOf());
}

let failed = 0;
/** How often the judge failed since the host started. */
export const scopeFailures = () => failed;

const flat = (t: string) => t.replace(/\s+/gu, " ").trim();

/** The part of the words the act may take: all of them when nothing is
 * outside (or nobody can judge), "" when all of it is. */
async function read(job: string, words: string): Promise<string> {
  // a card number and an overlong text never reach a model
  if (!words || tooLong(words, "chat") || marketingCardRefusal(words)) {
    return words;
  }
  const judge = await judgeOf();
  if (!judge) return words;
  try {
    const r = await withUsage({ job, step: "scope",
      role: "account-manager",
      service: serviceOfJob(process.env["MF_JOBS_ROOT"], job) },
    () => judge({ words }));
    const rest = flat(r.rest);
    return !r.outside || !flat(words).includes(rest) ? words : rest;
  } catch (e) {
    failed += 1;
    logError(e, { route: "scope-judge", job, failures: failed });
    return words;
  }
}

type Answer = { ok: boolean };

/** For a chat whose own agent reads ordinary words with the same rule:
 * the judge is asked only where the keyword guard would answer before
 * that agent, so one message is one model call. */
export const withinChatScope = <T extends Answer>(job: string,
  words: string, act: (words: string) => Promise<T>) =>
  ["service", "fact"].includes(classifyChange(words).kind)
    ? withinScope(job, words, act) : act(words);

/** Runs a change act on what of the words is within the services. */
export async function withinScope<T extends Answer>(job: string,
  words: string, act: (words: string) => Promise<T>) {
  const within = await read(job, words);
  if (within === words) return act(words);
  if (!within) {
    return { ok: false as const, code: "not-offered",
      message: NOT_OURS };
  }
  const r = await act(within);
  return r.ok ? { ...r, note: "not-offered" } : r;
}
