// A piece made outside the program waits for its maker: one open row, on
// the clock, names the maker, the ruling's words whole and the command that
// hands the new piece in (LEDGER 5ef). The talk stays open until it comes.
// The command runs as copied, in a shell that holds nothing: it says where
// it runs from, the settings it reads and this Node. What follows it is a
// shell comment, so the rest of the row does it no harm.
import { ruledText } from './talk-state.mjs';

/** The settings a hand-in reads; none of them is a secret. */
const SETTINGS = ['MF_ORDER_FILE', 'MF_JOBS_ROOT', 'MF_SPEND_ROOT',
  'MF_USAGE_SERVICE', 'MF_RUN_BUDGET_USD'];

export const quoted = (s) => (/^[\w./:=@-]+$/.test(s) ? s
  : `'${String(s).replaceAll("'", "'\\''")}'`);

/** The command this process was started with, to be run again. */
export const commandNow = (known = {}, argv = process.argv.slice(1),
  from = process.cwd()) => ['cd', quoted(from), '&&',
  ...SETTINGS.map((k) => [k, process.env[k] || known[k]])
    .filter(([, v]) => v).map(([k, v]) => `${k}=${quoted(v)}`),
  quoted(process.execPath), ...[...process.execArgv
    .filter((a) => !a.startsWith('--test')),
  ...argv].map(quoted)].join(' ');

/** The command as a row ends with it. */
export const byCommand = (command = commandNow()) => `Hand it in with: ${
  command} #`;

/** What the row of a talk waiting on a hand-in says. */
export const handInWhy = (talk, maker, command) => `${talk.id} is held `
  + `until ${maker} hands in a new piece. ${byCommand(command)} the `
  + `manager's ruling: "${ruledText(talk)}"`;
