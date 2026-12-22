// A client's journal on disk, in parts: `<client>.jsonl`, then
// `<client>.0002.jsonl` and so on. A client id holds no dot, so no part
// is taken for a client. The parts in order are one journal. A file
// that is already over the limit is split on opening, on whole lines,
// its bytes unchanged.
import { readFile, stat, unlink } from "node:fs/promises";
import { join } from "node:path";
import { writeWhole } from "./disk";
import { cutTorn, readLines, type Body, type End } from "./journal";

/** The most bytes a part holds: under the repository's 5 MB rule. A
 * single line longer than this has a part of its own. */
export const PART_BYTES = 4_000_000;

const NAME = /^([^.]+)(?:\.(\d{4,}))?\.jsonl$/;

/** The file of a journal's part. */
export const partPath = (dir: string, key: string) => (part: number) =>
  join(dir, part === 1 ? `${key}.jsonl`
    : `${key}.${String(part).padStart(4, "0")}.jsonl`);

/** The journals among a folder's file names, each with its parts. */
export function journalFiles(names: string[]): Map<string, number[]> {
  const found = new Map<string, number[]>();
  for (const name of [...names].sort()) {
    const m = NAME.exec(name);
    if (!m) continue;
    const parts = found.get(m[1]!) ?? [];
    parts.push(m[2] === undefined ? 1 : Number(m[2]));
    found.set(m[1]!, parts.sort((a, b) => a - b));
  }
  return found;
}

/** A line of a journal and where it stands. */
export type Line = { body: Body; path: string; line: number };

export type Loaded =
  | { ok: true; lines: Line[]; torn: string | null; end: End }
  | { ok: false; message: string };

/** Lines cut into groups of at most `limit` bytes each. */
function groups(text: string, limit: number): string[] {
  const out: string[] = [];
  let held = "", size = 0;
  for (const line of text.split("\n").slice(0, -1)) {
    const bytes = Buffer.byteLength(line) + 1;
    if (held && size + bytes > limit) {
      out.push(held); held = ""; size = 0;
    }
    held += `${line}\n`; size += bytes;
  }
  if (held) out.push(held);
  return out;
}

/** True when the later parts only repeat what the first still holds:
 * a split that a crash stopped before the first part was replaced. */
async function halfSplit(first: string, later: string[]): Promise<boolean> {
  const whole = await readFile(first, "utf8");
  for (const path of later) {
    const text = await readFile(path, "utf8").catch(() => null);
    if (text === null || !whole.includes(text)) return false;
  }
  return true;
}

/** Splits a first part that is over the limit; returns the parts there
 * are after it. The later parts are written first and the first part
 * replaced last, so a crash at any point loses nothing. A file that
 * fails its checks is left as it is, to be refused by name. */
async function split(dir: string, key: string, parts: number[],
  limit: number): Promise<number[]> {
  const at = partPath(dir, key);
  const size = await stat(at(1)).then((s) => s.size, () => 0);
  if (size <= limit) return parts;
  if (parts.length > 1) {
    const later = parts.slice(1).map(at);
    if (!await halfSplit(at(1), later)) return parts;
    for (const path of later) await unlink(path);
  }
  const read = await readLines(at(1));
  if (!read.ok) return [1];
  await cutTorn(at(1), read);
  const made = groups(await readFile(at(1), "utf8"), limit);
  for (let i = made.length - 1; i >= 0; i -= 1) {
    await writeWhole(at(i + 1), made[i]!);
  }
  return made.map((_g, i) => i + 1);
}

/** Reads a journal's parts in order as one. Only the last part may end
 * in a torn line, which is cut off; a missing part is damage. */
export async function loadJournal(dir: string, key: string,
  found: number[], limit: number): Promise<Loaded> {
  const parts = await split(dir, key, found, limit);
  const at = partPath(dir, key);
  const lines: Line[] = [];
  let torn: string | null = null, size = 0;
  for (const [i, part] of parts.entries()) {
    if (part !== i + 1) {
      return { ok: false, message: `${at(i + 1)}: the part is missing` };
    }
    const path = at(part);
    const r = await readLines(path, lines.length + 1);
    if (!r.ok) return { ok: false, message: `${path} line `
      + `${r.problem.line}: ${r.problem.reason}` };
    if (r.torn && part !== parts.length) return { ok: false,
      message: `${path}: cut short, but a later part follows` };
    await cutTorn(path, r);
    if (r.torn) torn = path;
    size = r.whole;
    r.bodies.forEach((body, n) => lines.push({ body, path, line: n + 1 }));
  }
  return { ok: true, lines, torn,
    end: { part: parts.length, size, count: lines.length } };
}
