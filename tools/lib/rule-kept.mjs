// The rule reader's readings, filed as they arrive: a round that stopped
// is run again without buying them twice. Only a parsed reading is kept,
// under the exact rules and words it was made on. `seen` counts the asks of
// one round, so a second reading of the same words is still its own.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { keepJson, readKept } from './talks.mjs';

export async function keptRead(folder, asked, seen, read) {
  if (!folder) return read();
  const words = JSON.stringify(asked);
  seen.set(words, (seen.get(words) ?? 0) + 1);
  const key = createHash('sha256').update(`${seen.get(words)}\n${words}`)
    .digest('hex').slice(0, 24);
  const file = path.join(folder, `${key}.json`);
  const had = readKept(file, null);
  if (had) return had;
  const rows = await read();
  keepJson(file, rows);
  return rows;
}
