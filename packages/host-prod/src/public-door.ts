// The one door every published output passes (LEDGER 5dq): a page, an
// ad, a post, a logo sheet, a file. It refuses aloud a phone or e-mail
// the client did not call public.
import fs from "node:fs";
import path from "node:path";
import {
  marketingContactRefusal, marketingPublicAnswers,
} from "@payroll/contract";
import type { ProdHost } from "./build";

// keys of a record that hold no words shown to anyone
const NOT_WORDS = /^(id|at|ref|sha\w*|\w*Id|\w*At|\w*Sha256)$/;

/** What the client called public. */
export async function publicOf(store: ProdHost["ports"]["store"],
  client: string): Promise<string[]> {
  const got = await store.list(client, "intake-chat",
    (c) => "floor" in (c as object));
  if (!got.ok) throw new Error(`public answers not read: ${got.message}`);
  return marketingPublicAnswers(got.records.map((r) => r.record));
}

/** Every string a record or a folder would put in front of people. */
export function wordsOf(x: unknown): string[] {
  if (typeof x === "string") return [x];
  if (!x || typeof x !== "object") return [];
  return Object.entries(x).filter(([k]) => !NOT_WORDS.test(k))
    .flatMap(([, v]) => wordsOf(v));
}

/** Every file that is text, whatever its name: one with a zero byte is a
 * picture, a font or an archive. */
export function folderWords(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((f) => f.isFile())
    .map((f) => fs.readFileSync(path.join(f.parentPath, f.name), "utf8"))
    .filter((t) => !t.includes("\0"));
}

/** Throws when the words may not go out. */
export function publicDoor(words: string[], allowed: string[]): void {
  const why = marketingContactRefusal(words, allowed);
  if (why) throw new Error(why);
}
