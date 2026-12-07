// The scripted agents. A script stands where a model stands: it reads
// the task message the runner gives, and makes the calls that step
// asks for through the real tool host. The pilot's scripted model
// (its sample documents, the sizing of a tier) is reused whole.
import type { MarketingTask } from "@payroll/contract";
import type { ModelSession } from "@payroll/marketing-runner";
import { scripted } from "../../pilot/tests/kit";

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
  key: field(first, "key"), builtFrom: [] } as unknown as MarketingTask;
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
  return { run: (r) => scripted(seen)(taskOfMessage(r.first)).run({ ...r,
    dispatch: async (tool, input) => {
      const task = taskOfMessage(r.first);
      const shifted = forClient(input, task.client, task.period,
        (input as any)?.document?.envelope?.artifact
        === "content-calendar");
      const a = await r.dispatch(tool, shifted);
      said.push({ tool, text: a.text.slice(0, 400) });
      // a calendar held for ignoring a signed note: read the refusal,
      // cite the note as it asks, and send it again
      const held = /the signed learning note of (\S+) is not cited/
        .exec(a.text);
      if (held) {
        const doc = shifted as any;
        const rp = doc.document.body.reservePosts ??= {};
        rp.changesSinceLastVersion = [...(Array.isArray(
          rp.changesSinceLastVersion) ? rp.changesSinceLastVersion : []),
        `learning-note/${held[1]} more questions to the audience, as the `
          + "note found they did better"];
        const b = await r.dispatch(tool, doc);
        said.push({ tool, text: b.text.slice(0, 400) });
        return b;
      }
      return a;
    } }) };
}
