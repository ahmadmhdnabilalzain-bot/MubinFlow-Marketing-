// The Account Manager gives a job up, closing the one row a gate holds it
// with. Nothing is approved; who and why are kept in given-up.json.
//   node tools/gate-give-up.mjs <matter> [--order <order.json>]
//     --words '<why>' [--by <seat>]
import { parseArgs } from 'node:util';
import { giveUpGate } from './lib/gate-row.mjs';

const { values, positionals } = parseArgs({ allowPositionals: true,
  options: { order: { type: 'string' }, words: { type: 'string' },
    by: { type: 'string' } } });
const [matter] = positionals;
const why = values.words?.trim();
const by = values.by ?? 'account-manager';

if (!matter || !why || why === '<why>') {
  console.error("name the row and say why: --words '<why>'");
  process.exitCode = 1;
} else if (by !== 'account-manager') {
  console.error('only the account manager gives a job up');
  process.exitCode = 1;
} else if (giveUpGate({ file: values.order, matter, by, why })) {
  console.log(`given up: ${matter}; nothing was approved`);
} else {
  console.error(`no gate row ${matter} is held there: nothing was closed`);
  process.exitCode = 1;
}
