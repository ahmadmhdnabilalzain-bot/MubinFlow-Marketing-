"use server";
// What a client sends from a chat page. It returns at once, with no
// move of the page: the words are stored and the turn runs behind.
import {
  postFiles, postTalk, type Posted,
} from "../../../server/chat-desk-post";
import { runChat } from "../../../server/chat";
import { threadSay } from "../../../server/data/mine-thread";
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

/** The confirming word on the deliverable list. */
export async function confirmTalk(f: FormData): Promise<Posted> {
  const seat = await requireClientPerson();
  const service = text(f, "service").trim();
  return runChat({ kind: "confirm", client: seat.client,
    text: text(f, "text").trim(),
    ...(service && service !== "website" ? { service } : {}) });
}

/** A reply from the thread, to the chat that takes it now. */
export async function threadTalk(f: FormData):
  Promise<Posted & { message?: string }> {
  const seat = await requireClientPerson();
  const said = text(f, "chat");
  const chat = said === "adjust" || said === "facts"
    || said === "readback" ? said : "intake";
  const job = text(f, "job").trim();
  const r = await threadSay(seat, seat.client, { chat,
    ...(job ? { job } : {}) }, text(f, "text").trim(),
  text(f, "service").trim() || "website");
  return r.ok ? { ok: true }
    : { ok: false, code: r.code, message: r.message };
}
