// gu-ads-replies: the replies door of the ads order (CAM-21). It reads
// the comments and messages on the client's ads and pages, answers the
// few things the written limits allow (`ads-reply-rules`), and holds
// the rest for the client. The reply model is a recorded stand-in
// (4sm): it words an answer the rules allow, and its words are checked
// again before they go. Meta's 24-hour message window is kept; a
// platform with no reply door promises none; nothing is ever sent for
// a held message.
import { noTry } from "../../../tools/lib/seat-silence.mjs";
import type {
  AdsInbound, AdsPlatform, AdsRepliesPort, AdsSent,
} from "./ads-ports";
import {
  holdNote, langOf, planReply, REPLY_DOORS, unsafeReply,
  type ApprovedFact, type HoldWhy, type Lang, type ReplyFacts,
} from "./ads-reply-rules";
import type { ServiceRecords } from "./records";
import { adsLine } from "./ads-lines";

/** One platform's door to its comments and messages. */
export interface ReplyDoor {
  read(client: string, order: string, since: string): Promise<AdsInbound[]>;
  /** False when the platform refused the reply. */
  write(client: string, order: string, to: AdsInbound, text: string):
  Promise<boolean>;
}

/** What the model is asked: word this, from this material only. */
export type ModelAsk = { plan: "thanks" | "neutral" | "fact";
  lang: Lang; message: string; material: string };
export type ModelAnswer = { text: string; unsure?: boolean };
export type ReplyModel = (ask: ModelAsk) => Promise<ModelAnswer>;

export type RepliesDeps = {
  doors: Partial<Record<AdsPlatform, ReplyDoor>>;
  facts(client: string, order: string): Promise<ReplyFacts>;
  model: ReplyModel;
  now(): string;
};

const THANKS_LINE: Record<Lang, string> = adsLine("ads-replies.thanks");

/** The recorded stand-in for the reply model (4sm): it says only the
 * material it was given, or a short thank-you, in the person's language.
 * A real model replaces it at the same door once judging is lifted. */
export const recordedReplyModel: ReplyModel = async (a) => ({
  text: a.plan === "fact" ? a.material : THANKS_LINE[a.lang] });

const factText = (f: ApprovedFact, lang: Lang) => f[lang];

async function wordIt(deps: RepliesDeps, from: AdsInbound,
  plan: "thanks" | "neutral" | "fact", material: string, lang: Lang,
  f: ReplyFacts): Promise<{ text: string; hold?: HoldWhy }> {
  const a = await deps.model({ plan, lang, message: from.text, material });
  if (a.unsure || unsafeReply(a.text, f)) return { text: holdNote("unsure",
    lang, f), hold: "unsure" };
  return { text: a.text };
}

/** The ads replies port over the platform doors. */
export function adsReplies(deps: RepliesDeps): AdsRepliesPort {
  return {
    inbox: async (client, order, platform, since) => {
      const door = deps.doors[platform];
      const has = REPLY_DOORS[platform];
      if (!door || (!has.comment && !has.message)) return [];
      const all = await door.read(client, order, since);
      return all.filter((m) => has[m.kind] && m.platform === platform);
    },
    send: async (client, order, to, text): Promise<AdsSent> => {
      const has = REPLY_DOORS[to.platform];
      const door = deps.doors[to.platform];
      if (!door || !has[to.kind]) return { ok: false, why: "no-reply-door" };
      if (to.kind === "message" && has.windowHours !== undefined) {
        const age = Date.parse(deps.now()) - Date.parse(to.at);
        if (!(age >= 0 && age <= has.windowHours * 3_600_000)) {
          return { ok: false, why: "window-closed" };
        }
      }
      const f = await deps.facts(client, order);
      if (unsafeReply(text, f)) return { ok: false, why: "refused" };
      return await door.write(client, order, to, text) ? { ok: true }
        : { ok: false, why: "refused" };
    },
    draft: async (client, order, from) => {
      const f = await deps.facts(client, order);
      const lang = langOf(from.text);
      const p = planReply(from.text, f);
      if (p.kind === "hold") return { text: holdNote(p.why, lang, f),
        hold: p.why };
      const material = p.kind === "fact" ? factText(p.fact, lang) : "";
      const w = await wordIt(deps, from, p.kind, material, lang, f);
      return w.hold ? { text: w.text, hold: w.hold } : { text: w.text };
    },
  };
}

