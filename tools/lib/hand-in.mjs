// A piece made outside the program waits for its maker: one open row, on
// the clock, names the maker, the ruling's words whole and the command that
// hands the new piece in (LEDGER 5ef). The talk stays open until it comes.
import path from 'node:path';
import { ruledText } from './talk-state.mjs';

const quoted = (s) => (/^[\w./:=@-]+$/.test(s) ? s
  : `'${s.replaceAll("'", "'\\''")}'`);

/** The command this process was started with, to be run again. */
export const commandNow = () => ['node', ...process.execArgv
  .filter((a) => !a.startsWith('--test')),
path.relative(process.cwd(), process.argv[1] ?? ''),
...process.argv.slice(2)].map(quoted).join(' ');

/** What the row of a talk waiting on a hand-in says. */
export const handInWhy = (talk, maker, command = commandNow()) => `${
  talk.id} is held until ${maker} hands in a new piece on the manager's `
  + `ruling: "${ruledText(talk)}" Hand it in with: ${command}`;
