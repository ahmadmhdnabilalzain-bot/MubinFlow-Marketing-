// A floor piece the manager ruled against. Nothing inside the judge can
// remake it, so its talk is held: that is filed on the talk and, once, as
// the job's held row for the account manager (people/held.json). Only a
// person's words release it, by `floor-gate.mjs reopen`; the next
// judgement then judges the piece anew.
import fs from 'node:fs';
import path from 'node:path';
import { heldRow } from './held-row.mjs';
import { talkShelf } from './talk-shelf.mjs';
import { held, reopen } from './talk-ruling.mjs';

const NO_REWORK = 'The judge has no rework inside it: the piece is held for '
  + 'a person.';
const shelfOf = (out) => talkShelf(path.dirname(path.resolve(out)));

/** The held row of the job, filed once a talk. */
function tell(a, t) {
  const root = process.env.MF_JOBS_ROOT;
  if (!root || !a.job) {
    console.log('  no jobs folder: the held row is not filed');
    return;
  }
  const file = path.join(root, a.job, 'people', 'held.json');
  const rows = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  if (rows.some((r) => r.matter === t.id)) return;
  const ruling = t.turns.findLast((x) => x.kind === 'ruling')?.text;
  const row = heldRow({ order: a.job, matter: t.id, seat: t.ruler,
    why: `${a.kind} ${a.subject} is held: ${t.ruler} ruled against it: ${
      ruling}`, at: new Date().toISOString() });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify([...rows, row], null, 1)}\n`);
  console.log(`  ${row.why}`);
}

/** Files the hold of the ruled talk `talk` of the verdict `a`. */
export function holdRuled(a, talk) {
  const shelf = shelfOf(a.out);
  const t = shelf.get(talk.id) ?? talk;
  if (!held(t)) {
    shelf.put({ ...t, turns: [...t.turns, { by: t.to, kind: 'event',
      text: NO_REWORK, at: new Date().toISOString(), refusal: true }] });
  }
  tell(a, t);
}

/** `reopen --out <verdict.json> --words "..."`. */
export function reopenFloor(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!['--out', '--words'].includes(argv[i])) {
      throw new Error(`unknown argument ${argv[i]}`);
    }
    a[argv[i].slice(2)] = argv[i + 1];
  }
  if (!a.out) throw new Error('--out is required');
  const id = JSON.parse(fs.readFileSync(a.out, 'utf8')).talk?.id;
  const t = id && shelfOf(a.out).get(id);
  if (!t) throw new Error(`${a.out}: its verdict has no kept talk`);
  shelfOf(a.out).put(reopen(t, a.words));
  console.log(`reopened ${id}`);
}
