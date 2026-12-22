// A journal: lines, each a JSON object with a running number `n` and a
// checksum `sum` over the rest. A line that reaches the disk is whole:
// it is written, then synced, before the call returns. A last line cut
// short by a crash has no newline and is cut off on opening; a whole
// line that fails its check is a damaged file and is refused with its
// place. A journal is kept in parts (parts.ts) so no file grows without
// end; `n` runs on from one part to the next.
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

/** Reads and checks every line of a journal file whose first line has
 * the number `first`. */
export async function readLines(path: string, first = 1): Promise<Read> {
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
    if (rest.n !== first + i) return bad("out of sequence");
    const { n: _n, ...body } = rest;
    bodies.push(body);
  }
  return { ok: true, bodies, whole: Buffer.byteLength(text.slice(0, end)),
    torn: end < text.length };
}

/** Where a journal is written next: the part, its bytes and the number
 * of lines the whole journal holds. */
export type End = { part: number; size: number; count: number };

/** A journal no line was written to yet. */
export const EMPTY: End = { part: 1, size: 0, count: 0 };

/** Opens a journal for appending after `end`. A line that would take
 * the part past `limit` bytes opens the next part. */
export async function openJournal(pathOf: (part: number) => string,
  end: End, limit: number): Promise<Journal> {
  let { part, size, count } = end;
  let fh: FileHandle = await open(pathOf(part), "a");
  if (size === 0) { await fh.sync(); await syncDir(pathOf(part)); }
  let queue: Promise<unknown> = Promise.resolve();
  const turn = async () => {
    await fh.close();
    part += 1; size = 0;
    fh = await open(pathOf(part), "a");
    await syncDir(pathOf(part));
  };
  const write = async (body: Body) => {
    const n = count + 1;
    const rest = { ...body, n };
    const buf = Buffer.from(`${canonTop({ ...rest, sum: sumTop(rest) })}\n`);
    if (size > 0 && size + buf.length > limit) await turn();
    let at = 0;
    while (at < buf.length) {
      at += (await fh.write(buf, at)).bytesWritten;
    }
    await fh.datasync();
    count = n;
    size += buf.length;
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

/** Cuts a torn last line off a file that was read. */
export async function cutTorn(path: string, read: Read & { ok: true }):
Promise<void> {
  if (!read.torn) return;
  await truncate(path, read.whole);
  const fh = await open(path, "r+");
  try { await fh.sync(); } finally { await fh.close(); }
}
