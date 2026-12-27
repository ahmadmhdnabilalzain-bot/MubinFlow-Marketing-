// The row of a drafted reply: what the seat is shown, how it may answer,
// and how often the clock asks. An answer declares what to do in a field
// of its own; one that does not is no answer and records nothing.
import type {
  MarketingAlarm, MarketingAlarmReply,
} from "@payroll/contract";
import { marketingTalkWakeSlot } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingSupportRead } from "./support-words";

/** A row only a declared answer moves. */
export const marketingReplyRow = (a: MarketingAlarm) =>
  a.draft !== undefined || a.waits === true;

const CHOICES = (print: string) => [
  `"reply":{"do":"send-draft","print":"${print}"} sends this draft;`,
  `"reply":{"do":"do-not-send"} sends nothing;`,
  `"reply":{"do":"own-reply"} sends your words: the English, then a line `
    + "`Arabic:` and the Arabic;",
  `"reply":{"do":"change"} has the writer redo it as your words say.`,
].join(" ");

/** A support row that shows no draft: its seat gave none. */
export const marketingSilentRow = (a: MarketingAlarm) => !a.draft
  && !a.waits && a.figures.startsWith("support entry ");

/** Why this answer cannot be taken on `a`, or null. */
export function marketingReplyRefusal(a: MarketingAlarm,
  given: { words: string; reply?: MarketingAlarmReply | undefined }):
  string | null {
  if (given.reply?.do === "send-draft" && marketingSilentRow(a)) {
    return "no draft waits on this row; say own-reply, change or "
      + "do-not-send";
  }
  if (given.reply?.do === "no-answer-needed" && !a.waits
    && !marketingSilentRow(a)) {
    return "a draft waits on this row: say do-not-send first";
  }
  if (!marketingReplyRow(a)) return null;
  const how = `give one of: ${CHOICES(a.draft?.print ?? "the draft's")}`;
  const r = given.reply;
  if (!r) return `nothing is recorded without "reply"; ${how}`;
  if (r.do === "send-draft" && r.print !== a.draft?.print) {
    return `that print is not the draft on this row; ${how}`;
  }
  if (r.do === "own-reply" && !marketingSupportRead(given.words)) {
    return `an own reply is in both languages; ${how}`;
  }
  return null;
}

/** The words of the step's task. */
export function marketingReplyTodo(a: MarketingAlarm): string {
  const d = a.draft;
  const shown = d ? `The draft, English: "${d.en}" Arabic: "${d.ar}" `
    + `Its print: ${d.print}.` : "No draft waits.";
  return `A reply to a client waits for your answer (${a.figures}). `
    + `${shown} Call alarm_answer with kind "talk-held", subject `
    + `"${a.subject}" and an answer: {"kind":"action","words":"<your `
    + `words>", one reply}. ${CHOICES(d?.print ?? "")} An answer without `
    + `"reply" is not taken.`;
}

/** The task's words for a late line's row. */
export const marketingLateTodo = (a: MarketingAlarm) =>
  `A line is still owed to a client (${a.figures}; row "${a.subject}"). `
  + "Call alarm_answer with kind \"talk-held\" and that subject. Your "
  + "words are noted and the row stays until the line reaches the "
  + "client. To end it with nothing sent, add \"reply\":"
  + "{\"do\":\"do-not-send\"} and give your reason in the words.";

/** The step key of the `n`th asking; `base` leaves room for it. */
export const marketingAskKey = (base: string, n: number) =>
  `${base}-ask${n}`;

/** Whether `key` is a step of the alarm whose step key is `base`. */
export const marketingKeyOf = (base: string, key: string | undefined) =>
  key?.replace(/-ask\d+$/, "") === base;

/** Which asking of the row is due at `now`, or none: 0, 10 and 60
 * minutes, six hours, then every six, without end. */
export async function marketingAskDue(ops: MarketingStoreOps,
  client: string, base: string, now: string): Promise<number | null> {
  const tasks = await ops.list(client, "task",
    (t) => marketingKeyOf(base, t.key));
  if (!tasks.ok) return null;
  const ids = new Set(tasks.records.map((x) => x.record.id));
  const runs = await ops.list(client, "agent-run", (r) => ids.has(r.task));
  if (!runs.ok) return null;
  const asked = new Set(runs.records.map((x) => x.record.task)).size;
  if (asked === 0) return 1;
  const at = runs.records.map((x) => x.record.startedAt).sort();
  const slot = marketingTalkWakeSlot(at[0]!,
    asked > 1 ? at.at(-1) : undefined);
  return now >= slot ? asked + 1 : null;
}
