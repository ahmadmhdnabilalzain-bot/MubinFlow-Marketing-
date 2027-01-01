// The judge's talk about a film that fails the bar (channel film-bar). The
// judge's "no" goes whole, line by line, to the maker, who answers in their
// own words by changing the film (film-remake.mjs); the judge reads the new
// one. After a ruling the maker works once more on all of it and the judge
// confirms the changed film. Code writes no one's word, and no ruling lifts
// the bar.
import { NotDue } from './talk-ask.mjs';
import { silentRow } from './silent-row.mjs';
import { acted, later, sameWork } from './talk-outcome.mjs';
import { heldError } from './held-row.mjs';
import { openRows } from './held-rows.mjs';
import { TAKES, tellHeld } from './people-takes.mjs';
import { EDITOR, remade, takesOf } from './film-remake.mjs';
import path from 'node:path';
import { LATER, settle, talkProblems } from './talks.mjs';
import { ruledText, unasked } from './talk-state.mjs';
import { atHome } from './talk-home.mjs';
import { held as heldTalk, silent } from './talk-ruling.mjs';
import { fileWork } from './ruling-case.mjs';
import { askerCheck, bossTalk, checked, nextTalkId }
  from './talk-seat.mjs';
import { rowGoneIn } from './held-file.mjs';

export const OPENER = 'creative-director';

const linesOf = (record, bar) => bar.aspects.map(({ id }) => ({ id,
  ...record.aspects?.[id] })).filter((a) => a.pass !== true)
  .map((a) => `- ${a.id}: ${a.seen ?? ''}`).join('\n');

/** The film held, with one row that shows all of it. */
function holdRow({ record, dir, id, job, shots, fault, held }, ruling,
  open, mark) {
  const takes = shots.map((s) => `${s.id} ${takesOf(dir, id, s.id)} of `
    + `${TAKES} takes`).join(', ');
  const unmet = fault() || open || 'the ruling is not confirmed by both';
  const why = [held(unmet).message, ruling && `ruled: ${ruling}`,
    `changed: ${JSON.stringify(record.recut)}`, takes].filter(Boolean)
    .join('; ');
  // held only because a seat said nothing: the order's clock asks again
  const last = record.talks?.at(-1);
  return heldError(tellHeld(dir, `film-bar/${id}`, why, job, OPENER,
    record.talks, mark ?? (last && silent(last) ? silentRow({}) : {})));
}

/** One go of the makers at `points`: their words, and `what` they changed
 * where they changed something. */
async function work(a, points) {
  const { record, dir, id, d, save } = a;
  // with nobody to mend it, the film is held in the judge's own lines
  if (!d.barSay) throw a.held(a.fault());
  const shots = a.shots.map((s) => ({ ...s,
    takes: takesOf(dir, id, s.id) }));
  const change = await remade({ points, shots, recut: record.recut,
    say: d.barSay,
    talk: record.talks?.filter((t) => t.channel === 'film-bar') });
  if (!change.recut) return change;
  record.recut = change.recut;
  a.changed = true;
  await save();
  return change;
}

const orderText = (points, ruling) => `${points}\nthe manager ruled, and `
  + `the ruling is final: ${ruling}`;

// the ruling as it now is, the manager's later answers in it
const rulingOf = (t) => (t ? ruledText(t) || undefined : undefined);

/** The maker's one go on the ruling, then the judge's word on the film. */
export function onRuling(a) {
  const { record, d, save } = a;
  const made = Object.assign(async (order) => {
    const { bar } = a;
    if (!record.recut.ruled) {
      const change = await work(a, orderText(linesOf(record, bar), order));
      if (!change.recut) return sameWork('');
      record.recut.ruled = change.words;
      await save();
      return later('the new cut is not made yet');
    }
    if (a.fault()) return sameWork('');
    return acted({ words: record.recut.ruled });
  }, { counted: true });
  return checked(made, (t) => askerCheck(t, (task) => d.barSay(OPENER,
    'confirm', task), { ruling: rulingOf(t), film: record.aspects }, save));
}

