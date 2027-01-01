// What a ruled or doubted talk says about a document: whether a version of
// it stands, for every user of it.
import { PAID_TRIED } from './talk-held.mjs';
import { ruledText } from './talk-state.mjs';

/** True where a ruling stopped the work: the talk is over and what it was
 * about is still not to be taken on. */
export const stopped = (t) => t.stands === false && t.stopped !== undefined;

/** A maker's answer that leaves the doubt on its document standing. */
export const AGREED = ' agrees it is wrong: ';
export const UNREAD = ' gave no readable answer';

/** The fact that the maker's side disowns or never answered for the
 * document, as filed since the asker last spoke; undefined where not. */
export function disowned(t) {
  const turns = t.turns ?? [];
  const asked = turns.findLastIndex((x) => x.by === t.asker);
  return [...turns.slice(asked + 1).map((x) => x.text), t.answer]
    .map((x) => String(x ?? ''))
    .find((x) => x.includes(AGREED) || x.includes(UNREAD));
}

/** The maker's silence on a doubt nobody has ruled on, with no answer
 * since the asker last spoke: its words, else undefined. */
export function unanswered(t) {
  const turns = t.turns ?? [];
  if (turns.some((x) => x.kind === 'ruling')) return undefined;
  const asked = turns.findLastIndex((x) => x.by === t.asker
    && x.kind !== 'event');
  const since = turns.slice(asked + 1).filter((x) => x.by === t.to);
  if (since.some((x) => x.kind !== 'event')) return undefined;
  return since.find((x) => x.silent)?.text;
}

/** Ruled against, and the maker has not acted on it yet. */
const due = (t) => t.stands === false && t.state === 'confirmed' && !t.acted
  && t.replacedBy === undefined;

/** A version a ruling still waits on: the one ruled on where a reviewer
 * or the maker was on the point, and any later one once the maker has had
 * a try at it that was not accepted. */
function waitsOn(t, at) {
  const m = /^(?:hand-over\/(.+)@(\d+)>|([a-z-]+):.*@v(\d+))/.exec(t.id);
  const [name, version] = at.split('@');
  if (!due(t) || m === null || (m[1] ?? m[3]) !== name) return false;
  const ruled = Number(m[2] ?? m[4]);
  return Number(version) === ruled
    || (Number(version) > ruled && t.turns.some((x) => x.text === PAID_TRIED));
}

/** Why one talk leaves the document it is about not to be taken on. */
function refusedBy(t) {
  if (stopped(t) || due(t)) {
    const r = t.turns.findLast((x) => x.kind === 'ruling');
    return `${r.by} ruled it must be corrected: ${ruledText(t)}`;
  }
  return t.state !== 'confirmed'
    ? disowned(t) ?? unanswered(t) : undefined;
}

/** The one place that says whether a version of a document stands: why
 * not, for every user of it, one entry a talk. Its maker answers them in
 * a new version, and nothing else clears them. */
export const against = (talks, at) => (talks ?? []).filter((t) =>
  t.id.startsWith(`hand-over/${at}>`) || waitsOn(t, at))
  .map(refusedBy).filter(Boolean);
