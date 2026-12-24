// The creative director files a client's typeface on the brand record
// (LEDGER 5cu): node tools/pick-typeface.mjs <order.json> <latin>
// <arabic> "<reason>" [--own]. Face ids are those of the shelf; --list
// prints them. A choice the build would refuse is not filed.
import fs from 'node:fs';
import { writeAtomic } from './lib/atomic-write.mjs';
import { SHELF, typefaceOf } from './lib/site-typeface.mjs';

const args = process.argv.slice(2);
const own = args.includes('--own');
const [file, latin, arabic, reason] = args.filter((a) => a !== '--own');

if (args.includes('--list')) {
  for (const f of SHELF) {
    console.log(`${f.id}  ${f.script}  ${f.family}  ${f.tried.join(', ')}`);
  }
} else if (!arabic) {
  console.error('use: pick-typeface <order.json> <latin> <arabic> '
    + '"<reason>" [--own]');
  process.exitCode = 1;
} else {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const typeface = { kind: own ? 'own' : 'picked', latin, arabic,
    ...(reason ? { reason } : {}) };
  const brand = { ...order.brand, typeface };
  const { faults } = typefaceOf(brand, { arabic: true });
  if (faults.length) {
    console.error(faults.join('\n'));
    process.exitCode = 1;
  } else {
    writeAtomic(file, `${JSON.stringify({ ...order, brand }, null, 2)}\n`);
    console.log(`typeface filed: ${latin} + ${arabic}`);
  }
}