function spec(a, talkId) {
  const { record, bar, d, save } = a;
  const film = record.film.slice(0, 12);
  return { id: talkId, channel: 'film-bar', opener: OPENER,
    answerer: EDITOR,
    // the question and the hand-over are facts, nobody's speech
    event: 'answerer', about: `film ${film} compared with the bar`,
    handed: `film ${film}`, save,
    material: () => fileWork(`film ${film}`, a.out),
    read: async () => {
      // the judge reads the film the makers changed, not this one again
      if (a.changed) return LATER;
      const settled = !a.fault();
      const all = bar.aspects.map(({ id }) => record.aspects?.[id]);
      const words = settled
        ? all.map((x) => x?.seen).filter(Boolean).join('; ')
        : linesOf(record, bar);
      return words ? { settled, words } : LATER;
    },
    again: async (points) => {
      const change = await work(a, points);
      const event = change.recut ? `Changed: ${change.what.join(', ')}`
        : 'Nothing was changed.';
      return { event, ...(change.words && { words: change.words }) };
    },
    ...bossTalk(async (...said) => {
      if (!d.barSay) throw a.held('this host has no seat to rule the talk');
      return d.barSay(...said);
    }),
    // the bar is the judge's: no ruling lifts it
    lift: 'own', act: onRuling(a) };
}

/** A release gives two fresh tries with the ruling whole, then the same
 * judge (no ruling lowers the bar). */
const FRESH = 2;

/** The hold as filed; `held` marks it, so that its row's going is seen. */
async function hold(a, ruling, open, mark) {
  a.record.held = true;
  await a.save();
  return { hold: holdRow(a, ruling, open, mark) };
}

/** A released hold's next try: { remake } where the maker changed it. */
async function retried(a, ruling) {
  const { record, id, job, dir } = a;
  const row = openRows(path.join(dir, 'order.json'), job)
    .some((r) => r.matter === `film-bar/${id}`);
  if (record.held && !row) {
    delete record.held;
    record.fresh = FRESH;
  }
  while (ruling && record.fresh && a.fault()) {
    record.fresh -= 1;
    await a.save();
    const change = await work(a, orderText(linesOf(record, a.bar), ruling));
    if (change.recut) return { remake: true };
  }
  return undefined;
}

/** Runs the talk on this film. Returns { remake } where the makers changed
 * something to assemble, or { hold } with the error that holds the film. */
export async function barTalk(a) {
  const { record, fault, save } = a;
  // this road files its own row (holdRow): the door adds no second one
  atHome(record.talks, { on: { approvals: [] }, job: a.job });
  const last = record.talks.at(-1);
  // a ruling that let the work stand asks no rework of the talk itself:
  // the maker still has their one go, outside it
  const over = last?.state === 'confirmed' && last.ruler
    && last.stands !== false;
  let talk = last;
  // one ruled before the marks is not settled again: seen here, by 'own'
  if (over && unasked(last)) {
    last.lifted = 'own';
    await save();
  }
  if (!over) {
    try {
      talk = await settle(record.talks,
        spec(a, nextTalkId(record.talks, `film-bar/${a.id}`)));
    } catch (e) {
      const left = record.talks.at(-1);
      if (!left || !heldTalk(left)) throw e;
      return hold(a, rulingOf(left), talkProblems([left])[0]);
    }
  }
  if (a.changed) return { remake: true };
  const ruling = rulingOf(talk);
  // a ruled talk one side never confirmed holds the film, whatever it ruled
  if (ruling && talk.state !== 'confirmed') {
    return hold(a, ruling, talkProblems([talk])[0]);
  }
  const again = await retried(a, ruling);
  if (again) return again;
  if (ruling && talk.stands !== false) {
    if (fault() && !record.recut.ruled) {
      const change = await work(a, orderText(linesOf(record, a.bar),
        ruling));
      if (change.recut) {
        record.recut.ruled = change.words;
        await save();
        return { remake: true };
      }
    } else if (!fault() && record.recut.ruled) {
      let yes = false;
      try {
        yes = await askerCheck(talk, (task) => a.d.barSay(OPENER, 'confirm',
          task), { ruling, film: record.aspects }, save);
      } catch (e) {
        // not due yet: held for the clock, and nothing is refused
        if (!(e instanceof NotDue)) throw e;
        return hold(a, ruling, 'the check is not due yet', { clock: true });
      }
      if (!yes) return hold(a, ruling);
    }
  }
  const unsure = ruling && talk.stands === false && !talk.acted;
  // a talk left open holds as well, ruled or not
  const open = talkProblems([talk])[0];
  if (fault() || unsure || open) return hold(a, ruling, open);
  rowGoneIn(path.join(a.dir, 'people'), `film-bar/${a.id}`);
  delete record.held;
  delete record.fresh;
  return {};
}
