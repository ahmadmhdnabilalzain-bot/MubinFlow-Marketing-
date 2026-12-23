// What fires the notifications (LEDGER 4qu, 4rg, 4rm): the flow and
// the scheduler, never a screen. Two hooks:
//  - `pushChannel` wraps the scheduler's send channel: each queued
//    message the scheduler hands on (delivery, a reminder, the
//    7-day question, site live, ...) also tells the client's devices.
//  - `watchClient` reads a client's records each run and tells of what
//    is new in the flow: concepts ready, a question waiting.
// Each is told once: a run that repeats tells nothing twice.
import type { MarketingSendChannel } from "@payroll/marketing/marketing";
import type { MarketingStoreOps } from "@payroll/marketing/marketing";
import { marketingQuestionsView } from "@payroll/engine/marketing";
import { kindOfReason, type NotifyKind } from "./words";
import { notify, releaseHeld, type NotifyDeps } from "./port";

/** The answers inside an intake's notes: the same `Answer <field>: `
 * lines the client app writes (apps/web data/mine-notes; a test keeps
 * the two the same). */
export function answersIn(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const a = /^Answer ([a-zA-Z0-9_.-]{1,120}): (.*)$/.exec(line);
    if (a) out[a[1]!] = a[2] ?? "";
  }
  return out;
}

/** Tells a client of one thing, once for the key. */
export type Tell = (client: string, kind: NotifyKind, key: string,
  ref?: string) => Promise<boolean>;

export const tellerOf = (d: NotifyDeps): Tell =>
  async (client, kind, key, ref) => {
    const about = `${client}|${kind}|${key}`;
    if (await d.store.seen(about)) return false;
    // written first, marked after: a failed write is tried again
    const out = await notify(d, { client, kind, key: about,
      ...(ref ? { ref } : {}) });
    return out.busy ? false : d.store.once(about);
  };

/** The scheduler's channel, with the devices told as well. A push
 * that fails never fails the message: the e-mail is the record. */
export function pushChannel(inner: MarketingSendChannel, tell: Tell):
MarketingSendChannel {
  return { async send(m) {
    const r = await inner.send(m);
    // the owner's copy of a support entry is no news for the client
    if (r.ok && m.reason !== "support-forward") {
      try {
        await tell(m.client, kindOfReason(m.reason ?? ""), `msg:${m.id}`,
          m.id);
      } catch { /* the bell and the push are a courtesy */ }
    }
    return r;
  } };
}

type Doc = { jobNumber?: string; envelope: { artifact: string;
  version: number; status: string }; body: Record<string, unknown> };

async function conceptsReady(s: MarketingStoreOps, tell: Tell,
  client: string) {
  const l = await s.list(client, "document", (d) =>
    d.envelope.artifact === "concept-preview");
  if (!l.ok) return;
  for (const { record } of l.records) {
    const d = record as Doc;
    const rows = d.body["previews"];
    const passed = Array.isArray(rows) && rows.some((r) =>
      (r as { outcome?: string }).outcome === "passed");
    if (!d.jobNumber || !passed) continue;
    await tell(client, "concepts-ready",
      `concepts:${d.jobNumber}:v${d.envelope.version}`, d.jobNumber);
  }
}

const SIGNED = ["signed-off", "released"];

async function questionWaiting(s: MarketingStoreOps, tell: Tell,
  client: string) {
  const [docs, intake] = await Promise.all([s.list(client, "document",
    (d) => d.envelope.artifact === "client-brief"
      && SIGNED.includes(d.envelope.status)),
  s.get(client, "intake", client)]);
  const top = docs.ok ? docs.records.map((r) => r.record).sort((a, b) =>
    b.envelope.version - a.envelope.version)[0] : undefined;
  if (!top) return;
  const have = answersIn(intake.ok ? intake.record.notesData : "");
  const open = marketingQuestionsView(top.body).flatMap((g) =>
    g.questions).filter((q) => (have[q.field] ?? "") === "");
  if (open.length > 0) await tell(client, "question-waiting",
    `question:v${top.envelope.version}`);
}

/** How far back a sent message is still told of. */
const RECENT_MS = 48 * 3_600_000;

/** Messages lately sent whose telling did not get through (a bell write
 * that failed): told again, once, by the same key as at sending. */
async function messagesSent(s: MarketingStoreOps, tell: Tell,
  client: string, now: number) {
  const l = await s.list(client, "client-message", (m) => m.state === "sent"
    && m.reason !== "support-forward"
    && now - Date.parse(m.at) <= RECENT_MS);
  if (!l.ok) return;
  for (const { record: m } of l.records) {
    const id = m.id.replace(/\/sent$/, "");
    await tell(client, kindOfReason(m.reason), `msg:${id}`, id);
  }
}

/** Tells of what is new in the flow for one client. */
export async function watchClient(s: MarketingStoreOps, tell: Tell,
  client: string, now = Date.now()): Promise<void> {
  await messagesSent(s, tell, client, now);
  await conceptsReady(s, tell, client);
  await questionWaiting(s, tell, client);
}

/** One run for every client: what is new, then what was held. */
export async function runNotifyWatch(d: NotifyDeps & {
  ops: MarketingStoreOps; clients: () => Promise<string[]> }):
Promise<{ told: number; released: number }> {
  const tell = tellerOf(d);
  let told = 0;
  const counted: Tell = async (...a) => {
    const r = await tell(...a); if (r) told++; return r;
  };
  const failed: string[] = [];
  const now = (d.now ?? (() => new Date()))().getTime();
  for (const c of await d.clients()) {
    await watchClient(d.ops, counted, c, now).catch((e) => {
      failed.push(`${c}: ${String((e as Error)?.message ?? e)}`);
    });
  }
  const released = await releaseHeld(d);
  // the others are done; the run still counts as failed
  if (failed.length > 0) throw new Error(failed.join(" | "));
  return { told, released };
}
