// The one door every published output passes (LEDGER 5dq): a page, an
// ad, a post, a logo sheet, a file. It refuses aloud a phone or e-mail
// the client did not call public.
import fs from "node:fs";
import path from "node:path";
import {
  marketingAllowedOf, type MarketingAllowed, marketingContactRefusal,
} from "@payroll/contract";
import type { ProdHost } from "./build";

// keys of a record that hold no words shown to anyone
const NOT_WORDS = /^(id|at|ref|sha\w*|\w*Id|\w*At|\w*Sha256)$/;

/** What the client called public, and what they filed as private: the
 * answers on the other lines and the sign-up e-mail and mobile. */
export async function publicOf(store: ProdHost["ports"]["store"],
  client: string): Promise<MarketingAllowed> {
  const got = await store.list(client, "intake-chat",
    (c) => "floor" in (c as object));
  if (!got.ok) throw new Error(`public answers not read: ${got.message}`);
  const a = await store.get(client, "signup-account", client);
  return marketingAllowedOf(got.records.map((r) => r.record),
    a.ok ? a.record : undefined);
}

/** Every string a record or a folder would put in front of people. */
export function wordsOf(x: unknown): string[] {
  if (typeof x === "string") return [x];
  if (!x || typeof x !== "object") return [];
  return Object.entries(x).filter(([k]) => !NOT_WORDS.test(k))
    .flatMap(([, v]) => wordsOf(v));
}

/** A file's words: UTF-8, or UTF-16 where it says so. */
function textOf(raw: Buffer): string {
  if (raw[0] === 0xff && raw[1] === 0xfe) return raw.toString("utf16le");
  if (raw[0] === 0xfe && raw[1] === 0xff) {
    return Buffer.from(raw).swap16().toString("utf16le");
  }
  return raw.toString("utf8");
}

/** Every file's name, and the words of every file that is text whatever
 * its name: one with a zero byte is a picture, a font or an archive. */
export function folderWords(dir: string): string[] {
  const files = fs.readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((f) => f.isFile());
  return [...files.map((f) => f.name), ...files
    .map((f) => textOf(fs.readFileSync(path.join(f.parentPath, f.name))))
    .filter((t) => !t.includes("\0"))];
}

/** Throws when this may not go out. */
export function publicDoor(words: string[], allowed: MarketingAllowed): void {
  const why = marketingContactRefusal(words, allowed);
  if (why) throw new Error(why);
}
