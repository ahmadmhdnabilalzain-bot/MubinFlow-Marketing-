// What a client may send to which talk, checked before a word is kept:
// the seat, the chat's own door, a card number (nothing kept) and a
// password (kept blanked). Then it is stored and the turn started.
import { randomUUID } from "node:crypto";
import {
  marketingCardRefusal, marketingScrubbed,
} from "@payroll/marketing/marketing";
import { chatReady, viewChat } from "./chat";
import { loadServer } from "./load";
import { talkName, type TalkName } from "./chat-desk-engine";
import { desk } from "./chat-desk-host";
import { seatFor } from "./data/common";
import type { Seat } from "./seat";

type Client = Seat & { client: string };
export type Posted = { ok: boolean; code?: string };
const OWN = ["client-owner", "client-member"] as const;
const no = (code: string): Posted => ({ ok: false, code });

/** Whether this person may read, and write to, this talk. */
export async function talkDoor(seat: Client, n: TalkName,
  write: boolean): Promise<Posted> {
  const roles = write && n.kind === "concept"
    ? (["client-owner"] as const) : OWN;
  const k = await seatFor(seat, seat.client, roles);
  if (!k.ok) return no(k.code);
  const s = k.value.ports.store;
  if (n.kind === "intake") {
    if (!write) return { ok: true };
    const held = await viewChat(seat.client, n.service);
    return !held || held.status === "open" ? { ok: true }
      : no("closed");
  }
  const job = await s.get(seat.client, "job", n.job);
  if (!job.ok) return no("not-found");
  if (n.kind !== "concept" || !write) return { ok: true };
  const paid = await s.get(seat.client, "signup-order", n.order);
  return job.record.order === n.order && paid.ok
    && paid.record.state === "paid" ? { ok: true } : no("unpaid");
}

/** A host with nobody to answer says so at once, before anything. */
async function connected(n: TalkName) {
  if (n.kind === "intake") return chatReady();
  if (n.kind !== "concept") return true;
  return (await loadServer<typeof import("./concept-say")>(
    "concept-say.ts")).conceptReady();
}

/** Starts the turn without waiting: the ticker takes up what stops. */
function kick(client: string, talk: string) {
  void desk().then((d) => d.run(client, talk)).catch((e) =>
    console.error(`chat turn ${client}/${talk}: ${String(e)}`));
}

async function keep(seat: Client, talk: string,
  msg: { id: string; text: string }): Promise<Posted> {
  const text = msg.text.trim();
  if (!text) return no("empty");
<<<<<<< HEAD
  if (tooLong(text, "chat")) return no("too-long");
||||||| merged common ancestors
  if (tooLong(text)) return no("too-long");
=======
>>>>>>> origin/claude/w-fourth-join
  const card = marketingCardRefusal(text);
  if (card && !card.ok) return no(card.code);
  const n = talkName(talk);
  const door = await talkDoor(seat, n, true);
  if (!door.ok) return door;
  if (n.kind === "intake" && !await viewChat(seat.client, n.service)) {
    return no("no-chat");
  }
  if (!await connected(n)) return no("unavailable");
  const safe = marketingScrubbed(text);
  await (await desk()).post(seat.client, talk, { id: msg.id,
    text: safe.words, secret: safe.seen, by: seat.signer.userId });
  return { ok: true };
}

export async function postTalk(seat: Client, talk: string,
  msg: { id: string; text: string }): Promise<Posted> {
  const kept = await keep(seat, talk, msg);
  if (kept.ok) kick(seat.client, talk);
  return kept;
}

/** For a caller that waits for the answer (the app's API): the words
 * are kept first and the turn runs on the desk, so a restart or a
 * failure is taken up like any other. Only a refusal for good is told. */
export async function sayNow(seat: Client, talk: string,
  text: string): Promise<Posted & { message?: string | undefined }> {
  const d = await desk();
  const refusals = async () => (await d.view(seat.client, talk)).extras
    .filter((e) => e.code === "refused");
  const before = (await refusals()).length;
  const kept = await keep(seat, talk, { id: randomUUID(), text });
  if (!kept.ok) return kept;
  await d.run(seat.client, talk);
  const no = (await refusals())[before];
  return no ? { ok: false, code: "refused", message: no.said }
    : { ok: true };
}

/** The first turn of an order's intake chat. */
export async function postStart(seat: Client, talk: string,
  order: string): Promise<Posted> {
  const door = await talkDoor(seat, talkName(talk), true);
  if (!door.ok) return door;
  if (!await connected(talkName(talk))) return no("unavailable");
  await (await desk()).post(seat.client, talk, { id: `start-${order}`,
    text: "", kind: "start", order, by: seat.signer.userId });
  kick(seat.client, talk);
  return { ok: true };
}

/** The files are kept at once; the chat reads them in its turn. */
export async function postFiles(seat: Client, talk: string,
  msg: { id: string; text: string },
  files: { name: string; bytes: Uint8Array }[]): Promise<Posted> {
  if (files.length === 0) return no("empty");
<<<<<<< HEAD
  if (tooLong(msg.text, "chat")) return no("too-long");
||||||| merged common ancestors
  if (tooLong(msg.text)) return no("too-long");
=======
>>>>>>> origin/claude/w-fourth-join
  const card = marketingCardRefusal(msg.text);
  if (card && !card.ok) return no(card.code);
  const door = await talkDoor(seat, talkName(talk), true);
  if (!door.ok) return door;
  const k = await seatFor(seat, seat.client, OWN);
  if (!k.ok) return no(k.code);
  const kept = [];
  for (const f of files) {
    const ext = /\.([a-z0-9]{1,8})$/i.exec(f.name)?.[1]?.toLowerCase();
    const r = await k.value.ports.files.put(seat.client, {
      purpose: "other", bytes: f.bytes,
      ...(ext ? { extension: ext } : {}) });
    if (!r.ok) return no("upload-refused");
    kept.push({ name: f.name, ref: r.ref });
  }
  const safe = marketingScrubbed(msg.text);
  await (await desk()).post(seat.client, talk, { id: msg.id,
    kind: "upload", text: safe.words, files: kept, secret: safe.seen,
    by: seat.signer.userId });
  kick(seat.client, talk);
  return { ok: true };
}
