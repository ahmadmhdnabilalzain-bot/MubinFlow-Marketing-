// Every picture and page of the client's that a message could be about:
// the print or address it is kept by, and the names it goes by.
import { createHash } from "node:crypto";
import { marketingChatAddress } from "./intake-chat-fields";
import type { MarketingPorts, MarketingStore } from "../ports";

export type MarketingPictureRef =
  { subject: string; name: string; also: string[] };

const PICTURE = /\.(png|jpe?g|webp)$/i;

export async function marketingPicturesOf(p: { store: MarketingStore;
  files?: MarketingPorts["files"] | undefined }, client: string):
  Promise<MarketingPictureRef[]> {
  const out = new Map<string, Set<string>>();
  const add = (subject: string | undefined, name?: string) => {
    if (!subject) return;
    const names = out.get(subject) ?? new Set<string>();
    if (name) names.add(name);
    out.set(subject, names);
  };
  const marks = await p.store.list(client, "picture-marks");
  const filed = await p.store.list(client, "web-material");
  const asked = await p.store.list(client, "client-consent");
  const chats = await p.store.list(client, "intake-chat");
  if (!marks.ok || !filed.ok || !asked.ok || !chats.ok) {
    throw new Error("the client's pictures cannot be read");
  }
  for (const r of marks.records) {
    for (const u of r.record.uploads) add(u.print || undefined, u.name);
  }
  for (const r of filed.records) add(r.record.print, r.record.name);
  for (const u of chats.records.flatMap((r) => r.record.uploads)) {
    if (!PICTURE.test(u.name) || !p.files) continue;
    const file = await p.files.read(client, u.ref);
    if (file.ok) {
      add(createHash("sha256").update(file.bytes).digest("hex"), u.name);
    }
  }
  for (const r of asked.records) {
    if (r.record.kind !== "list") add(r.record.subject);
  }
  return [...out].map(([subject, names]) => {
    const list = [...names];
    const page = subject.startsWith("http") ? subject : undefined;
    return { subject, name: list[0] ?? page ?? subject.slice(0, 12),
      also: [...list, subject, ...(page ? [page.replace(/^https?:\/\/|\/$/g,
        ""), marketingChatAddress(page) ?? page] : [])] };
  });
}

/** The names an answering agent is asked to speak of. */
export const marketingPictureNames = async (p: Parameters<
  typeof marketingPicturesOf>[0], client: string): Promise<string[]> =>
  (await marketingPicturesOf(p, client)).map((x) => x.name);
