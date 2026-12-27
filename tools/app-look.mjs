// The order for the client app's own look (LEDGER 4wx), by command.
//   node --import tsx tools/app-look.mjs new <order.json>
//   ... run <order.json> [--live]      the next step (and those after,
//                                      up to the owner's next word)
//   ... pick <order.json> <a|b|c> --words "his words"
//   ... yes <order.json> --words "his words"   to the finished screens
//   ... apply|restore <order.json> [--root dir]
//   ... page <order.json>              the owner's page
// Without --live every seat is a scripted stand-in: nothing is paid.
import 'tsx';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { walk } from './lib/app-look/walk.mjs';
import { apply, restore, sayYes } from './lib/app-look/apply.mjs';
import { makeScreens, makeSystem } from './lib/app-look/build.mjs';
import { ROOT } from './lib/app-look/capture.mjs';
import { runChecks } from './lib/app-look/checks.mjs';
import { judgeScreens } from './lib/app-look/judging.mjs';
import { fileRecord, load, newOrder, stepOf } from './lib/app-look/order.mjs';
import { IDS, makeDirections } from './lib/app-look/directions.mjs';
import { writePage } from './lib/app-look/page.mjs';
import { readApp } from './lib/app-look/read.mjs';
import { contextOf } from './lib/app-look/seat.mjs';
import { scriptedAsk, standinAnswer } from './lib/app-look/standin.mjs';

const opt = (argv, k) => {
  const i = argv.indexOf(`--${k}`);
  return i < 0 ? undefined : argv[i + 1];
};

// the steps a run makes; `app-pick` and `app-yes` wait for the owner
const STEP = { 'app-directions': makeDirections, 'app-system': makeSystem,
  'app-screens': makeScreens, 'app-checks': runChecks,
  'app-judging': judgeScreens };
const PAGED = ['app-directions', 'app-judging'];

/** Runs the order's next steps until it waits for the owner. */
async function run(file, argv, log) {
  const live = argv.includes('--live');
  // a dry run's calls cost nothing and stay out of the owner's spend log
  if (!live) {
    process.env.MF_SPEND_ROOT ??= path.join(path.dirname(file), 'private',
      'spend');
  }
  const only = opt(argv, 'screens')
    ? { screens: opt(argv, 'screens').split(',') } : undefined;
  if (stepOf(load(file)) === 'app-read') {
    await readApp(file, load(file), { only, log });
  }
  const ctx = contextOf(file, load(file), { log,
    ...(live ? {} : { ask: scriptedAsk(standinAnswer) }) });
  ctx.only = only;
  await walk({ at: () => stepOf(load(file)), steps: STEP,
    run: async (at) => {
      await STEP[at](ctx);
      if (PAGED.includes(at)) log(`page: ${await writePage(file)}`);
    } });
  log(`seat calls ${ctx.spent.calls}, USD ${ctx.spent.usd.toFixed(2)}; `
    + `the order stands at ${stepOf(load(file))}`);
}

function pick(file, argv) {
  const choice = String(argv[0] ?? '').toLowerCase();
  if (!IDS.includes(choice)) throw new Error(`pick one of ${IDS.join(', ')}`);
  fileRecord(file, { artifact: 'app-pick', role: 'owner', kind: 'pick',
    pick: choice, words: opt(argv, 'words') });
}

export async function main(argv, log = console.log) {
  const [cmd, target, ...rest] = argv;
  if (!target) throw new Error('usage: app-look.mjs <command> <order.json>');
  const file = path.resolve(target);
  if (cmd === 'new') { newOrder(file); log(`order ${file}`); return; }
  if (cmd === 'run') return run(file, rest, log);
  if (cmd === 'pick') return pick(file, rest);
  const root = opt(rest, 'root') ?? ROOT;
  if (cmd === 'yes') return void sayYes(file, opt(rest, 'words'));
  if (cmd === 'apply') return void apply(file, root).forEach((f) => log(
    `applied ${f.file}`));
  if (cmd === 'restore') return restore(file, root);
  if (cmd === 'page') { log(await writePage(file)); return; }
  throw new Error(`unknown command ${cmd}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(() => process.exit(0), (e) => {
    console.error(e.message);
    process.exit(1);
  });
}
