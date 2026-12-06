// A journal: one file of lines, each a JSON object with a running
// number `n` and a checksum `sum` over the rest. A line that reaches
// the disk is whole: it is written, then synced, before the call
// returns. A last line cut short by a crash has no newline and is cut
// off on opening; a whole line that fails its check is a damaged file
// and is refused with its place.
import { open, readFile, truncate, type FileHandle } from "node:fs/promises";
import { canonTop, sumTop } from "./canon";
import { syncDir } from "./disk";

/** What a journal holds, line by line, without `n` and `sum`. */
export type Body = Record<string, unknown>;

/** A place in a file that cannot be trusted. */
export type Problem = { path: string; line: number; reason: string };

/** An open journal. */
export interface Journal {
  /** Lines held, which is also the last `n`. */
  readonly count: number;
  /** Adds one line and syncs it; throws if it cannot. */
  append(body: Body): Promise<void>;
  /** Lets go of the file. */
  close(): Promise<void>;
}

/** What reading a file found. */
export type Read =
  | { ok: true; bodies: Body[]; whole: number; torn: boolean }
  | { ok: false; problem: Problem };

/** Reads and checks every line of a journal file. */
export async function readLines(path: string): Promise<Read> {
  let text: string;
  try { text = await readFile(path, "utf8"); } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") {
      return { ok: true, bodies: [], whole: 0, torn: false };
    }
    throw e;
  }
  const end = text.lastIndexOf("\n") + 1;
  const bodies: Body[] = [];
  const lines = text.slice(0, end).split("\n").slice(0, -1);
  for (const [i, raw] of lines.entries()) {
    const bad = (reason: string): Read =>
      ({ ok: false, problem: { path, line: i + 1, reason } });
    let o: Body;
    try { o = JSON.parse(raw) as Body; } catch { return bad("not JSON"); }
    if (typeof o !== "object" || o === null) return bad("not an object");
    const { sum: have, ...rest } = o;
    if (have !== sumTop(rest)) return bad("fails its checksum");
    if (rest.n !== i + 1) return bad("out of sequence");
    const { n: _n, ...body } = rest;
    bodies.push(body);
  }
  return { ok: true, bodies, whole: Buffer.byteLength(text.slice(0, end)),
    torn: end < text.length };
}

/** Opens a journal for appending after the lines already in `read`;
 * a torn last line is cut off first. */
export async function openJournal(path: string, read: Read & { ok: true }):
Promise<Journal> {
  if (read.torn) await truncate(path, read.whole);
  const fresh = read.bodies.length === 0 && read.whole === 0;
  const fh: FileHandle = await open(path, "a");
  if (fresh || read.torn) { await fh.sync(); await syncDir(path); }
  let count = read.bodies.length;
  let queue: Promise<unknown> = Promise.resolve();
  const write = async (body: Body) => {
    const n = count + 1;
    const rest = { ...body, n };
    const buf = Buffer.from(`${canonTop({ ...rest, sum: sumTop(rest) })}\n`);
    let at = 0;
    while (at < buf.length) {
      at += (await fh.write(buf, at)).bytesWritten;
    }
    await fh.datasync();
    count = n;
  };
  return {
    get count() { return count; },
    append: (body) => {
      const run = queue.then(() => write(body));
      queue = run.catch(() => undefined);
      return run;
    },
    close: async () => { await queue; await fh.close(); },
  };
}
