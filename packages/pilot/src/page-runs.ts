// The agents' runs: the task, the model, the pack files read, every
// tool call with its answer or refusal, the time and the cost.
import type { RunEvent } from "@payroll/marketing-runner";
import type { Attempt, RunData } from "./page-data";
import { esc, fold, kv, section, usd, verbatim } from "./page-html";

type Rec = Record<string, any>;
type Ev<K extends RunEvent["kind"]> = Extract<RunEvent, { kind: K }>;

function tool(e: Ev<"tool">, pictures: string[]): string {
  const state = e.accepted ? "accepted" : "refused";
  const imgs = e.images.map((p) => {
    pictures.push(p);
    return `<img alt="a picture the tool returned" src="pictures/${esc(
      p.split("/").pop())}">`;
  }).join("");
  return `<div class=card><span class="tag${e.accepted ? "" : " bad"}">`
    + `${state}</span> <b>${esc(e.name)}</b>`
    + `${e.refusal ? `<p class=bad>${esc(e.refusal)}</p>` : ""}`
    + `${fold("What was sent", verbatim(e.input))}`
    + `${fold("What came back", verbatim(e.answer))}${imgs}</div>`;
}

function attempt(a: Attempt, n: number, pictures: string[]): string {
  const start = a.events.find((e): e is Ev<"start"> => e.kind === "start");
  const end = a.events.find((e): e is Ev<"end"> => e.kind === "end");
  const calls = a.events.filter((e): e is Ev<"tool"> =>
    e.kind === "tool");
  const said = a.events.filter((e): e is Ev<"message"> =>
    e.kind === "message" && e.role === "assistant");
  const state = end ? `${end.state}: ${end.reason}`
    : "cut short: no end was recorded";
  return `<div class=card><h4>Attempt ${n}: ${esc(state)}</h4>`
    + (start ? `<p>Model <b>${esc(start.model)}</b>; started ${esc(
      start.at)}.</p>${fold("The task as the agent was given it",
      verbatim(start.task))}` : "")
    + (end ? `<p>${end.turns} turns, ${end.seconds.toFixed(1)} seconds, `
      + `${usd(end.costMicros)}.</p>${fold("Pack files read ("
      + `${end.packFilesRead.length})`, verbatim(
        end.packFilesRead.join("\n")))}` : "")
    + `<p>${calls.length} tool calls.</p>${calls.map((c) =>
      tool(c, pictures)).join("")}`
    + (said.length ? fold("What the agent wrote between calls",
      said.map((m) => verbatim(m.text)).join("")) : "")
    + (start ? fold("Technical: system prompt, tools, limits",
      kv({ tools: start.tools, skills: start.skills,
        limits: start.limits }) + verbatim(start.system)) : "")
    + "</div>";
}

/** The runs section; `pictures` collects the files it points at. */
export function runsSection(d: RunData, pictures: string[]): string {
  const body = d.tasks.map((t) => {
    const k = t.task as Rec;
    const head = `${k.agent}: ${k.step} ${k.artifact} version ${k.version}`;
    const runs = t.run.map((r) => `<p>Run ${esc(r.id)}: ${esc(r.state)}, `
      + `model ${esc(r.model)}, ${esc(r.startedAt)} to ${esc(r.endedAt)}, `
      + `${usd(Number(r.actualCost))}.${r.errorData
        ? ` <span class=bad>${esc(r.errorData)}</span>` : ""}</p>`)
      .join("");
    return `<div class=card id="run-${esc(k.id)}"><details><summary>`
      + `<span class=tag>${esc(k.state)}</span> ${esc(head)}</summary>`
      + `<p>${esc(k.todo)}</p>${runs}`
      + `${t.attempts.map((a, i) => attempt(a, i + 1, pictures))
        .join("")}</details></div>`;
  }).join("");
  return section("runs", "What each agent did",
    "One block for each task: what was asked, which model did it, what "
    + "it read, every tool it used and what the tool answered.",
  body || "<p class=n>No agent has run yet.</p>");
}
