// A manager's ruling to go on, over a build the comparing seat did not
// pass once the repairs were spent (org/talk-channels.json).
const list = (v) => (Array.isArray(v) ? v : []);

export const ready = (stamp) => `Build ${stamp} is ready to compare.`;

/** True where every talk of this comparison over this build is over and
 * the manager ruled that the order goes on. */
export function ruledOn(order, kind, stamp) {
  const mine = list(order.talks).filter((t) => t.channel === 'build-compare'
    && t.id.startsWith(`${kind}/`) && list(t.turns).findLast((x) =>
    x.kind === 'answer')?.text === ready(stamp));
  const rulings = mine.flatMap((t) => t.turns.filter((x) =>
    x.kind === 'ruling'));
  return rulings.length > 0 && mine.every((t) => t.state === 'confirmed')
    && rulings.every((r) => r.text.startsWith('proceed:'));
}
