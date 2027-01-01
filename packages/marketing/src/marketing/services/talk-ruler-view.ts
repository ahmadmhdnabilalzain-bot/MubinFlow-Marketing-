// What the ruling manager's task holds besides the talk: the signed
// brief, the client's own words and the work, each whole. A client who
// never wrote is said to have written nothing; a part that should be
// there and cannot be read is a fault, told.
import { marketingMine } from "./piece-work";
import { MARKETING_RUNAWAY_CHARS } from "@payroll/contract";
import {
  marketingSeenText, type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import { marketingIntakeTalk } from "./talk-before-payment";
import {
  marketingBriefOnFile, marketingMatterSeen, marketingRulerWords,
  marketingSignedBrief,
} from "./talk-seen";
import { marketingTalkAbout } from "./matter-order";

export const MARKETING_NO_BRIEF_YET = "No brief stands yet: the client's "
  + "chat is the source.";

/** The signed brief. Before one stands, an intake talk says so and shows
 * the list as filled so far. */
async function briefOf(store: MarketingStore, t: MarketingTalk,
  whole: boolean) {
  if (t.jobNumber === undefined) {
    const got = await marketingMatterSeen(store, t.client, undefined, "",
      whole, await marketingTalkAbout(store, t));
    return got.brief;
  }
  if (!marketingIntakeTalk(t)) {
    return marketingSignedBrief(store, t.client, t.jobNumber, t.id);
  }
  const signed = await marketingBriefOnFile(store, t.client, t.jobNumber);
  if (signed !== null) return signed;
  const jobs = await store.list(t.client, "job");
  if (!jobs.ok) throw new Error(`the list so far: ${jobs.message}`);
  const of = jobs.records.find((j) => j.record.number === t.jobNumber)
    ?.record.order ?? t.jobNumber;
  const chats = await store.list(t.client, "intake-chat", (c) =>
    c.client === t.client && c.order === of);
  if (!chats.ok) throw new Error(`the list so far: ${chats.message}`);
  return `${MARKETING_NO_BRIEF_YET} The list as filled so far: `
    + JSON.stringify(chats.records.map((r) => r.record.brief));
}

/** The one job of the documents the talk names, or of the asking task. */
async function jobOf(tx: MarketingStoreOps, t: MarketingTalk) {
  const refs = t.refs ?? (t.ref ? [t.ref] : []);
  const docs = refs.length ? await tx.list(t.client, "document", (d) =>
    refs.some((r) => d.envelope.artifact === r.artifact
      && d.envelope.version === r.version)) : undefined;
  if (docs && !docs.ok) throw new Error(`the work: ${docs.message}`);
  const task = await tx.get(t.client, "task", t.askedIn ?? t.askerTask);
  if (!task.ok && task.code !== "not-found") {
    throw new Error(`the work: ${task.message}`);
  }
  const jobs = new Set([...docs?.records.map((d) => d.record.jobNumber)
    ?? [], task.ok ? task.record.jobNumber : undefined].filter(Boolean));
  return jobs.size === 1 ? [...jobs][0] : undefined;
}

/** The documents the talk names, else the asking task's filed one, else
 * what that task was told to make. A talk no task asked (an alarm sent
 * up) has the matter itself as raised. */
async function workOf(tx: MarketingStoreOps, t: MarketingTalk) {
  const refs = t.refs ?? (t.ref ? [t.ref] : []);
  const asking = t.askedIn ?? t.askerTask;
  const got = refs.length ? null
    : await tx.get(t.client, "task", asking);
  if (got && !got.ok) {
    if (asking === t.id && got.code === "not-found") {
      return `The matter, as it was raised: ${t.question}`;
    }
    throw new Error(`the work is gone: task ${asking} (${got.message})`);
  }
  const task = got?.record;
  const found = await tx.list(t.client, "document", (d) =>
    (task
      ? d.envelope.artifact === task.artifact && d.key === task.key
        && d.envelope.version === task.version
      : refs.some((r) => d.envelope.artifact === r.artifact
        && d.envelope.version === r.version)));
  if (!found.ok) throw new Error(`the work: ${found.message}`);
  const rows = found.records.map((r) => r.record);
  const docs = t.jobNumber === undefined ? rows
    : await marketingMine(tx, t.client, task?.key, rows, t);
  if (docs.length === 0 && !task) {
    throw new Error("the work is gone: none of the documents the talk "
      + "names can be read");
  }
  return docs.length === 0
    ? `This ${task!.artifact} is not filed yet. What was asked for: `
      + task!.todo
    : docs.map((d) => `${d.envelope.artifact}@`
      + `${d.envelope.version}: ${JSON.stringify(d.body)}`).join("\n");
}

/** The case could not be put together: nothing is ruled, and the talk
 * waits to be asked again. */
export class MarketingUnshown extends Error {
  constructor(readonly why: unknown) {
    super((why as Error).message);
  }
}

/** `todo` with the ruler's view before it, whole. Throws past the guard:
 * what a ruler reads is never cut. */
export async function marketingRulerTodo(tx: MarketingStoreOps,
  t: MarketingTalk, todo: string): Promise<string> {
  const store = tx as unknown as MarketingStore;
  // an intake chat's talk keeps its order, before that has a job
  const of = t.jobNumber ?? await jobOf(tx, t) ?? t.order;
  // a matter raised on no job, document or task is the client's as a whole
  const whole = of === undefined && !(t.refs ?? t.ref)
    && (t.askedIn ?? t.askerTask) === t.id;
  const on = { ...t, jobNumber: of };
  const about = await marketingTalkAbout(store, t);
  const view = marketingSeenText({
    brief: await briefOf(store, on as MarketingTalk, whole),
    client: await marketingRulerWords(store, t.client, of, {}, [], whole,
      about),
    work: await workOf(tx, t),
  });
  const all = `${view}\n\n${todo}`;
  if (all.length > MARKETING_RUNAWAY_CHARS) {
    throw new Error(`talk ${t.id}: what the ruler must read is `
      + `${all.length} characters, past the guard; nothing is cut`);
  }
  return all;
}
