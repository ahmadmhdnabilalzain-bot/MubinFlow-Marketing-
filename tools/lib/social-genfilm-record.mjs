// The made-content record of a generated film (LEDGER 4vy, parity T27):
// beside each shot file (and each kept take) and the joined film, a small
// JSON that says the file was MADE, not filmed: by which model, from
// which request (a hash, never the words), at what cost and by which
// reckoning, and what was done to it afterwards on this side. It holds
// no prompt, no key and no one's name: the text is checked against every
// prompt and secret of the order before it is written, and a record that
// would carry one is not written. The record itself is made by the media
// package's `madeRecord` (provenance.ts) through `d.madeRecord`; a host
// with no such door writes no record. Free: nothing is sent.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { FIXES } from './social-genfilm-takes.mjs';
import { shotPrompt } from './social-genfilm-plan.mjs';

const sha = (x) => createHash('sha256').update(x).digest('hex');
const micro = (usd) => Math.round((usd ?? 0) * 1e6);

/** Strings that must never be in a record: the order's words and its
 * secrets. Short strings (under 4 characters) are not checked. */
export function bannedOf(film, extra = []) {
  const words = [film.speaker?.look, film.score?.prompt,
    ...film.shots.flatMap((s) => [s.scene, s.line]),
    ...Object.values(FIXES), ...extra];
  return words.filter((x) => typeof x === 'string' && x.trim().length > 3);
}

/** The banned strings found in `text`; [] when it is clean. */
export const recordFaults = (text, banned) => banned.filter((b) => text
  .toLowerCase().includes(b.trim().toLowerCase()));

const edits = (m, fin) => [
  ...(fin?.grade?.some((g) => g.id === m.id && g.applied)
    ? ['colour matched to the first shot by measure'] : []),
  ...(m.original ? [m.retimed === false
    ? 'dubbed into another language, mouth not re-timed'
    : 'dubbed into another language, mouth re-timed'] : [])];

/** The input of one record of a made file. `prompt` only becomes a
 * hash. */
function inputOf({ id, file, kind, model, step, cost, prompt, at, d, note }) {
  const bytes = fs.readFileSync(file);
  return { request: { piece: id, step: 'generate', stepId: step,
    component: 'generated-film', kind, provider: 'fal', model,
    requestSheet: '', asked: {} },
  provider: 'fal', made: { bytes, extension: path.extname(file).slice(1),
    model, cost: micro(cost), costBasis: 'by table' },
  sheetHash: sha(prompt), readAt: d.readAt ?? 'not stated', at,
  purpose: 'finished', chosenBy: 'request', note };
}

function written({ dir, name, input, banned, d, note }) {
  const rec = d.madeRecord(input).record;
  const text = JSON.stringify({ ...rec, ...note }, null, 1);
  const hit = recordFaults(text, banned);
  if (hit.length) throw new Error(`a record would carry the order's own `
    + `words or secrets (${hit.length}); it was not written`);
  fs.writeFileSync(path.join(dir, name), `${text}\n`);
  return name;
}

const promptOf = (m, film, take) => {
  const scene = film.shots[+m.id.slice(1) - 1].scene;
  const fix = take > 1 ? ` ${FIXES[m.takes[0].flaws[0]] ?? ''}` : '';
  return shotPrompt({ ...m, scene: `${scene}${fix}` },
    film.speaker?.look ?? '');
};

/** The records of one shot: the shot file as shipped, and, when it was
 * made twice, each take. `put(name, input, note)` writes one. */
function shotRecords({ m, film, id, dir, fin, at, d, put }) {
  const base = { id, kind: 'video', model: m.model ?? 'happy_wan', at, d };
  const kept = m.takes?.find((t) => t.kept);
  put(`${path.basename(m.file, '.mp4')}.record.json`, inputOf({ ...base,
    file: m.file, step: `${id}-${m.id}`, cost: m.costUsd,
    prompt: promptOf(m, film, kept?.attempt ?? 1) }), { shot: m.id,
  take: kept?.attempt ?? 1, edits: edits(m, fin) });
  for (const t of (m.takes ?? []).filter((x) => m.takeFiles?.includes(
    x.file))) {
    put(`${path.basename(t.file, '.mp4')}.record.json`, inputOf({ ...base,
      file: path.join(dir, t.file), step: `${id}-${m.id}-t${t.attempt}`,
      cost: t.costUsd, prompt: promptOf(m, film, t.attempt) }),
    { shot: m.id, take: t.attempt, kept: t.kept, edits: [] });
  }
}

/** Writes the records of the shots, the kept takes and the joined film
 * into `dir`; returns { files, error? }. A refused record is named in
 * `error` and the rest are still written. */
export function filmRecords({ made, film, id, dir, out, fin, spend, d,
  at, banned }) {
  if (!d.madeRecord) return { files: [] };
  const files = []; let error;
  const put = (name, input, note) => {
    try { files.push(written({ dir, name, input, banned, d, note })); }
    catch (e) { error = String(e?.message ?? e); }
  };
  for (const m of made) {
    shotRecords({ m, film, id, dir, fin, at, d, put });
  }
  put(`${id}.record.json`, inputOf({ id, kind: 'video',
    model: made[0]?.model ?? 'happy_wan', at, d, file: out, step: id,
    cost: spend, prompt: made.map((m) => m.id).join() }),
    { assembled: made.map((m) => m.id), edits: [
    'shots joined', ...(fin?.loudness?.normalised ? ['loudness set']
      : []), ...(fin?.score?.verdict === 'laid' ? ['music bed laid']
      : []), ...(fin?.effects?.verdict === 'laid' ? ['sound effects laid']
      : [])] });
  return { files, ...(error ? { error } : {}) };
}
