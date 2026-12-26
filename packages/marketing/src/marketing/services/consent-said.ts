// What an answering agent declared beside its reply is filed against the
// picture's own print or the page's address, never a name it gives. A
// name that fits nothing on file stands for any of them.
import { createHash } from "node:crypto";
import type { MarketingDeclared } from "@payroll/contract";
import { marketingOrderPicturesRows } from "./consent-order";
import { marketingNet } from "./consent-words";
import { marketingChatAddress } from "./intake-chat-fields";
import type { MarketingPorts, MarketingStore } from "../ports";

export type MarketingSaidPorts = { store: MarketingStore;
  files?: MarketingPorts["files"] | undefined };

const hex = (b: Uint8Array | string) =>
  createHash("sha256").update(b).digest("hex");

/** Every print on file under a picture's name. */
async function printsOf(p: MarketingSaidPorts, client: string,
  name: string): Promise<string[]> {
  const marks = await p.store.list(client, "picture-marks");
  const filed = await p.store.list(client, "web-material");
  const chats = await p.store.list(client, "intake-chat");
  const out = [
    ...(marks.ok ? marks.records.flatMap((r) => r.record.uploads) : [])
      .filter((u) => u.name === name).map((u) => u.print),
    ...(filed.ok ? filed.records.map((r) => r.record) : [])
      .filter((m) => m.name === name).flatMap((m) => m.print ?? [])];
  for (const u of chats.ok && p.files
    ? chats.records.flatMap((r) => r.record.uploads) : []) {
    if (u.name !== name) continue;
    const file = await p.files!.read(client, u.ref);
    if (file.ok) out.push(hex(file.bytes));
  }
  return [...new Set(out.filter(Boolean))];
}

async function subjectsOf(p: MarketingSaidPorts, client: string,
  picture: string): Promise<string[]> {
  const page = marketingChatAddress(picture);
  const prints = await printsOf(p, client, picture);
  if (prints.length) return prints;
  return page && /[./]/.test(picture)
    && !/\.(png|jpe?g|webp)$/i.test(picture) ? [page] : ["*"];
}

/** Files what was declared of the client's message of `at`, and at once
 * the row of anything it holds. */
export async function marketingDeclaredFile(p: MarketingSaidPorts,
  client: string, chat: string, at: string,
  declared: MarketingDeclared | undefined): Promise<void> {
  for (const d of declared ?? []) {
    for (const subject of await subjectsOf(p, client, d.picture)) {
      const id = createHash("sha256").update([chat, at, subject, d.says]
        .join("\n")).digest("base64url");
      const w = await p.store.create(client, "consent-said",
        { client, id, chat, at, subject, says: d.says });
      if (!w.ok && w.code !== "exists") {
        throw new Error(`what was said could not be filed: ${w.message}`);
      }
    }
  }
  await marketingOrderPicturesRows(p.store, client);
}

/** Words the client typed where no agent declares what they say of a
 * picture: the net alone reads them, and can only hold. */
export async function marketingHeardWords(p: MarketingSaidPorts,
  client: string, chat: string, at: string, words: string,
  declared?: MarketingDeclared): Promise<void> {
  const net: MarketingDeclared = marketingNet(words)
    ? [{ picture: "*", says: "unclear" }] : [];
  await marketingDeclaredFile(p, client, chat, at,
    declared?.length ? declared : net);
}
