// What stands in for the blind bench on the card path (LEDGER 4yg:
// "code gates, a blind ranking and the fresh reader keep five"; "the
// full written concept, its review and every gate run once, on the
// pick"). The bench judges five written concepts; a card order has one,
// so the pick is checked against the card record that ranked it. A swap,
// never a skip.
import fs from 'node:fs';
import { cardPickOf, cardPictureProblems } from './card-pick.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const readJson = (f) => {
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch {
    return null;
  }
};

/** Why the picked card does not stand on its record; [] when it does. */
export function cardBenchProblems(order) {
  const c = cardPickOf(order);
  const say = (m) => `website-concept: the picked card ${c?.id} ${m} (4yg)`;
  const rec = c?.cards ? readJson(c.cards) : null;
  if (!rec) return [say('has no card record')];
  const kept = list(rec.kept).find((k) => k.id === c.id);
  return [
    ...(list(rec.shown).includes(c.id) ? [] : [say('is not among the '
      + 'shown cards')]),
    ...(kept ? [] : [say('is not among the kept cards')]),
    ...(kept && !(kept.scores && Number.isFinite(kept.total))
      ? [say('has no blind scores')] : []),
    ...(list(rec.readerDropped).some((x) => x.id === c.id)
      ? [say('did not pass the fresh read')] : []),
    ...(cardPictureProblems(order).length
      ? [say('has a picture that is gone or changed')] : [])];
}
