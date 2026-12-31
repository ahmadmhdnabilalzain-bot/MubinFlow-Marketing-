// The scripted agents. A script stands where a model stands: it reads
// the task message the runner gives, and makes the calls that step
// asks for through the real tool host. The pilot's scripted model
// (its sample documents, the sizing of a tier) is reused whole.
import type { MarketingTask } from "@payroll/contract";
import {
  marketingCatalogueEntry, marketingShowerOf,
} from "@payroll/engine/marketing";
import type { ModelSession, SessionRequest }
  from "@payroll/marketing-runner";
import { COMPOSITION } from "../../media-studio/tests/kit";
import { scripted } from "../../pilot/tests/kit";
import { ALL_POINTS } from "../../../tools/lib/points-testkit.mjs";
import { TALK_REPLY } from "../tests/talk-reply";

const field = (m: string, name: string) =>
  new RegExp(`^${name}: (.*)$`, "m").exec(m)?.[1];

/** The task a message describes (the fields the scripts read). */
export function taskOfMessage(first: string): MarketingTask {
  const todo = /\nto do: ([\s\S]*?)\n\nFollow your operating/
    .exec(first)?.[1] ?? "";
  return { id: /\(give it as "task" to task_update\): (.*)$/m
    .exec(first)?.[1] ?? "task", client: field(first, "client")!,
  step: field(first, "step")!, artifact: field(first, "artifact")!,
  version: Number(field(first, "version to write or act on")),
  period: field(first, "period")!, todo,
  key: field(first, "key"), builtFrom: builtOf(first),
  agent: showerOf(field(first, "step"), field(first, "artifact")!),
  } as unknown as MarketingTask;
}

/** The message names no agent; the one script that needs it is `show`,
 * which only the document's own shower takes. */
function showerOf(step: string | undefined, artifact: string) {
  const e = step === "show" ? marketingCatalogueEntry(artifact as
    Parameters<typeof marketingCatalogueEntry>[0]) : undefined;
  return e ? marketingShowerOf(e) : undefined;
}

/** The documents the task is built from, as the message lists them. */
function builtOf(first: string): unknown[] {
  const line = field(first, "built from") ?? "nothing yet";
  return line === "nothing yet" ? []
    : line.split("; ").map((x) => JSON.parse(x) as unknown);
}

