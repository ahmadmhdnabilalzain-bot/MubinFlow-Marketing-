// What the app's intake agent can reach with its browser (LEDGER 5dq):
// the pictures of its looks on every host, and on the production host
// the Google listing and the web search when their vendors are on.
// Loaded by Node as it is (see `loadServer`), never bundled.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chatPictures } from "@payroll/marketing-vision";
import type { ChatPeople } from "./chat-run";
import type { HostKit } from "./kit";

let folder: string | undefined;

export async function chatWeb(k: Pick<HostKit, "ports" | "prod">,
  client: string):
Promise<Pick<ChatPeople, "pictures" | "listing" | "search">> {
  folder ??= mkdtempSync(path.join(tmpdir(), "mf-chat-looks-"));
  const web = k.prod?.vendors.web;
  return { pictures: chatPictures(k.ports.files, folder),
    ...(web?.listing ? { listing: web.listing } : {}),
    ...(web?.searchFor ? { search: web.searchFor(client) } : {}) };
}
