// The read-back channel (org/talk-channels.json): the account manager
// asks an independent seat for the page of the signed brief and takes it,
// or says why not and gets it again. The page goes nowhere until the
// account manager has confirmed it, or the manager above both has ruled
// and both have it.
import { madeOf } from './strict-answer.mjs';
import { atHome } from './talk-home.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { ruledText } from './talk-state.mjs';
import { dataOf, modelOfSeat, ruleAndHave, seatTalk }
  from './talk-say.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { sentBack, stillHolds, unsettled }
  from './talk-state.mjs';

export const ASKER = 'account-manager';

const sayOf = (deps) => async (seat, system, task) =>
  (await deps.ask({ channel: 'read-back', actions: ['client-message'], seat,
    system, task, model: modelOfSeat(seat) })).text;

// the page is made; the account manager's take of it is the verdict
const parse = (text) => madeOf(String(text)) ?? undefined;

/** Only a page that changed meets a ruling against it. One written on
 * this ruling by a run that stopped is on file: never bought again. */
function ruledPage(state, written) {
  const unread = (t) => state.ruledOn === ruledText(t);
  const act = (order, t) => {
    let asked = false;
    const page = () => (!asked && unread(t) ? null : state.got);
    return onNewWork(page, async () => {
      asked = true;
      if (!unread(t)) {
        await written(order, () => { state.ruledOn = ruledText(t); });
      }
    })(order, t);
  };
  return Object.assign(act, { counted: true, free: false, unread });
}

const askedAgain = (task, why) => (why ? `${task}\n${dataOf({
  theAccountManagerSays: why })}` : task);

/** The state a finished run filed, where its talk is still owed. */
export const owedState = (r) => (stillHolds(r?.talks).length > 0 && r.factsHash
  ? { key: r.factsHash, talks: r.talks,
    got: { summary: r.summary, facts: r.facts } } : {});

/** `io`: { seat, system, task, actions, faults(got) -> what code finds
 * wrong with it, key }. `state`: { key, talks, got }, saved by
 * `deps.hold`, so a run that fails is taken up where it stopped. Returns
 * { got, talks }, or {} when the reader gave no usable page. */
export async function pageTalk(io, deps, state) {
  // the page is read anew where the facts changed; the talks are kept
  state.talks ??= [];
  atHome(state.talks, { ...(io.rows ?? { on: {} }),
    job: io.order ?? 'job unknown' });
  const hold = () => deps.hold?.(state);
  // the talk on file comes before the page: only its word is asked
  // no job number, no row to file: a talk is then only the seats' matter
  const owed = (before) => io.order && unfinished({ talks: state.talks,
    save: hold, order: io.order, matter: 'read-back',
    ...(io.rows ?? { on: {} }),
    // before the round, a released talk is left to the page's own talk
    // below, which seats the writer; after it, one still unacted holds
    of: (t) => t.channel === 'read-back' && !(before && sentBack(t)),
    material: () => state.got?.summary, ...ruleAndHave(sayOf(deps)) });
  await owed(true);
  // each change of facts is a new reading: its page is confirmed on its
  // own, also where the facts are ones seen before
  if (state.key !== io.key) Object.assign(state, { key: io.key,
    got: undefined,
    ruledOn: undefined, reading: (state.reading ?? 0) + 1 });
  const fresh = state.reading > 1
    ? `read-back/${io.key}/${state.reading}` : `read-back/${io.key}`;
  const page = async (why) => {
    const got = parse((await deps.ask({ channel: 'read-back',
      actions: io.actions, seat: io.seat, system: io.system,
      task: askedAgain(io.task, why) })).text);
    return got?.summary && got.facts ? got : undefined;
  };
  state.got ??= await page('');
  if (!state.got) return {};
  await hold();
  const shown = () => ({ page: state.got.summary, facts: state.got.facts,
    codeFound: io.faults(state.got) });
  // `mark` runs with the new page in hand, before it is first filed
  const written = async (words, mark) => {
    const next = await page(words);
    if (!next) throw new Error('the read-back seat did not answer in the '
      + 'shape asked');
    state.got = next;
    mark?.();
    await hold();
    return { event: 'The page is written again.' };
  };
  const again = (words) => written(words);
  // an open talk, or a ruled one not acted on, goes on over this page
  const open = stillHolds(state.talks)[0];
  // a talk left held files its row on the run that leaves it
  try {
    await seatTalk(state.talks, { id: open?.id ?? fresh,
      channel: 'read-back', opener: ASKER, answerer: io.seat,
      event: 'answerer',
      about: `Is this page the brief the client signed? ${io.task}`,
      handed: 'The page is written.', shown, material: shown, say: sayOf(deps),
      save: hold, again,
      act: ruledPage(state, written),
    });
  } finally {
    await owed();
  }
  return { got: state.got, talks: state.talks };
}
