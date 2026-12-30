// What the model answered a run is kept on the jobs volume the moment it
// arrives, before anything goes to the database: a run that dies or
// loses the database is run again and reads it, and nothing is asked a
// second time. It is filed by the run and by the words asked, written
// whole, and cleared once the run's end is written.
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/** A file that is there and cannot be read: the run waits; it is never
 * taken for "not asked yet". */
export const UNREADABLE = Symbol("a kept answer that cannot be read");

export type AnswerKeep = {
  get(run: string, words: string):
  Promise<string | undefined | typeof UNREADABLE>;
  put(run: string, words: string, answer: string): Promise<void>;
  drop(run: string): Promise<void>;
};

const print = (text: string) => createHash("sha256").update(text)
  .digest("hex");

export function folderKeep(root: string): AnswerKeep {
  const dir = (run: string) => path.join(root, "answers-kept", print(run));
  const file = (run: string, words: string) =>
    path.join(dir(run), `${print(words)}.json`);
  return {
    get: async (run, words) => {
      let raw: string;
      try { raw = await readFile(file(run, words), "utf8"); } catch (e) {
        return (e as NodeJS.ErrnoException).code === "ENOENT" ? undefined
          : UNREADABLE;
      }
      try {
        const kept = JSON.parse(raw) as { sha: string; answer: string };
        return print(kept.answer) === kept.sha ? kept.answer : UNREADABLE;
      } catch { return UNREADABLE; }
    },
    put: async (run, words, answer) => {
      await mkdir(dir(run), { recursive: true });
      const part = `${file(run, words)}.${process.pid}.part`;
      await writeFile(part, JSON.stringify({ sha: print(answer), answer }),
        { mode: 0o600, flush: true });
      await rename(part, file(run, words));
    },
    drop: (run) => rm(dir(run), { recursive: true, force: true }),
  };
}
