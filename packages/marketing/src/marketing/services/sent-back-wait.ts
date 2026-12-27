// A maker of something the client sent back, whose run ends with nothing
// handed in: a run is paid work, so there are three, then it is held
// until the account manager says. One row all that time.
import type {
  MarketingAgentRun, MarketingClientChange, MarketingTask,
} from "@payroll/contract";
import {
  marketingClientQuote, marketingClientRow, MARKETING_ROW_ROOM,
} from "./consent-row";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import { marketingWordsRead } from "./words-unread";

/** Minutes after the first and the second run that ended with nothing;
 * with the run that began it, three. */
const WAIT_MINUTES = [60, 360];
const RUNS = WAIT_MINUTES.length + 1;

/** Whether this change sent the task's own document back. */
function sends(c: MarketingClientChange, task: MarketingTask) {
  const of = c.about;
  if (of.type === "piece") {
    return !!of.returned?.some((r) => r.artifact === task.artifact
      && r.version === task.version && r.key === task.key);
  }
  return of.artifact === task.artifact && of.version === task.version
    && of.key === task.key
    && (of.period === undefined || of.period === task.period);
}

async function sentBack(tx: MarketingStoreOps, client: string,
  task: MarketingTask) {
  if (task.step !== "submit") return undefined;
  const l = await tx.list(client, "client-change", (c) => sends(c, task));
  // unread is never "nothing was sent back": the task waits
  if (!l.ok) return "unread" as const;
  return l.records.map((r) => r.record)
    .sort((a, b) => a.at.localeCompare(b.at)).at(-1);
}

const said = (what: string, runs: number) => runs < RUNS
  ? `The ${what} is not signed: its maker ended a run with nothing handed `
    + "in; it runs again by itself."
  : `The ${what} is not signed: ${runs} runs ended with nothing handed in. `
    + "It is held: goOn has the maker work on it again, settled gives it "
    + "back to the client as it was.";

async function told(tx: MarketingStoreOps, c: MarketingClientChange,
  task: MarketingTask, runs: number, at: string) {
  const what = task.artifact.replace("-deliverable", "");
  const head = said(what, runs);
  const whole = `${head} ${marketingClientQuote(c.wordsData)}`;
  const ok = await marketingClientRow(tx as MarketingStore, c.client,
    `maker ${c.id} ${task.artifact}`,
    whole.length <= MARKETING_ROW_ROOM ? whole : head, at,
    { words: c.wordsData, at });
  if (!ok) throw new Error("the account manager could not be told");
}

/** `due`: run it now; `waits`: not now. Undefined where the task is no
 * ended run on something the client sent back. */
export async function marketingSentBackWait(tx: MarketingStoreOps,
  client: string, task: MarketingTask,
  runs: readonly MarketingAgentRun[], now: string):
  Promise<"due" | "waits" | undefined> {
  const ended = task.state === "done" || task.state === "failed"
    || (task.state === "blocked" && task.blockedReason !== "consult");
  if (!ended || !runs.length) return undefined;
  const change = await sentBack(tx, client, task);
  // a failed filing is tried again with the task, which waits either way
  await marketingWordsRead(tx, client, task.id, change !== "unread", now);
  if (change === "unread") return "waits";
  if (!change) return undefined;
  await told(tx, change, task, runs.length, now);
  const wait = WAIT_MINUTES[runs.length - 1];
  if (wait !== undefined) {
    const last = Math.max(...runs.map((r) => Date.parse(r.endedAt
      ?? r.startedAt)));
    return Date.parse(now) >= last + wait * 60_000 ? "due" : "waits";
  }
  const row = await tx.get(client, "alarm",
    `talk-held/maker ${change.id} ${task.artifact}`);
  const more = row.ok ? row.record.goOns ?? 0 : 0;
  return runs.length < RUNS + more ? "due" : "waits";
}
