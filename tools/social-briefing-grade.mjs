// Grades one briefing chat (LEDGER 4kg): code checks, then a blind
// extraction of the brief, then a Sonnet grader with a written rubric
// (tools/social-briefing-prompts.mjs). No Opus (4ts). The score:
// coverage 40, rubric criteria 40, persona expectations 20; a chat
// passes with no code fault, a score of 90 or more (4uc) and no
// criterion under 6.
import { aloneSaid } from './lib/strict-answer.mjs';
import { checkChat } from "./social-briefing-check.mjs";
import { EXTRACT_SYSTEM, GRADE_SYSTEM, gradeTask } from
  "./social-briefing-prompts.mjs";

export const PASS_MARK = 90;
export const CRITERION_FLOOR = 6;
const OK = new Set(["covered", "defaulted", "skipped-ok"]);

/** The first JSON object in a model's answer. */
export function jsonOf(text) {
  const t = String(text).replace(/```(json)?/g, "");
  const a = t.indexOf("{");
  if (a < 0) throw new Error("no JSON in the answer");
  let depth = 0; let str = false;
  for (let i = a; i < t.length; i += 1) {
    const ch = t[i];
    if (str) { if (ch === "\\") i += 1; else if (ch === '"') str = false; }
    else if (ch === '"') str = true;
    else if (ch === "{") depth += 1;
    else if (ch === "}" && --depth === 0) return JSON.parse(t.slice(a, i + 1));
  }
  throw new Error("no JSON in the answer");
}

const said = (chat) => chat.map((m) => `${m.who === "client" ? "CLIENT"
  : "AGENT"}: ${m.text}`).join("\n\n");

/** The score parts from a grader's answer. */
const tagOf = (need) => String(need).split(":")[0].trim().toLowerCase();

export function scoreOf(s, g) {
  const cov = s.needs.map((n) => g.coverage?.find((c) => tagOf(c.need)
    === n));
  const covered = cov.filter((c) => c && OK.has(c.status)).length;
  const crit = Object.values(g.criteria ?? {}).map((c) => Number(c.score));
  const meanCrit = crit.length ? crit.reduce((a, b) => a + b, 0) / crit.length
    : 0;
  const met = (g.expect ?? []).filter((e) => e.met).length;
  const total = Math.max(s.expect.length, (g.expect ?? []).length, 1);
  const score = 40 * covered / s.needs.length + 4 * meanCrit
    + 20 * met / total;
  const missed = s.needs.filter((n, i) => !cov[i] || !OK.has(cov[i].status));
  const low = Object.entries(g.criteria ?? {}).filter(([, c]) =>
    Number(c.score) < CRITERION_FLOOR).map(([k]) => k);
  return { score: Math.round(score * 10) / 10, covered, needs:
    s.needs.length, missed, low, met, expects: total };
}

/** Extract, check and grade a finished chat. `asks.plain(kind, system,
 * task)` is the harness's plain Sonnet. Returns the whole result. */
export async function gradeChat(s, chat, asks) {
  const agent = chat.filter((m) => m.who === "agent").map((m) => m.text);
  const costs = [];
  const ex = await asks.plain("extract", EXTRACT_SYSTEM, said(chat));
  costs.push({ kind: "extract", usd: ex.costUsd });
  let brief = {};
  try { brief = jsonOf(ex.text); } catch { brief = { error: "unreadable" }; }
  const checks = checkChat(s, agent, brief);
  const gr = await asks.plain("grade", GRADE_SYSTEM, gradeTask(s, chat,
    checks.faults, brief));
  costs.push({ kind: "grade", usd: gr.costUsd });
  const g = aloneSaid(gr.text);
  const part = scoreOf(s, g);
  const pass = checks.ok && part.score >= PASS_MARK && part.low.length === 0;
  return { pass, ...part, checks, brief, grade: g, costs };
}
