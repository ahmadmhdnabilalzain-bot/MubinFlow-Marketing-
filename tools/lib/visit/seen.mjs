// Which picture sheets were truly looked at (LEDGER 5aj). A session that
// opens many pictures at once is sent only some of them: the others come
// back as "media removed", though the session's record says "opened". So
// a sheet counts only when it was opened with at most MOST others.
import fs from 'node:fs';
import path from 'node:path';

export const MOST = 8;
const PICTURE = /\.(?:jpe?g|png)$/i;

const parse = (line) => {
  try { return JSON.parse(line); } catch { return null; }
};
const parts = (row) => {
  const c = row?.message?.content;
  return Array.isArray(c) ? c : [];
};

/** Adds one record's openings to `into`: picture -> the smallest batch
 * it came back in. */
export function addOpened(text, into = new Map()) {
  const rows = text.split('\n').filter(Boolean).map(parse);
  const asked = new Map();
  const batch = new Map();
  for (const row of rows) {
    for (const p of parts(row)) {
      const file = p?.type === 'tool_use' && p.name === 'Read'
        && p.input?.file_path;
      if (!file || !PICTURE.test(file) || asked.has(p.id)) continue;
      const turn = row.message.id;
      asked.set(p.id, { file, turn });
      batch.set(turn, (batch.get(turn) ?? 0) + 1);
    }
  }
  for (const p of rows.flatMap(parts)) {
    const a = p?.type === 'tool_result' && asked.get(p.tool_use_id);
    if (!a || !Array.isArray(p.content)
      || !p.content.some((c) => c.type === 'image')) continue;
    const size = batch.get(a.turn);
    into.set(a.file, Math.min(size, into.get(a.file) ?? Infinity));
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
