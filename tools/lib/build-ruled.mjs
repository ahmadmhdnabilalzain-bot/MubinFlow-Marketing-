// A manager's ruling to go on, over a build the comparing seat did not
// pass once no further build was to be made (org/talk-channels.json).
const list = (v) => (Array.isArray(v) ? v : []);

export const ready = (kind, stamp) => `Build ${stamp} is ready to compare for `
  + `${kind}.`;

/** The last build handed over on the talk. */
export const handed = (t) => list(t.turns).findLast((x) => x.kind === 'event'
  && x.text.startsWith('Build '))?.text;

/** True where every talk of this comparison over this build is over and
 * the manager ruled that the order goes on. */
export function ruledOn(order, kind, stamp) {
  const mine = list(order.talks).filter((t) => t.channel === 'build-compare'
    && t.id.startsWith(`${kind}/`) && handed(t) === ready(kind, stamp));
  const rulings = mine.flatMap((t) => t.turns.filter((x) =>
    x.kind === 'ruling'));
  return rulings.length > 0 && mine.every((t) => t.state === 'confirmed')
    && rulings.every((r) => r.text.startsWith('proceed:'));
}
