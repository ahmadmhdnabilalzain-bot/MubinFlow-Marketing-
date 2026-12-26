// The answer to a row of the list of all jobs (a talk no road placed):
//   node tools/team-release.mjs "<matter>" --words "<answer>" [--by <seat>]
// The talk on the row's own file is opened with the words, and the row goes.
import { parseArgs } from 'node:util';
import { releaseTeamRow } from './lib/talk-release.mjs';

const { values, positionals } = parseArgs({ allowPositionals: true,
  options: { words: { type: 'string' }, by: { type: 'string' } } });
const [matter] = positionals;
const fail = (why) => {
  console.error(why);
  process.exitCode = 1;
};
if (!matter || !values.words?.trim()) {
  fail("name the row and give --words '<answer>'");
} else {
  const got = releaseTeamRow(matter, values.words,
    values.by ?? 'account-manager');
  if (got === 'none') fail(`no row ${matter} on the list of all jobs`);
  else if (got === 'shut') {
    fail(`nothing was opened for ${matter}: the row stays. Its talk file `
      + 'is gone or holds no such held talk; run again the road that owns '
      + 'the talk, or restore the file the row names (talkFile) and repeat.');
  } else console.log(`released ${matter}`);
}
