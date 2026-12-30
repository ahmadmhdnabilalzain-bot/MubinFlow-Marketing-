// The plain-words account, continued: every decision a person made
// and the authority for it, and where the module fell short.
import type { RunData } from "./page-data";
import { esc, section, usd } from "./page-html";
import { approver } from "./page-account";
import { callsOf, docLink, runLink } from "./page-index";

type Rec = Record<string, any>;

const list = (items: string[]) => items.length === 0
  ? "<p class=n>Nothing of this kind is in the record.</p>"
  : `<ol>${items.map((i) => `<li>${i}</li>`).join("")}</ol>`;

/** 4. Every decision a person made, and under what authority. */
export function decisionsMade(d: RunData): string {
  const given = d.entered.map((e) => `<a href="#dec-${esc(e.id)}">${esc(
    e.person)}</a> gave "${esc(e.kind)}" on ${esc(e.givenAt)}, entered `
    + `${esc(e.enteredAt)}: ${esc(e.result)}. Authority: ${e.authority
      ? `"${esc(e.authority)}"` : "none stated"}${e.standing
      ? " (entered from the owner's standing choice)" : ""}.`);
  const onDocs = d.docs.filter((x) => x.record.envelope.clientApproval
    || x.record.envelope.release).map((x) => {
    const e = x.record.envelope as Rec;
    const key = `${e.artifact} version ${e.version}`;
    const ours = d.entered.filter((n) => n.result.includes(key));
    const plan = String(e.clientApproval?.proof ?? "").includes("plan ");
    const intake = String(e.clientApproval?.proof ?? "")
      .startsWith("yes to the brief ");
    const from = !e.clientApproval && !ours.length ? "no client approval "
      + "is recorded for it, and none is on file" : ours.length
      ? `entered from the decisions file as ${ours.map((n) =>
        `<a href="#dec-${esc(n.id)}">${esc(n.id)}</a>`).join(", ")}`
      : intake ? "the client's one yes to the whole brief, at intake"
      : plan ? "through the plan approval a person "
      + "gave" : '<b class=bad>not matched to any decision on file</b>';
    return `${docLink(e.artifact, e.version)}: ${from}.${approver(e)}`;
  });
  return "<h3>Every decision a person made</h3>"
    + "<p>These are the decisions entered, each by the person named. No "
    + "agent approved anything for the client: an approval below that "
    + "is not matched to a person is marked.</p>"
    + `${list(given)}<h4>Approvals and releases found on the documents`
    + `</h4>${list(onDocs)}`;
}

const NOT_DONE = /not[ -]checked|not[ -]answered|not[ -]measured|cannot hear/i;

function scan(v: unknown, path: string, out: string[]): void {
  if (typeof v === "string") {
    if (NOT_DONE.test(v)) out.push(`${path}: "${v.slice(0, 160)}"`);
  } else if (Array.isArray(v)) {
    v.forEach((x, i) => scan(x, `${path}[${i}]`, out));
  } else if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) scan(x, `${path}.${k}`, out);
  }
}

/** 5. Where the module fell short, and time and cost per agent. */
export function fellShort(d: RunData): string {
  const refused: string[] = [];
  const retried: string[] = [];
  for (const { task: t, attempts, run } of d.tasks) {
    for (const c of callsOf(d, t.id).filter((x) => !x.accepted)) {
      refused.push(`${runLink(t)}: ${esc(c.name)} was refused: ${esc(
        c.refusal ?? c.answer.slice(0, 200))}`);
    }
    if (attempts.length > 1 || run.length > 1) {
      retried.push(`${runLink(t)}: ${attempts.length} attempts, `
        + `${run.length} runs recorded.`);
    }
    const bad = run.filter((r) => r.state !== "done");
    for (const r of bad) refused.push(`${runLink(t)}: a run ended `
      + `${esc(r.state)}: ${esc(r.errorData ?? "no reason given")}`);
    if (["blocked", "failed"].includes(t.state)) refused.push(`${runLink(t)}`
      + `: the task is ${esc(t.state)}${t.blockedReason ? `: ${esc(
        t.blockedReason)}` : ""}.`);
    for (const c of callsOf(d, t.id).filter((x) =>
      x.name === "escalate" || x.name === "consult")) {
      refused.push(`${runLink(t)}: ${c.name === "consult" ? "consulted"
        : "escalated"}: ${esc(JSON.stringify(
        c.input).slice(0, 300))}`);
    }
  }
  const notDone: string[] = [];
  for (const x of d.docs) {
    const hits: string[] = [];
    scan(x.record.body, "body", hits);
    for (const h of hits) notDone.push(`${docLink(
      x.record.envelope.artifact, x.record.envelope.version)} ${esc(h)}`);
  }
  for (const a of d.media.analyses) {
    const hits: string[] = [];
    scan(a.parts, "parts", hits);
    notDone.push(...hits.map((h) => `Measures of ${esc(a.file)} ${esc(h)}`));
  }
  return "<h3>Where the module fell short</h3><h4>Refusals, blocks and "
    + `escalations</h4>${list(refused)}<h4>Retries</h4>${list(retried)}`
    + `<h4>Checks not done or not answered</h4>${list(notDone)}`
    + `<h4>Time and cost</h4>${cost(d)}`;
}

function cost(d: RunData): string {
  const by = new Map<string, { n: number; s: number; c: number }>();
  for (const { run } of d.tasks) {
    for (const r of run) {
      const a = by.get(r.agent) ?? { n: 0, s: 0, c: 0 };
      a.n += 1; a.c += Number(r.actualCost);
      a.s += (Date.parse(r.endedAt) - Date.parse(r.startedAt)) / 1000;
      by.set(r.agent, a);
    }
  }
  const rows = [...by].map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v.n}`
    + `</td><td>${v.s.toFixed(1)}</td><td>${usd(v.c)}</td></tr>`);
  const all = [...by.values()].reduce((a, v) => ({ n: a.n + v.n,
    s: a.s + v.s, c: a.c + v.c }), { n: 0, s: 0, c: 0 });
  return `<table><tr><th>Agent</th><th>Runs</th><th>Seconds</th><th>`
    + `Cost</th></tr>${rows.join("")}<tr><th>All</th><th>${all.n}</th>`
    + `<th>${all.s.toFixed(1)}</th><th>${usd(all.c)}</th></tr></table>`;
}

/** The whole account, for the top of the page. */
export function accountSection(d: RunData,
  parts: { who: string; study: string; pieces: string }): string {
  return section("account", "The run in plain words",
    "Built only from the records of this run. Each sentence links to "
    + "the step it comes from; the words in quotes are the agents' own.",
  `${parts.who}${parts.study}${parts.pieces}${decisionsMade(d)}`
    + fellShort(d));
}
