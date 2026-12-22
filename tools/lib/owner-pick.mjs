// `owner-pick <order.json> <pick.json> --by <owner>` (LEDGER 4xu): on a
// judgeBy owner order the concepts reach the owner in writing first; no
// picture is made until the owner names which concepts to make. The
// pick is { "ids": ["council-2", ...] }.
import fs from 'node:fs';
import { ownerJudges } from './judge-by.mjs';
import { cardPickCommand } from './card-pick.mjs';
import { keepShown } from './option-keep.mjs';
import { logEvent, openMakeHost, refuse } from './make-util.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** The concepts to make: the owner's picked ones on an owner order,
 * else all. */
export function ownerPickedIds(order, concepts) {
  if (!ownerJudges(order)) return concepts;
  const ids = list(order.ownerPick?.ids);
  return concepts.filter((c) => ids.includes(c.id));
}

/** Why a pick is refused; [] when it stands. */
export function ownerPickProblems(concepts, pick, by) {
  const out = [];
  const ids = list(pick?.ids);
  if (ids.length === 0) out.push('owner-pick: name at least one concept');
  for (const id of ids) {
    if (!list(concepts).some((c) => c.id === id)) {
      out.push(`owner-pick: the document holds no concept ${id}`);
    }
  }
  if (!String(by ?? '').trim()) out.push('owner-pick needs --by <owner>');
  return out;
}

/** The command. `deps`: { read, write }. */
export async function ownerPickCommand(file, pickFile, opts, deps) {
  const order = deps.read(file);
  let asked = null;
  try { asked = JSON.parse(fs.readFileSync(pickFile, 'utf8')); } catch { }
  if (list(asked?.ids).some((id) => String(id).startsWith('card-'))) {
    return cardPickCommand(file, asked, opts, deps);
  }
  const bad = [];
  if (!ownerJudges(order)) bad.push('owner-pick: this order is not '
    + 'judged by its owner');
  const rec = list(order.records).findLast((r) =>
    r.artifact === 'website-concept');
  let concepts = [];
  try {
    concepts = JSON.parse(fs.readFileSync(rec.files[0], 'utf8')).body
      .landingConcepts.filter((c) => c.status === 'approved');
  } catch { bad.push('owner-pick: the order holds no filed concept'); }
  let pick = {};
  try { pick = JSON.parse(fs.readFileSync(pickFile, 'utf8')); } catch {
    bad.push('owner-pick needs a pick file: { "ids": [...] }');
  }
  if (bad.length === 0) bad.push(...ownerPickProblems(concepts, pick,
    opts.by));
  if (bad.length > 0) return refuse(bad);
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'client', id: String(opts.by).trim() },
      'order-file', undefined, 'owner-pick', `${opts.by} named the `
      + `concepts to make: ${pick.ids.join(', ')}`);
    const ownerPick = { ids: pick.ids,
      by: String(opts.by).trim().slice(0, 80) };
    // 4nz: several may be named; the record's one pick is then null
    deps.write(file, keepShown({ ...order, ownerPick }, 'owner-pick',
      concepts.map((c) => c.id), pick.ids.length === 1 ? pick.ids[0] : null,
      new Date().toISOString()));
  } finally { await w.close(); }
  console.log(`OWNER-PICK ${file}: ${pick.ids.join(', ')}`);
}
