// The send channel for client messages (LEDGER 4qt, 4qz): what the
// follow-up tick and the live check queue is handed to a channel, once,
// to the client's sign-in e-mail. The port has a test double and a
// development transport that writes each message to a folder; nothing
// here sends for real. A real transport is one more implementation of
// the port. Every hand-over is filed as the system's own.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { MarketingClientMessage } from "@payroll/contract";
import { marketingOk, type MarketingAnswer } from "../ports/common";
import type { MarketingJobEnv } from "./job";
import { marketingLogIn } from "./job";
import { marketingSupportHash } from "./support-words";
import {
  MARKETING_LIVE_CHAT, marketingAboutMessage, marketingTalkShut,
} from "./talk-door";

/** What a channel is handed: one message, in both languages. */
export type MarketingOutgoing = { id: string; client: string;
  to: string; subject: string; en: string; ar: string;
  /** Why the message exists (`delivery`, `ask-issue`, ...): lets a
   * channel tell the client in another way as well. */
  reason?: string };

/** A channel sends one message. It must treat the same `id` twice as
 * one message, so a run that stopped between sending and filing it
 * does not send it again. */
export interface MarketingSendChannel {
  send(m: MarketingOutgoing):
  Promise<{ ok: true;
    /** The channel itself delivered it; absent when it only queued it
     * for its own sender. */
    delivered?: true } | { ok: false; message: string }>;
}

/** The test double: keeps what it was handed, once for each id. */
export function marketingMemoryChannel(failWith?: () => string | null):
  MarketingSendChannel & { sent: MarketingOutgoing[] } {
  const sent: MarketingOutgoing[] = [];
  return { sent, async send(m) {
    const bad = failWith?.();
    if (bad) return { ok: false, message: bad };
    if (!sent.some((x) => x.id === m.id)) sent.push(m);
    return { ok: true, delivered: true };
  } };
}

const safe = (s: string) => encodeURIComponent(s).replace(/%/g, "_");

/** The development transport: one text file per message in a folder,
 * named by the message id, so a second send of it is the same file. */
export function marketingFolderChannel(folder: string):
  MarketingSendChannel {
  return { async send(m) {
    try {
      mkdirSync(folder, { recursive: true });
      writeFileSync(path.join(folder, `${safe(m.id)}.txt`), [
        `To: ${m.to}`, `Subject: ${m.subject}`, "", m.en, "", m.ar, ""]
        .join("\n"));
      return { ok: true };
    } catch (x) {
      return { ok: false, message: String((x as Error)?.message ?? x) };
    }
  } };
}

const SYSTEM = { kind: "system", id: "scheduler" } as const;
const SUBJECT = "A note from your marketing team";
/** The subject of the messages that are not a note to the client
 * (LEDGER 4rm, 4rt): the owner's copy of a support entry, a reply. */
const SUBJECTS: Record<string, string> = {
  "support-forward": "A support entry",
  "support-reply": "Your message to support",
  "support-received": "Your message to support" };
type A<T extends object> = Promise<MarketingAnswer<T, string>>;

/** Hands every queued outgoing message of a client to the channel,
 * once. A message is done when its `<id>/sent` record exists. It goes to
 * the address it names (`to`: a visitor's reply, the owner's copy of a
 * support entry), else to the client's own; with neither it stays
 * queued for the next run. */
export async function marketingSendQueued(env: MarketingJobEnv,
  client: string, channel: MarketingSendChannel,
  emailOf: (client: string) => Promise<string | null>):
  A<{ sent: string[]; held: string[] }> {
  const all = await env.store.list(client, "client-message");
  if (!all.ok) return all;
  const have = new Set(all.records.map((r) => r.record.id));
  const out = { sent: [] as string[], held: [] as string[] };
  const to = await emailOf(client);
  for (const { record: m } of all.records) {
    if (m.direction !== "out" || m.state !== "queued"
      || have.has(`${m.id}/sent`)) continue;
    // the line that says the owner will answer, after they have
    if (await answeredSince(env, m)) continue;
    const addr = m.to ?? to;
    if (addr === null || !await asPassed(env, m)
      || (!MARKETING_LIVE_CHAT.includes(m.reason) && await marketingTalkShut(
        env.store, client, marketingAboutMessage(m)))) {
      out.held.push(m.id);
      continue;
    }
    const r = await channel.send({ id: m.id, client, to: addr,
      subject: SUBJECTS[m.reason] ?? SUBJECT, en: m.text.en, ar: m.text.ar,
      reason: m.reason });
    if (!r.ok) { out.held.push(m.id); continue; }
    const filed = await fileSent(env, m);
    if (!filed.ok) return filed;
    out.sent.push(m.id);
  }
  return marketingOk(out);
}

async function answeredSince(env: MarketingJobEnv,
  m: MarketingClientMessage) {
  if (m.reason !== "support-reply") return false;
  const r = await env.store.list(m.client, "support-reply",
    (x) => x.message === m.id && x.passed?.decision !== undefined);
  const od = r.ok ? r.records[0]?.record.passed?.decision : undefined;
  return od !== undefined && (await env.store.get(m.client, "owner-answer",
    od.replace(/^od-/, "oa-"))).ok;
}

/** A support reply is sent only in the very words a record passed,
 * checked by their hash at the moment of sending. */
async function asPassed(env: MarketingJobEnv, m: MarketingClientMessage) {
  if (m.reason !== "support-reply") return true;
  const hash = marketingSupportHash(m.text);
  const r = await env.store.list(m.client, "support-reply",
    (x) => x.message === m.id && x.passed?.hash === hash);
  return r.ok && r.records.length > 0;
}

function fileSent(env: MarketingJobEnv, m: MarketingClientMessage):
  A<object> {
  return env.store.transaction(m.client, async (tx) => {
    const made = await tx.create(m.client, "client-message",
      { ...m, id: `${m.id}/sent`, state: "sent", at: env.now() });
    if (!made.ok) return made;
    if (!m.jobNumber) return marketingOk({});
    const ev = await marketingLogIn(tx, env.now, { client: m.client,
      job: m.jobNumber, by: SYSTEM, kind: "follow-up", ref: m.id,
      what: `Message handed to the client's e-mail (${m.reason})` });
    return ev.ok ? marketingOk({}) : ev;
  });
}
