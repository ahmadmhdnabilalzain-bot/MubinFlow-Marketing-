// The answer to a row of the list of all jobs (a talk no road placed):
//   node tools/team-release.mjs "<matter>" --words "<answer>" [--by <seat>]
// The talk on the row's own file is opened with the words, and the row goes.
// `--close` takes away a row whose talk is on no file any more.
import 'tsx';
import { parseArgs } from 'node:util';
import { toolCommand } from './lib/hand-in.mjs';
import { closeLostRow, releaseTeamRow } from './lib/talk-release.mjs';

const { values, positionals } = parseArgs({ allowPositionals: true,
  options: { words: { type: 'string' }, by: { type: 'string' },
    close: { type: 'boolean' } } });
const [matter] = positionals;
const fail = (why) => {
  console.error(why);
  process.exitCode = 1;
};

/** What the person is told where the row stayed. */
const STAYED = {
  none: () => `no row ${matter} on the list of all jobs`,
  gate: () => 'a gate holds this: no words open it; it closes when the gate '
    + 'passes. Run the command the row names.',
  ruled: () => 'nothing to open: the ruling is being acted on; this closes '
    + 'by itself when the work is confirmed.\nIf nobody acts, run the road '
    + 'that owns the talk; unanswered, the row goes to the operations '
    + 'manager after a business day.',
  lost: () => `nothing was opened for ${matter}: the row stays. Its talk `
    + 'file is gone or holds no such talk; restore the file the row names '
    + `(talkFile) and repeat, or close the row.\nTo close it: ${
      toolCommand(['tools/team-release.mjs', matter, '--close'])}`,
};

if (matter && values.close) {
  if (closeLostRow(matter)) console.log(`closed ${matter}`);
  else fail(`${matter} has no row whose talk is lost: nothing was closed`);
} else if (!matter || !values.words?.trim()) {
  fail("name the row and give --words '<answer>'");
} else {
  const got = releaseTeamRow(matter, values.words,
    values.by ?? 'account-manager');
  if (got === 'opened') console.log(`released ${matter}`);
  else fail(STAYED[got]());
}
