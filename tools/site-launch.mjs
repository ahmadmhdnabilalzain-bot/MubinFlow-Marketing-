// A site's launch by hand, the same coded steps the order runs.
// usage: node --import tsx tools/site-launch.mjs plan|rollback
//   <order.json>
// `plan` is the dry run: what would be created, by name, and which
// settings are missing. `rollback` asks for the version before: the
// runner, which holds the client's sealed access, does it at its next
// tick.
import 'tsx';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { jobNumberOf } from './lib/website-order-port.mjs';
import { askRollback, planStep } from './lib/site-launch-step.mjs';

export async function main(argv) {
  const [cmd, file] = argv;
  if (!['plan', 'rollback'].includes(cmd) || !file || !fs.existsSync(file)) {
    console.log('usage: site-launch.mjs plan|rollback <order.json>');
    process.exitCode = 1;
    return;
  }
  if (cmd === 'rollback') {
    askRollback(file);
    console.log('ASKED: the runner takes the site back at its next tick');
    return;
  }
  const lines = await planStep({ file,
    jobNumber: jobNumberOf(file, 'order') });
  for (const line of lines) console.log(line);
  console.log('DRY RUN: nothing was created');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main(process.argv.slice(2));
}
