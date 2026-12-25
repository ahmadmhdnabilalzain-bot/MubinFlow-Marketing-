// The website film's script on the order (4xa): written once, read by
// the client after the depth choice, approved or changed in their own
// words. The approval is the social films' own record
// (social-script-approval.mjs); the order only says where it stands.
import fs from 'node:fs';
import path from 'node:path';
import { dirOf } from './make-util.mjs';
import { gateClientText } from './owner-terms-gate.mjs';
import { scriptOf } from './social-order-script.mjs';
import { fileApproval } from './social-script-approval.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const save = (file, filmScript) => fs.writeFileSync(file,
  `${JSON.stringify({ ...read(file), filmScript }, null, 1)}\n`);
const piece = (film) => ({ kind: 'reel', film });
const no = (reason) => ({ ok: false, reason });

export const filmScriptOf = (order) => order?.filmScript ?? null;

/** Puts the script as it now stands before the client: a new version
 * whenever its words differ, and nothing otherwise. */
export function showScript(file, id, film) {
  const was = filmScriptOf(read(file));
  const text = scriptOf(piece(film)).en;
  if (was && !was.change && was.text === text) return;
  save(file, { id, n: (was?.n ?? 0) + 1, text, approved: false });
}

/** The client approves version `n`, the one on their screen. */
export function approveFilmScript(file, n) {
  const s = filmScriptOf(read(file));
  if (!s || s.n !== n || s.change) return no('the script has changed');
  const dir = path.join(dirOf(file), 'motion');
  const { film } = read(path.join(dir, `${s.id}.script.json`));
  if (scriptOf(piece(film)).en !== s.text) {
    return no('the script has changed');
  }
  fileApproval(dir, s.id, piece(film));
  save(file, { ...s, approved: true });
  return { ok: true };
}

/** The client's own words for a change; the writer revises to them at
 * the next run, and the new script asks again. */
export function changeFilmScript(file, words) {
  const s = filmScriptOf(read(file));
  if (!s || s.approved || s.change) return no('no script is open');
  try { gateClientText(words, 'post-copy'); } catch (e) {
    return no(e.message);
  }
  save(file, { ...s, change: String(words) });
  return { ok: true };
}
