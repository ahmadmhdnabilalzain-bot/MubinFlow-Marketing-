// The held rows of a logo order (tools/lib/held-row.mjs), for every step
// of it: a step that ends with a talk held files its row, the host raises
// the alarm from the row, and the answer is carried back to the talk.
import fs from 'node:fs';
import path from 'node:path';
import { fileHeldIn } from './held-file.mjs';
import { openRows } from './held-rows.mjs';
import { talksIn } from './talk-gate.mjs';
import { releaseRow } from './talk-release.mjs';
import { held } from './talk-ruling.mjs';

const orderFile = (dir) => path.join(dir, 'order.json');

/** A row for each held talk anywhere in the order's folder. */
function fileTalks(dir, order) {
  for (const name of fs.readdirSync(dir, { recursive: true })) {
    const file = path.join(dir, String(name));
    if (!file.endsWith('.json')) continue;
    const text = fs.readFileSync(file, 'utf8');
    if (!text.includes('"turns"')) continue;
    for (const t of talksIn(JSON.parse(text)).filter(held)) {
      fileHeldIn(dir, { order, matter: t.id, seat: t.to,
        why: `talk ${t.id}: ${t.asker} with ${t.to} is not confirmed` });
    }
  }
}

/** What `run` made; where it could not go on because a talk or an
 * approval holds, the rows that say so. */
export async function heldRoad(dir, order, run) {
  let made;
  let fault;
  try {
    made = await run();
  } catch (e) {
    fault = e;
  }
  if (made?.ok) return made;
  fileTalks(dir, order);
  // an approval can hold with no talk left open: it has its row too
  const { stopped, ...said } = made ?? {};
  if (stopped && !openRows(orderFile(dir), order).length) {
    fileHeldIn(dir, { order, ...stopped, why: said.message });
  }
  const rows = openRows(orderFile(dir), order);
  if (rows.length) {
    return { ok: false, code: 'held', held: rows,
      message: rows.map((r) => r.why).join('; ') };
  }
  if (fault) throw fault;
  return said;
}

/** The answer to a row's alarm: its talk reopened, the row taken away. */
export const releaseLogo = (dir, order, said) =>
  releaseRow(orderFile(dir), order, said);
