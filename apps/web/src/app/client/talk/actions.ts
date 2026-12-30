"use server";
// What a client sends from a chat page. It returns at once, with no
// move of the page: the words are stored and the turn runs behind.
import { heard } from "../../../server/heard";
import {
  postFiles, postTalk, type Posted,
} from "../../../server/chat-desk-post";
import { requireClientPerson } from "../../../server/seat";

const text = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function sendTalk(talk: string, id: string,
  words: string): Promise<Posted> {
  const seat = await requireClientPerson();
  await heard(seat.client, "talk", words);
  return postTalk(seat, talk, { id, text: words });
}

export async function uploadTalk(f: FormData): Promise<Posted> {
  const seat = await requireClientPerson();
  const files = await Promise.all(f.getAll("files")
    .filter((x): x is File => typeof x !== "string" && x.size > 0)
    .map(async (x) => ({ name: x.name,
      bytes: new Uint8Array(await x.arrayBuffer()) })));
  await heard(seat.client, "talk", text(f, "text"));
  return postFiles(seat, text(f, "talk"),
    { id: text(f, "id"), text: text(f, "text") }, files);
}
