// Which picture sheets were truly looked at (LEDGER 5aj). A session that
// opens many pictures at once is sent only some of them: the others come
// back as "media removed", though the session's record says "opened". So
// a sheet counts only when it was opened with at most MOST others.
import fs from 'node:fs';
import path from 'node:path';
import { StringDecoder } from 'node:string_decoder';

export const MOST = 8;
const PICTURE = /\.(?:jpe?g|png)$/i;

const parse = (line) => {
  try { return JSON.parse(line); } catch { return null; }
};
const parts = (row) => {
  const c = row?.message?.content;
  return Array.isArray(c) ? c : [];
};

/** A file's lines, read piece by piece: a long session's record is
 * larger than one string may be. */
export function* linesOf(file, piece = 1 << 24) {
  const fd = fs.openSync(file, 'r');
  const text = new StringDecoder('utf8');
  const buf = Buffer.alloc(piece);
  let rest = '';
  try {
    for (let n; (n = fs.readSync(fd, buf, 0, piece, null)) > 0;) {
      const rows = (rest + text.write(buf.subarray(0, n))).split('\n');
      rest = rows.pop();
      yield* rows;
    }
    if (rest) yield rest;
  } finally { fs.closeSync(fd); }
}

/** Adds one record's openings to `into`: picture -> the smallest batch
 * it came back in. The record is its text or its lines. */
export function addOpened(record, into = new Map()) {
  const asked = new Map();
  const batch = new Map();
  const shown = new Set();
  const lines = typeof record === 'string' ? record.split('\n') : record;
  for (const line of lines) {
    const row = parse(line);
    for (const p of parts(row)) {
      if (p?.type === 'tool_result' && Array.isArray(p.content)
        && p.content.some((c) => c.type === 'image')) {
        shown.add(p.tool_use_id);
      }
      const file = p?.type === 'tool_use' && p.name === 'Read'
        && p.input?.file_path;
      if (!file || !PICTURE.test(file) || asked.has(p.id)) continue;
      const turn = row.message.id;
      asked.set(p.id, { file, turn });
      batch.set(turn, (batch.get(turn) ?? 0) + 1);
    }
  }
  for (const [id, { file, turn }] of asked) {
    if (!shown.has(id)) continue;
    into.set(file, Math.min(batch.get(turn), into.get(file) ?? Infinity));
  }
  return into;
}

/** Of these sheets: how many were seen, and which have to be opened. */
export function seen(sheets, opened) {
  const again = sheets.filter((s) => !(opened.get(s) <= MOST));
  return { made: sheets.length, seen: sheets.length - again.length, again };
}

/** Every session record under a folder. */
export function records(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.jsonl'))
    .map((e) => path.join(e.parentPath, e.name));
}

export const pictures = (dir) => fs.readdirSync(dir).sort()
  .filter((n) => PICTURE.test(n)).map((n) => path.join(dir, n));
