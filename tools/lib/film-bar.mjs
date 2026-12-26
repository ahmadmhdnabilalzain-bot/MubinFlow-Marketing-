// The finished film against the written bar (LEDGER 5ar): a film is
// delivered only with the record of that comparison, every line of the bar
// passed, for that very file. The watch of our own film is a port of `d`;
// a host without one delivers nothing.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { printOf } from './ask-print.mjs';
import { keepJson, readKept } from './talks.mjs';
import { barTalk } from './film-bar-talk.mjs';
import { atHome } from './talk-home.mjs';

export const BAR_FILE = fileURLToPath(new URL('../../org/film-bar.json',
  import.meta.url));
export const readBar = (file = BAR_FILE) => JSON.parse(fs.readFileSync(
  file, 'utf8'));

const hashOf = (file) => createHash('sha256').update(fs.readFileSync(file))
  .digest('hex');
const text = (b) => [b].flat().join(' ');

/** Why `record` does not let the film at `file` go out; '' when it does. */
export function barFault(record, file, bar = readBar()) {
  if (!record) return 'no comparison with the bar is on record';
  if (record.film !== hashOf(file)) return 'the comparison on record is of '
    + 'another file';
  const bad = bar.aspects.flatMap(({ id }) => {
    const a = record.aspects?.[id];
    if (typeof a?.pass !== 'boolean' || !String(a.seen ?? '').trim()) {
      return [`${id}: not judged`];
    }
    return a.pass ? [] : [`${id}: ${a.seen}`];
  });
  return bad.join('; ');
}

const held = (why) => Object.assign(new Error(`film held against the bar: `
  + `${why} (LEDGER 5ar)`), { unprepared: true });

/** The record of `id`'s film against the bar, as filed; {} before one. */
export const barRecord = (dir, id) => readKept(path.join(dir,
  `${id}-bar.json`), {});

/** What was asked of this very film, on file with every line judged. */
const judged = (was, film, asked, bar) => was.film === film
  && was.asked === asked && bar.aspects.every(({ id }) =>
    typeof was.aspects?.[id]?.pass === 'boolean'
    && String(was.aspects[id].seen ?? '').trim() !== '');

/** The film compared with the bar and the record filed beside it. The
 * judge's talk with the maker is kept in that record; a ruling never lifts
 * the bar. Returns { file, aspects }, { remake: true } where the makers
 * changed something to assemble, or throws where the film is held.
 * `shots` are the made shots, for the makers to work on. */
export async function comparedWithBar({ out, id, dir, d, job, shots = [],
  bar = readBar() }) {
  const lines = bar.aspects.map((a) => ({ id: a.id, bar: text(a.bar) }));
  const film = hashOf(out);
  // the lines, and what the judge is told and runs on
  const asked = printOf(lines, d.compareBar?.print?.(lines));
  const name = `${id}-bar.json`;
  const was = barRecord(dir, id);
  const had = judged(was, film, asked, bar);
  if (!had && !d.compareBar) {
    throw held('this host has no watch to compare with');
  }
  const got = had ? was : await d.compareBar(out, lines);
  const record = { ledger: '5ar', film, asked,
    fromFilms: bar.fromFilms, aspects: got.aspects, talks: was.talks ?? [],
    recut: was.recut ?? {} };
  // the talk names its job, for the row a held one files
  atHome(record.talks, { dir, job });
  const save = () => keepJson(path.join(dir, name), record);
  save();
  const fault = () => barFault(record, out, bar);
  const said = await barTalk({ record, out, dir, id, job, bar, d, save,
    shots, fault, held, changed: false });
  if (said.hold) throw said.hold;
  return said.remake ? { remake: true }
    : { file: name, aspects: record.aspects };
}
