// A film already paid for, kept in its work folder: the same content asked
// again there is answered from it, with no pod.
import fs from "node:fs";
import path from "node:path";
import type { Ran } from "./results";

// one folder a content: asking A, then B, then A again buys two
const folder = (work: string, key: string) =>
  path.join(work, "paid-film", key);
const note = (work: string, key: string) =>
  path.join(folder(work, key), "ran.json");

/** Keeps what `ran` brought back, under the key of what was asked. Called
 * while the paid record still stands, so a death here collects again. */
export function keep(work: string, key: string, ran: Ran): void {
  fs.mkdirSync(folder(work, key), { recursive: true });
  const names = [ran.film, ...ran.stills].filter((f): f is string => !!f)
    .map((f) => path.basename(f));
  for (const n of names) {
    fs.copyFileSync(path.join(work, n), path.join(folder(work, key), n));
  }
  // written last, and whole: no note ever names a file half copied
  const at = note(work, key);
  fs.writeFileSync(`${at}.tmp`, JSON.stringify({ names, ran }));
  fs.renameSync(`${at}.tmp`, at);
}

/** The kept answer to `key`, its files put back, or null. */
export function kept(work: string, key: string): Ran | null {
  let had: { names: string[]; ran: Ran };
  try {
    had = JSON.parse(fs.readFileSync(note(work, key), "utf8"));
  } catch {
    return null;
  }
  const at = (n: string) => path.join(folder(work, key), n);
  if (!had.names.every((n) => fs.existsSync(at(n)))) return null;
  const back = (n: string) => path.join(work, path.basename(n));
  for (const n of had.names) fs.copyFileSync(at(n), back(n));
  return { ...had.ran, remote: { ...had.ran.remote, costUsd: 0 } };
}