/** What one pass did, for the client's digest. `stuck` lists messages
 * left "sending" over 15 minutes (a crash between the mark and the
 * answer): shown to the operator, never sent again. */
export type RepliesRun = { sent: number;
  held: { id: string; why: string }[]; skipped: number;
  stuck?: { id: string; since: string }[];
  /** The platforms whose inbox could not be read: their window stays
   * open. Absent when every inbox was read. */
  unread?: AdsPlatform[] };

/** A refused send is tried this many times in all, with a backoff. */
export const SEND_TRIES = 3;
const BACKOFF_MS = [1_000, 3_000];
/** A message "sending" longer than this after a crash is stuck. */
export const STUCK_MS = 15 * 60_000;

export type RunOpts = { now?: () => string;
  wait?: (ms: number) => Promise<void> };
type Seen = { from: AdsInbound; text: string; state: string; at?: string;
  why?: string };

/** Sends once, and again only when the platform itself refused: a
 * door that threw may have written, so it is never tried again. */
async function sendWithRetry(port: AdsRepliesPort, client: string,
  order: string, m: AdsInbound, text: string,
  wait: (ms: number) => Promise<void>): Promise<AdsSent> {
  let sent: AdsSent = { ok: false, why: "refused" };
  for (let n = 0; n < SEND_TRIES; n++) {
    if (n > 0) await wait(BACKOFF_MS[n - 1] ?? 3_000);
    try { sent = await port.send(client, order, m, text); } catch {
      return { ok: false, why: "refused" };
    }
    if (sent.ok || sent.why !== "refused") return sent;
  }
  return sent;
}

/** The step: reads each platform's inbox, answers what may be answered
 * once, and records what is held for the client. A message already
 * seen is never answered twice: it is marked `sending` (with the time)
 * before the write, so a failure after the write never brings a second
 * one; one left `sending` over 15 minutes is marked `stuck` and shown
 * to the operator. A door that throws holds that message; it never
 * stops the others. */
export async function runReplies(port: AdsRepliesPort,
  rec: ServiceRecords, client: string, order: string,
  platforms: AdsPlatform[], since: string, opts: RunOpts = {}):
  Promise<RepliesRun> {
  const now = opts.now ?? (() => new Date().toISOString());
  const wait = opts.wait ?? ((ms: number) =>
    new Promise<void>((r) => setTimeout(r, ms)));
  const run: RepliesRun = { sent: 0, held: [], skipped: 0 };
  for (const platform of platforms) {
    const inbox = await port.inbox(client, order, platform, since)
      .catch(() => { (run.unread ??= []).push(platform);
        return [] as AdsInbound[]; });
    for (const m of inbox) {
      const key = `${client}/${order}/${platform}/${m.id}`;
      const seen = await rec.get<Seen>("ads-reply", key);
      if (seen) { await settle(rec, key, seen, now(), run); continue; }
      // no answer is thrown on: the window stays and m is read again
      const d = await port.draft(client, order, m).catch((e: unknown) => {
        if (noTry(e)) throw e;
        return undefined;
      });
      if (!d) continue;
      let why: string | undefined = d.hold;
      if (!why) {
        await rec.put("ads-reply", key, { from: m, text: d.text,
          state: "sending", at: now() });
        const sent = await sendWithRetry(port, client, order, m, d.text,
          wait);
        why = sent.ok ? undefined : sent.why;
      }
      await rec.put("ads-reply", key, { from: m, text: d.text,
        state: why ? "held" : "sent", ...(why ? { why } : {}) });
      if (why) run.held.push({ id: m.id, why }); else run.sent++;
    }
  }
  return run;
}

/** A message seen before: left alone, or marked stuck once. */
async function settle(rec: ServiceRecords, key: string, seen: Seen,
  now: string, run: RepliesRun): Promise<void> {
  run.skipped++;
  if (seen.state !== "sending") return;
  const age = seen.at ? Date.parse(now) - Date.parse(seen.at)
    : Number.POSITIVE_INFINITY;
  if (!(age > STUCK_MS)) return;
  await rec.put("ads-reply", key, { ...seen, state: "stuck" });
  (run.stuck ??= []).push({ id: seen.from.id, since: seen.at ?? "" });
}
