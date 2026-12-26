// The answer to a row of the list of all jobs (a talk no road placed):
//   node tools/team-release.mjs "<matter>" --words "<answer>" [--by <seat>]
// The talk on the row's own file is opened with the words, and the row goes.
import { parseArgs } from 'node:util';
import { releaseTeamRow } from './lib/talk-release.mjs';

const { values, positionals } = parseArgs({ allowPositionals: true,
  options: { words: { type: 'string' }, by: { type: 'string' } } });
const [matter] = positionals;
if (!matter || !values.words?.trim()) {
  console.error('name the row and give --words "<answer>"');
  process.exitCode = 1;
} else if (!releaseTeamRow(matter, values.words,
  values.by ?? 'account-manager')) {
  console.error(`no row ${matter} on the list of all jobs`);
  process.exitCode = 1;
} else console.log(`released ${matter}`);
