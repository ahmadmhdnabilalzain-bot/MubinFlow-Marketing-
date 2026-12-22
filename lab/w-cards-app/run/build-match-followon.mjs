// Live rehearsal (4kg): the real command, checks and browser capture on a
// scratch order in $S (build/, builds/j-rehearsal/); no model call. Run
// from the repository root: S=<dir> node --import tsx <this file>
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const S = process.env.S;
const lib = (f) => import(pathToFileURL(path.resolve('tools/lib', f)).href);
const { buildMatchCommand } = await lib('build-match-command.mjs');
const { fileSha } = await lib('build-folder.mjs');
const { releaseProblems } = await lib('build-match.mjs');
const file = path.join(S, 'order.json');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 1));
const picture = path.join(S, 'approved.png');
fs.writeFileSync(picture, 'stand-in approved picture');
const brief = path.join(S, 'brief.md');
fs.writeFileSync(brief, '# scratch brief');
fs.rmSync(file, { force: true });
spawnSync(process.execPath, ['--import', 'tsx', 'tools/visual-flow.mjs',
  'init', file, '--job', 'agency-only', '--stand-in', brief, '--sector',
  'consultancy', '--client', 'ownsite'], { stdio: 'inherit' });
write(file, { ...read(file), judgeBy: 'owner', records: [{
  artifact: 'website-build', buildDir: 'build', version: 1,
  finished: 'rehearsal-1' }], keptPreviews: [{ concept: 'c-1',
  image: picture, sha256: fileSha(picture) }] });

const copy = path.join(S, 'builds', 'j-rehearsal');
const say = (label) => {
  const bad = releaseProblems(read(file), file, { copy });
  console.log(`${label} -> ${bad.length
    ? `REFUSED ${bad.join('; ')}` : 'ok'}`);
};
const run = (version) => buildMatchCommand(file, { version, by: 'Rehearsal',
  verdict: 'match', 'job-number': 'J-REHEARSAL' }, { read, write });

say('release before any approval');
await run('2');
await run('1');
const [entry] = read(file).buildMatch;
console.log(`record ${entry.record}\nseen ${JSON.stringify(entry.seen)}`);
write(file, { ...read(file), approved: { version: 1 } });
say('release after approval');
fs.writeFileSync(path.join(S, 'build', 'late.css'), 'body{}');
say('release after the folder changed');
fs.rmSync(path.join(S, 'build', 'late.css'));
fs.writeFileSync(path.join(copy, 'late.css'), 'body{}');
say('release with a changed app copy');
const shots = path.join(S, 'docs', 'build-match');
for (const f of fs.readdirSync(shots)) {
  console.log(`captured ${f} ${fs.statSync(path.join(shots, f)).size} bytes`);
}
process.exitCode = 0;
