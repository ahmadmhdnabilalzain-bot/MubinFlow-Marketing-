// Prints the talk table, one line a kind, from two planted runs each:
// held (a side withholds its yes), comes back (released), told (a held row
// reaches someone) and nothing bought on runs 2 and 3. Stand-ins, USD 0.
//   node tools/talk-table.mjs [kind ...]
import { planted, rows } from './lib/talk-rows.mjs';

const yes = (b) => (b ? 'yes' : 'no');

function line(id, one, late) {
  if (one.again === undefined) {
    return `${id} | not proven (no second run) ${one.error ?? ''}`
      .slice(0, 160);
  }
  const a = String(one.again);
  const held = Boolean(one.step && a) && (a.includes('exits 1')
    || /talk|held|confirm|ruling/i.test(a));
  const told = one.told > 0 && !late.unrowed?.length
    && !late.misnamed?.length && !late.left?.length;
  const none = late.remade === 0 && late.after === 0;
  return [id, yes(held), yes(late.again === ''), yes(told),
    none ? 'yes' : `no (${late.remade}, ${late.after})`].join(' | ');
}

// hand-over is listed on the app road since; its tools probe still runs
const kinds = process.argv.length > 2 ? process.argv.slice(2)
  : [...new Set([...rows(), 'hand-over'])];
const out = new Array(kinds.length);
let next = 0;
const work = async () => {
  while (next < kinds.length) {
    const i = next++;
    out[i] = line(kinds[i], await planted(kinds[i], 'unhad1'),
      await planted(kinds[i], 'late1'));
  }
};
await Promise.all([work(), work(), work(), work()]);
console.log('kind | held | comes back | told | nothing bought runs 2,3');
console.log(out.join('\n'));
