// One real preview run (a concept or a card) with stand-ins, in a process
// of its own that may really die at the nth file write under `dir`.
//   node --import tsx preview-kill-run.mjs <kind> <dir> <story> <nth>
// Every call of a seat or of the picture door is filed in calls.log.
import fs from 'node:fs';
import path from 'node:path';

const [kind, dir, story, nth = '0'] = process.argv.slice(2);
const log = path.join(dir, 'calls.log');
const append = fs.appendFileSync;
/** One call, filed; a picture asked for again under its take is the one
 * send the paid door collects, so it counts once. */
export const called = (what, work) => {
  const sends = path.join(dir, 'sends.log');
  if (work) {
    if (fs.existsSync(sends) && fs.readFileSync(sends, 'utf8')
      .split('\n').includes(work)) return;
    append(sends, `${work}\n`);
  }
  append(log, `${what}\n`);
};
let writes = 0;
for (const name of ['writeFileSync', 'renameSync', 'copyFileSync',
  'appendFileSync', 'mkdirSync', 'rmSync', 'unlinkSync']) {
  const real = fs[name];
  fs[name] = (...a) => {
    const to = String(name === 'renameSync' || name === 'copyFileSync'
      ? a[1] : a[0]);
    if (to.startsWith(dir) && to !== log) {
      writes += 1;
      if (writes === Number(nth)) process.exit(9);
      // or at the first write of a named file
      if (process.env.DIE_AT && to.includes(process.env.DIE_AT)) {
        process.exit(9);
      }
    }
    return real.apply(fs, a);
  };
}
// `SLOW_MS` holds each picture call, so two runs overlap
const row = await (await import(`./preview-kill-${kind}.mjs`))
  .default(dir, story, called);
fs.writeFileSync(path.join(dir, '..', `${path.basename(dir)}.out`),
  JSON.stringify({ outcome: row.outcome, reasons: row.reasons, writes }));
