// Moves a hand-over order's clock: every turn, every call and every time
// a failed make waits for, filed `minutes` earlier.
import fs from 'node:fs';

export function later(file, minutes) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const back = (at) => new Date(Date.parse(at) - minutes * 60_000)
    .toISOString();
  for (const t of order.talks ?? []) {
    // rule (c): a wait runs from the seat's last call, so calls age too
    for (const x of [...t.turns, ...t.calls ?? []]) {
      if (x.at) x.at = back(x.at);
    }
    for (const c of t.calls ?? []) c.at = back(c.at);
    if (t.notBefore) t.notBefore = back(t.notBefore);
    if (t.broke) t.broke.since = back(t.broke.since);
  }
  fs.writeFileSync(file, JSON.stringify(order));
}
