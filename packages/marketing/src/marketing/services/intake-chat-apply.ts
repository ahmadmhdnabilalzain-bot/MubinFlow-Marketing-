// What the code does with one turn of the intake agent (LEDGER 4le):
// the agent decides what to say and what it learned; the code checks
// that each thing is allowed and refuses the turn, with the reason,
// when it is not. A refused turn changes nothing.
import type {
  MarketingIntakeChatState, MarketingSiteFinding,
} from "@payroll/contract";
import {
  marketingChatAddress, marketingChatClean, marketingChatProblems,
  marketingChatValue,
} from "./intake-chat-fields";

/** What one turn of the agent says and learns. */
export type MarketingIntakeAgentTurn = {
  /** One question, or the summary before the client confirms. */
  say: string;
  /** Answers the client just gave, by field. */
  record?: { field: string; value: string }[] | undefined;
  /** Other facts the client gave that no field holds. */
  extras?: { key: string; value: string }[] | undefined;
  /** Findings of the site this question puts to the client. */
  put?: string[] | undefined;
  /** Findings the client's last answer settles, with the answer. */
  resolve?: { finding: string; note: string }[] | undefined;
  /** The agent holds that nothing required is missing. */
  ready?: boolean | undefined;
};

const MAX_EXTRAS = 40;
const QUESTION = /[?\u061f]/g;

/** The client has spoken since the agent's turn at index `i`. */
const answeredSince = (st: MarketingIntakeChatState, i: number) =>
  st.turns.some((t, k) => k > i && t.from === "client");

function sayProblems(say: string): string[] {
  if (marketingChatClean(say, 2000) === "") return ["say is empty"];
  const q = say.match(QUESTION)?.length ?? 0;
  return q > 1 ? [`${q} questions in one turn: ask one at a time`] : [];
}

function recordAll(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, at: string) {
  const problems: string[] = [];
  const answers = { ...st.answers };
  let site: string | null = null;
  for (const r of t.record ?? []) {
    if (!st.turns.some((x) => x.from === "client")) {
      problems.push("nothing can be recorded before the client speaks");
      break;
    }
    const v = marketingChatValue(r.field, r.value, at);
    if (!v.ok) { problems.push(v.why); continue; }
    if (r.field === "existing-site" && v.answer.value !== "none") {
      const a = marketingChatAddress(v.answer.value);
      if (!a) { problems.push("existing-site is an address or none");
        continue; }
      v.answer.value = a;
      if (a !== st.answers["existing-site"]?.value) site = a;
    }
    answers[r.field] = v.answer;
  }
  return { answers, problems, site };
}

function extrasOf(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn) {
  const extras = { ...st.extras };
  for (const e of t.extras ?? []) {
    const k = marketingChatClean(e.key, 60);
    const v = marketingChatClean(e.value, 600);
    if (k !== "" && v !== "") extras[k] = v;
  }
  return Object.keys(extras).length > MAX_EXTRAS
    ? { extras: st.extras, problems: [`at most ${MAX_EXTRAS} extras`] }
    : { extras, problems: [] as string[] };
}

function settle(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, at: string) {
  const problems: string[] = [];
  const findings: MarketingSiteFinding[] = (st.study?.findings ?? [])
    .map((f) => ({ ...f }));
  for (const id of t.put ?? []) {
    const f = findings.find((x) => x.id === id);
    if (f) f.put = st.turns.length;
    else problems.push(`no finding "${id}" to put`);
  }
  for (const r of t.resolve ?? []) {
    const f = findings.find((x) => x.id === r.finding);
    const note = marketingChatClean(r.note, 400);
    if (!f) problems.push(`no finding "${r.finding}" to resolve`);
    else if (f.put === undefined || !answeredSince(st, f.put)) {
      problems.push(`finding "${f.id}" was not put to the client and `
        + "answered");
    } else if (note === "") problems.push(`finding "${f.id}": no answer`);
    else f.resolved = { note, at };
  }
  return { findings, problems };
}

/** Applies a turn to the state, or says why it is refused. The turn's
 * words are not added to the transcript here. `site` is set when the
 * client gave an address the survey has not read. */
export function marketingChatApply(st: MarketingIntakeChatState,
  t: MarketingIntakeAgentTurn, at: string):
{ ok: true; state: MarketingIntakeChatState; site: string | null }
| { ok: false; problems: string[] } {
  const rec = recordAll(st, t, at);
  const ex = extrasOf(st, t);
  const sf = settle(st, t, at);
  const problems = [...sayProblems(t.say), ...rec.problems, ...ex.problems,
    ...sf.problems];
  const none = rec.answers["existing-site"]?.value === "none";
  const study = st.study && rec.site === null && !none
    ? { ...st.study, findings: sf.findings } : null;
  const next: MarketingIntakeChatState = { ...st, answers: rec.answers,
    extras: ex.extras, study, ready: false };
  if (t.ready === true) {
    const open = rec.site !== null
      ? ["the client's site has not been studied"]
      : marketingChatProblems(next);
    for (const p of open) problems.push(`not ready: ${p}`);
    next.ready = open.length === 0;
  }
  if (problems.length > 0) return { ok: false, problems };
  return { ok: true, state: next, site: rec.site };
}