const prevMonth = (m: string) => {
  const [y, mo] = m.split("-").map(Number) as [number, number];
  return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, "0")}`;
};

/** The sample documents name the pilot's client; a script of the road
 * writes for the client the task names. */
function forClient(v: unknown, client: string, month: string,
  shift: boolean): unknown {
  if (v === "demo-bakery") return client;
  if (!shift && typeof v === "string") return v;
  // the sample calendar's slots say another month than the period's
  if (typeof v === "string") {
    return v.replace(/_202702_/g, `_${month.replace("-", "")}_`)
      .replace(/^2027-0([12])((?:-\d\d)?)$/, (_m, n: string, d: string) =>
        `${n === "2" ? month : prevMonth(month)}${d}`);
  }
  const again = (x: unknown) => forClient(x, client, month, shift);
  if (Array.isArray(v)) return v.map(again);
  if (v && typeof v === "object") return Object.fromEntries(
    Object.entries(v).map(([k, x]) => [k, again(x)]));
  return v;
}

/** One session for every task: it finds its task in the message. */
export function scriptedSession(seen: MarketingTask[] = [],
  said: { tool: string; text: string }[] = []): ModelSession {
  return { run: (r) => taskOfMessage(r.first).todo.includes("`talk_close`")
    ? confirms(r, taskOfMessage(r.first), said)
    : taskOfMessage(r.first).todo.includes("`consult_answer`")
      ? answers(r, taskOfMessage(r.first), said)
      : scripted(seen)(taskOfMessage(r.first)).run({ ...r,
    dispatch: async (tool, input) => {
      const task = taskOfMessage(r.first);
      // the sample's dates move to the month the period starts in
      const shifted = forClient(input, task.client,
        task.period.slice(0, 7),
        (input as any)?.document?.envelope?.artifact
        === "content-calendar");
      if (tool === "artifact_submit" && task.artifact
        === "video-deliverable") {
        return deliverFilm(r, task, shifted as any, said);
      }
      const a = await r.dispatch(tool, shifted);
      said.push({ tool, text: a.text.slice(0, 400) });
      // a calendar held for ignoring a signed note: read the refusal,
      // cite the note as it asks, and send it again
      const held = /the signed learning note of (\S+) is not cited/
        .exec(a.text);
      if (held) {
        const doc = shifted as any;
        const head = doc.document.body.calendarHeader ??= {};
        head.learningNote = { week: held[1], applied: true, line:
          "more questions to the audience, as the note found they did "
          + "better" };
        const b = await r.dispatch(tool, doc);
        said.push({ tool, text: b.text.slice(0, 400) });
        return b;
      }
      return a;
    } }) };
}

/** A seat's turn on a talk answered to it: it reads and confirms. */
async function confirms(r: SessionRequest, task: MarketingTask,
  said: { tool: string; text: string }[]) {
  const a = await r.dispatch("talk_close", { client: task.client,
    talk: task.key, ...TALK_REPLY });
  said.push({ tool: "talk_close", text: a.text.slice(0, 400) });
  return { reason: "finished" as const, turns: 1, costMicros: 1, usage: {
    inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
}

/** A colleague asked on a talk: it answers in its own words, as the
 * operations manager does on a matter sent up. */
async function answers(r: SessionRequest, task: MarketingTask,
  said: { tool: string; text: string }[]) {
  const consult = /\(consult "([^"]+)"/.exec(task.todo)?.[1];
  const a = await r.dispatch("consult_answer", { client: task.client,
    consult, points: ALL_POINTS, answer: "Seen. I have moved the next "
    + "posts to the evening and will read the week's figures again on "
    + "Sunday; nothing in the plan changes." });
  said.push({ tool: "consult_answer", text: a.text.slice(0, 400) });
  return { reason: "finished" as const, turns: 1, costMicros: 1, usage: {
    inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
}

const jsonOf = (text: string) => {
  const line = text.split("\n").find((l) => l.startsWith("{"));
  return line ? JSON.parse(line) : {};
};

/** What the film's maker does: renders the final, cites its hash in
 * each file row, and, as each refusal asks, holds for the client the
 * questions the viewer did not answer. */
async function deliverFilm(r: SessionRequest, task: MarketingTask,
  input: any, said: { tool: string; text: string }[]) {
  const render = await r.dispatch("media_render", { piece: task.key,
    route: "composition", source: COMPOSITION, mode: "final" });
  said.push({ tool: "media_render", text: render.text.slice(0, 300) });
  const hash = jsonOf(render.text).output?.fileHash as string | undefined;
  const body = input.document.body;
  for (const f of body.files ?? []) f.fileHash = hash;
  let last = await r.dispatch("artifact_submit", input);
  for (let i = 0; i < 3; i += 1) {
    said.push({ tool: "artifact_submit", text: last.text.slice(0, 600) });
    const m = /the viewer did not answer: ([a-z0-9-, ]+)\./i
      .exec(last.text);
    const f = /the viewer found a problem: ([a-z0-9-, ]+)/i
      .exec(last.text);
    if (!m && !f) break;
    const add = (qs: string, prefix: string) => qs.split(",").map((q) =>
      q.trim().split(" ")[0]!).filter(Boolean).map((q) => ({
      heldFor: "final-listen", who: "client", item: `${prefix}${q}` }));
    body.stillToConfirm = [...(body.stillToConfirm ?? []),
      ...(m ? add(m[1]!, "viewer not answered: ") : []),
      ...(f ? add(f[1]!, "the viewer found a problem: ") : [])];
    last = await r.dispatch("artifact_submit", input);
  }
  return last;
}
