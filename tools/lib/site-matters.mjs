// One open row for one matter. The client's owner wins; a row that
// carries a review point is kept, and names the rows folded into it.
const MATTERS = [
  ['app-address', /client app address/i],
  ['inbox', /inbox address/i],
  ['default-language', /default language|english as the default/i],
  ['strategy', /no marketing strategy/i],
  ['built-from', /built-from/i],
  ['approver', /who approves|approves the final preview/i],
];

const matterOf = (row) => MATTERS
  .find(([, re]) => re.test(row.item))?.[0];

function folded(rows) {
  const keep = rows.find((r) => r.point && r.owner === 'client')
    ?? rows.find((r) => r.point) ?? rows[0];
  const owner = rows.some((r) => r.owner === 'client') ? 'client'
    : keep.owner;
  const also = rows.filter((r) => r !== keep && r.point)
    .map((r) => r.point);
  const item = also.length
    ? `${keep.item} (also: ${also.join(', ')})`.slice(0, 300) : keep.item;
  return { ...keep, owner, item };
}

export function oneRowPerMatter(rows) {
  const groups = new Map();
  for (const row of rows) {
    const key = matterOf(row) ?? row;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups.values()].map(folded);
}
