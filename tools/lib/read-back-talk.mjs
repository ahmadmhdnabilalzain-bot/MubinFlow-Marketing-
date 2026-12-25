// The read-back channel (org/talk-channels.json): the account manager
// asks an independent seat for the page of the signed brief and takes it,
// or says why not and gets it again. The page goes nowhere until the
// account manager has confirmed it, or the manager above both has ruled
// and both have it.
import { onNewWork } from './talk-ruling.mjs';
import { dataOf, modelOfSeat, seatTalk } from './talk-say.mjs';

export const ASKER = 'account-manager';

const sayOf = (deps) => async (seat, system, task) =>
  (await deps.ask({ channel: 'read-back', actions: ['client-message'], seat,
    system, task, model: modelOfSeat(seat) })).text;

const parse = (text) => {
  try {
    const m = /\{[\s\S]*\}/.exec(String(text));
    return m ? JSON.parse(m[0]) : undefined;
  } catch { return undefined; }
};

const askedAgain = (task, why) => (why ? `${task}\n${dataOf({
  theAccountManagerSays: why })}` : task);

/** `io`: { seat, system, task, actions, faults(got) -> what code finds
 * wrong with it, key }. `state`: { key, talks, got }, saved by
 * `deps.hold`, so a run that fails is taken up where it stopped. Returns
 * { got, talks }, or {} when the reader gave no usable page. */
export async function pageTalk(io, deps, state) {
  // the page is read anew where the facts changed; the talks are kept
  state.talks ??= [];
  // each change of facts is a new reading: its page is confirmed on its
  // own, also where the facts are ones seen before
  if (state.key !== io.key) Object.assign(state, { key: io.key,
    got: undefined, reading: (state.reading ?? 0) + 1 });
  const fresh = state.reading > 1
    ? `read-back/${io.key}/${state.reading}` : `read-back/${io.key}`;
  const page = async (why) => {
    const got = parse((await deps.ask({ channel: 'read-back',
      actions: io.actions, seat: io.seat, system: io.system,
      task: askedAgain(io.task, why) })).text);
    return got?.summary && got.facts ? got : undefined;
  };
  const hold = () => deps.hold?.(state);
  state.got ??= await page('');
  if (!state.got) return {};
  await hold();
  const shown = () => ({ page: state.got.summary, facts: state.got.facts,
    codeFound: io.faults(state.got) });
  const again = async (words) => {
    const next = await page(words);
    if (!next) throw new Error('the read-back seat did not answer in the '
      + 'shape asked');
    state.got = next;
    await hold();
    return { event: 'The page is written again.' };
  };
  // an open talk goes on over the page that stands now
  const open = state.talks.find((t) => t.state !== 'confirmed');
  await seatTalk(state.talks, { id: open?.id ?? fresh,
    channel: 'read-back', opener: ASKER, answerer: io.seat,
    event: 'answerer',
    about: `Is this page the brief the client signed? ${io.task
      .slice(0, 500)}`, handed: 'The page is written.', shown, say: sayOf(deps),
    save: hold, again,
    // only a page that changed meets a ruling against it
    act: onNewWork(() => state.got, async (order) => { await again(order); }),
  });
  return { got: state.got, talks: state.talks };
}
