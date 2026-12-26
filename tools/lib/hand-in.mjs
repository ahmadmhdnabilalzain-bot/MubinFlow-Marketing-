// A piece made outside the program waits for its maker: one open row, on
// the clock, names the maker, the ruling's words whole and the command that
// hands the new piece in (LEDGER 5ef). The talk stays open until it comes.
// The command runs as copied, in a shell that holds nothing: it says where
// it runs from, the settings it reads and this Node. What follows it is a
// shell comment, so the rest of the row does it no harm.
import { fileURLToPath } from 'node:url';
import { ruledText } from './talk-state.mjs';

const REPO = fileURLToPath(new URL('../..', import.meta.url));

/** The settings a hand-in reads; none of them is a secret. */
const SETTINGS = ['MF_ORDER_FILE', 'MF_JOBS_ROOT', 'MF_SPEND_ROOT',
  'MF_USAGE_SERVICE', 'MF_RUN_BUDGET_USD'];

const quoted = (s) => (/^[\w./:=@-]+$/.test(s) ? s
  : `'${String(s).replaceAll("'", "'\\''")}'`);

/** One line that runs `words` under this Node from `cwd`, with the
 * settings that are set: every printed command is written here. */
const line = (cwd, words, known = {}) => ['cd', quoted(cwd), '&&',
  ...SETTINGS.map((k) => [k, process.env[k] || known[k]])
    .filter(([, v]) => v).map(([k, v]) => `${k}=${quoted(v)}`),
  ...[process.execPath, ...words].map(quoted)].join(' ');

/** The command this process was started with, to be run again. */
export const commandNow = (known = {}) => line(process.cwd(), [...process
  .execArgv.filter((a) => !a.startsWith('--test')),
...process.argv.slice(1)], known);

/** A tool of the repository, run from its root, wherever one stands. */
export const toolCommand = (args) => line(REPO,
  ['--import', 'tsx', ...args]);

/** The command as a row ends with it. */
export const byCommand = (command = commandNow()) => `Hand it in with: ${
  command} #`;

/** What the row of a talk waiting on a hand-in says. */
export const handInWhy = (talk, maker, command) => `${talk.id} is held `
  + `until ${maker} hands in a new piece. ${byCommand(command)} the `
  + `manager's ruling: "${ruledText(talk)}"`;
