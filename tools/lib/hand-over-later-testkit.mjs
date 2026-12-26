// Moves a hand-over order's clock: every turn filed `minutes` earlier.
import fs from 'node:fs';

export function later(file, minutes) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const t of order.talks ?? []) {
    for (const x of t.turns) {
      if (x.at) x.at = new Date(Date.parse(x.at) - minutes * 60_000)
        .toISOString();
    }
  }
  fs.writeFileSync(file, JSON.stringify(order));
}
