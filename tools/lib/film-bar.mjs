// The finished film against the written bar (LEDGER 5ar): a film is
// delivered only with the record of that comparison, every line of the bar
// passed, for that very file. The watch of our own film is a port of `d`;
// a host without one delivers nothing.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { keepJson, readKept, settle, talkProblems }
  from './talks.mjs';
import { bossTalk, nextTalkId } from './talk-seat.mjs';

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

const OPENER = 'creative-director';
const MAKER = 'film-editor';

// the judge opened this talk when a film failed; it is confirmed by its
// own reading of a film that passes, never by code
async function barTalk({ record, out, bar, d, save }) {
  const film = record.film.slice(0, 12);
  const seen = (keep) => Object.values(record.aspects ?? {}).filter(keep)
    .map((a) => a?.seen).filter(Boolean).join('; ');
  const said = seen(() => true);
  const failed = () => seen((a) => a?.pass === false);
  const talk = await settle(record.talks, {
    id: nextTalkId(record.talks, 'film-bar'),
    channel: 'film-bar', opener: OPENER, answerer: MAKER,
    event: 'answerer', about: 'Does the film meet every line of the bar?',
    handed: `film ${film}`, save,
    read: async () => {
      const why = barFault(record, out, bar);
      // the watcher's own words; the code's fault is thrown, never said
      return { settled: !why, words: failed() || said };
    },
    // only a remade film answers: the same one again waits for its maker
    again: async (_open, t) => {
      if (t.turns.some((x) => x.kind === 'event'
        && x.text.includes(film))) throw held(barFault(record, out, bar));
      return { event: `remade film ${film}` };
    },
    ...bossTalk(async (...ask) => {
      if (!d.barSay) throw held('this host has no seat to rule the talk');
      return d.barSay(...ask);
    }) });
  return talkProblems([talk])[0];
}

/** The film compared with the bar and the record filed beside it, or the
 * film held. The judge's talk with the maker is kept in that record; a
 * ruling ends the talk, never the bar. Returns { file, aspects }. */
export async function comparedWithBar({ out, id, dir, d, bar = readBar() }) {
  if (!d.compareBar) throw held('this host has no watch to compare with');
  const got = await d.compareBar(out, bar.aspects.map((a) => ({ id: a.id,
    bar: text(a.bar) })));
  const name = `${id}-bar.json`;
  const file = path.join(dir, name);
  const talks = readKept(file, {}).talks ?? [];
  const record = { ledger: '5ar', film: hashOf(out),
    fromFilms: bar.fromFilms, aspects: got.aspects, talks };
  const save = () => keepJson(file, record);
  save();
  const open = await barTalk({ record, out, bar, d, save });
  // the bar's own fault is told first; a talk left open holds as well
  const why = barFault(record, out, bar) || open;
  if (why) throw held(why);
  return { file: name, aspects: record.aspects };
}
