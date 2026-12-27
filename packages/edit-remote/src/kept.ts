// A film already paid for, kept in its work folder: the same content asked
// again there is answered from it, with no pod.
import fs from "node:fs";
import path from "node:path";
import type { Ran } from "./results";

const folder = (work: string) => path.join(work, "paid-film");
const note = (work: string) => path.join(folder(work), "ran.json");

/** Keeps what `ran` brought back, under the key of what was asked. */
export function keep(work: string, key: string, ran: Ran): void {
  fs.mkdirSync(folder(work), { recursive: true });
  const names = [ran.film, ...ran.stills].filter((f): f is string => !!f)
    .map((f) => path.basename(f));
  for (const n of names) {
    fs.copyFileSync(path.join(work, n), path.join(folder(work), n));
  }
  // written last, and whole: no note ever names a file half copied
  fs.writeFileSync(`${note(work)}.tmp`, JSON.stringify({ key, names, ran }));
  fs.renameSync(`${note(work)}.tmp`, note(work));
}

/** The kept answer to `key`, its files put back, or null. */
export function kept(work: string, key: string): Ran | null {
  let had: { key: string; names: string[]; ran: Ran };
  try {
    had = JSON.parse(fs.readFileSync(note(work), "utf8"));
  } catch {
    return null;
  }
  const at = (n: string) => path.join(folder(work), n);
  if (had.key !== key || !had.names.every((n) => fs.existsSync(at(n)))) {
    return null;
  }
  for (const n of had.names) fs.copyFileSync(at(n), path.join(work, n));
  return { ...had.ran, remote: { ...had.ran.remote, costUsd: 0 } };
}
