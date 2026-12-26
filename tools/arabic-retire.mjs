// Take the rows of lines that no longer exist out of every filed client
// record, through the gate's own code. A line exists while its group
// shows it or holds it in English. Usage: node tools/arabic-retire.mjs
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { register } from 'tsx/esm/api';

register();
const DIR = new URL('../org/client-arabic/', import.meta.url);
const read = (f) => JSON.parse(fs.readFileSync(new URL(f, DIR), 'utf8'));

/** The ids of a group's living lines. */
export function liveIds(group) {
  const own = `groups/${group}.json`;
  const shown = read('ar.json')[group]
    ?? (fs.existsSync(new URL(own, DIR)) ? read(own).ar : {});
  const held = read('held.json').lines[group] ?? {};
  return new Set([...Object.keys(shown), ...Object.keys(held)]
    .map((k) => `client.${group}.${k}`));
}

/** Every record file with its group. */
export const records = () => fs.readdirSync(new URL('records/', DIR))
  .filter((n) => n.endsWith('.json')).map((n) => ({ file: `records/${n}`,
    group: n.replace(/^client_/, '').replace(/(\.tools)?\.json$/, '') }));

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const gate = await import('../packages/arabic-gate/src/index.ts');
  let n = 0;
  for (const { file, group } of records()) {
    const raw = read(file);
    const next = gate.marketingArabicRecordRetire(raw.body ?? raw,
      liveIds(group));
    if (!next) continue;
    fs.writeFileSync(new URL(file, DIR), `${JSON.stringify(
      raw.body ? { ...raw, body: next } : next, null, 1)}\n`);
    n += 1;
  }
  process.stdout.write(`retired rows from ${n} records\n`);
}
