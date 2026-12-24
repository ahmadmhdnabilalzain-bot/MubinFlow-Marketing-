"use server";
// What a client sends from a chat page. It returns at once, with no
// move of the page: the words are stored and the turn runs behind.
import {
  postFiles, postTalk, type Posted,
} from "../../../server/chat-desk-post";
import { runChat } from "../../../server/chat";
import { deskRecords } from "../../../server/chat-desk-host";
import { threadSay } from "../../../server/data/mine-thread";
import { once } from "../../../server/send-once";
import { actOn } from "../../../server/social-view";
import { requireClientPerson } from "../../../server/seat";

const text = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function sendTalk(talk: string, id: string,
  words: string): Promise<Posted> {
  const seat = await requireClientPerson();
  return postTalk(seat, talk, { id, text: words });
}

export async function uploadTalk(f: FormData): Promise<Posted> {
  const seat = await requireClientPerson();
  const files = await Promise.all(f.getAll("files")
    .filter((x): x is File => typeof x !== "string" && x.size > 0)
    .map(async (x) => ({ name: x.name,
      bytes: new Uint8Array(await x.arrayBuffer()) })));
  return postFiles(seat, text(f, "talk"),
    { id: text(f, "id"), text: text(f, "text") }, files);
}

/** One act for one id, however often the same send arrives. */
async function taken<T extends Posted>(f: FormData, client: string,
  act: () => Promise<T>) {
  const id = text(f, "id");
  return id ? once(await deskRecords(), `${client}/${id}`,
    () => Date.now(), act) : act();
}

const svc = (f: FormData) => {
  const s = text(f, "service").trim();
  return s && s !== "website" ? { service: s } : {};
};

/** The confirming word on the deliverable list. */
export async function confirmTalk(f: FormData): Promise<Posted> {
  const seat = await requireClientPerson();
  return taken(f, seat.client, () => runChat({ kind: "confirm",
    client: seat.client, text: text(f, "text").trim(), ...svc(f) }));
}

/** The client's press on the list, or on handing over. */
export async function approveTalk(f: FormData): Promise<Posted> {
  const seat = await requireClientPerson();
  return runChat({ kind: "approve", client: seat.client, ...svc(f) });
}

export async function handOverTalk(f: FormData): Promise<Posted> {
  const seat = await requireClientPerson();
  return runChat({ kind: "hand-over", client: seat.client, ...svc(f) });
}

/** A post of a content order: approved, or a change asked for. */
export async function approvePieceTalk(f: FormData): Promise<Posted> {
  const seat = await requireClientPerson();
  return actOn(seat, seat.client, text(f, "order"), text(f, "piece"),
    { kind: "approve" });
}

export async function commentPieceTalk(f: FormData): Promise<Posted> {
  const seat = await requireClientPerson();
  return taken(f, seat.client, () => actOn(seat, seat.client,
    text(f, "order"), text(f, "piece"),
    { kind: "comment", text: text(f, "text").trim() }));
}

/** A reply from the thread, to the chat that takes it now. */
export async function threadTalk(f: FormData):
  Promise<Posted & { message?: string }> {
  const seat = await requireClientPerson();
  const said = text(f, "chat");
  const chat = said === "adjust" || said === "facts"
    || said === "readback" ? said : "intake";
  const job = text(f, "job").trim();
  return taken(f, seat.client, async () => {
    const r = await threadSay(seat, seat.client, { chat,
      ...(job ? { job } : {}) }, text(f, "text").trim(),
    text(f, "service").trim() || "website");
    return r.ok ? { ok: true }
      : { ok: false, code: r.code, message: r.message };
  });
}
