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
import { SERVICE_CHATS } from "../lib/service-chats";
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
  const model = process.env["MARKETING_CHAT_MODEL"];
  if (!model) return null;
  const m = await loadServer<typeof import("./chat-people")>(
    "chat-people.ts");
  return (slot.__mubinScope = m.runnerScopeJudgeOf(model));
}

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
    () => judge({ words, services: SERVICE_CHATS.filter((s) => s.launch)
      .map((s) => s.name.en) }));
    const rest = flat(r.rest);
    return !r.outside || !flat(words).includes(rest) ? words : rest;
  } catch (e) {
    console.error("scope judge failed", e);
    return words;
  }
}

type Answer = { ok: boolean };

/** Runs a change act on what of the words is within the services. */
export async function withinScope<T extends Answer>(job: string,
  words: string, act: (words: string) => Promise<T>) {
  const within = await read(job, words);
  if (within === words) return act(words);
  if (!within) {
    return { ok: false as const, code: "not-offered",
      message: "That is not something we do." };
  }
  const r = await act(within);
  return r.ok ? { ...r, note: "not-offered" } : r;
}
