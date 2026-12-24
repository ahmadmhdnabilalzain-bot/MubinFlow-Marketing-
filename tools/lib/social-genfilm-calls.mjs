// Every paid call of a film is written down before it is asked for, with
// its price from the table in code (4ys: no money limit stands before
// launch, so nothing is refused here; the count is shown instead).
import fs from 'node:fs';
import path from 'node:path';

const file = (dir, id) => path.join(dir, `${id}-paid-calls.json`);

export const paidCalls = (dir, id) => (fs.existsSync(file(dir, id))
  ? JSON.parse(fs.readFileSync(file(dir, id), 'utf8')) : []);

export function countCall(dir, id, what, usd) {
  fs.mkdirSync(dir, { recursive: true });
  const all = [...paidCalls(dir, id), { what,
    usd: Math.round(usd * 1000) / 1000 }];
  fs.writeFileSync(file(dir, id), `${JSON.stringify(all, null, 1)}\n`);
}
