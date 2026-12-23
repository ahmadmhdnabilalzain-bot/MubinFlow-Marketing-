// Plants one fault for each numbered point of the switch brief and runs
// the tests: every one must fail. The files are restored afterwards.
// Run from packages/site-deploy: node scripts/plant-faults.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const FAULTS = [
  ['1 writes outside our folder', 'src/switch/folder.ts',
    'await put(MARKER,', "await r.ops.write(at(r, 'index.html'), "
    + 'new Uint8Array());\n  await put(MARKER,'],
  ['2 switches without proof', 'src/switch/prepare.ts',
    'if (bad) return { why: bad };', ''],
  ['3 writes over their file from an old read', 'src/switch/write.ts',
    'if (await moved()) return false;\n    if (r.ops.replace)',
    'if (r.ops.replace)'],
  ['3 drops their lines when switching', 'src/switch/block.ts',
    'new Uint8Array([...write(block), ...rest]);',
    'new Uint8Array([...write(block)]);'],
  ['4 goes back to the kept copy, not to their file of now',
    'src/switch/write.ts', 'if (broke) {', 'if (before) {'],
  ['5 does not mend its own half write', 'src/switch/write.ts',
    'try { await restore(i.site, before); } catch { return "lost"; }', ''],
  ['6 clears a folder that is not ours', 'src/switch/prepare.ts',
    'if (stay.includes(f.name) || !await ours(i.site, f)) continue;',
    'if (stay.includes(f.name)) continue;'],
  ['7 writes into a folder that was there', 'src/switch/folder.ts',
    'await put(MARKER,', "await r.ops.write(at(r, 'img/logo.png'), "
    + 'new Uint8Array([1]));\n  await put(MARKER,'],
  ['releases: takes theirs off production', 'src/adapters/releases.ts',
    'if (!(now === id ||', 'if (false && !(now === id ||'],
  ['releases: goes over a newer release', 'src/switch/releases.ts',
    'if (await host.current() !== before) {', 'if (false) {'],
  ['redirects: takes a form their rules redirect', 'src/switch/block.ts',
    'const skip = aside.length ? [', 'const skip = 0 ? ['],
  ['releases: stays over theirs in silence', 'src/switch/releases.ts',
    'if (meanwhile.length) return', 'if (false) return'],
  ['releases: forgets the release before', 'src/switch/releases.ts',
    'i.state.live = kept(i.state.live, ours.before);',
    'delete i.state.live;'],
  ['takes over a release on no record', 'src/switch/record.ts',
    '|| blockText(seen.bytes!, name) !== rec.block', ''],
  ['launches without approval', 'src/launch/elsewhere.ts',
    'if (i.approved?.fingerprint !== fingerprint) return stop(',
    'if (false) return stop('],
  ['publishes past a file it emptied', 'src/switch/engine.ts',
    'if (await mendHalf(i) === "lost") return EMPTY;\n    const seen',
    'await mendHalf(i);\n    const seen'],
  ['counts a staged release as live', 'src/adapters/vercel.ts',
    'return s !== "STAGED";', 'return true;'],
];
const TESTS = ['tests/switch', 'tests/switch-faults', 'tests/switch-kill',
  'tests/release-kill', 'tests/launch-switch', 'tests/switch-forms',
  'tests/release-meanwhile', 'tests/mend-orders', 'tests/mend-disk',
  'tests/mend-releases'];

let survived = 0;
for (const [name, file, from, to] of FAULTS) {
  const was = fs.readFileSync(file, 'utf8');
  if (!was.includes(from)) throw new Error(`no place for: ${name}`);
  fs.writeFileSync(file, was.replace(from, to));
  try {
    const run = spawnSync('npx', ['vitest', 'run', ...TESTS],
      { encoding: 'utf8', timeout: 600_000 });
    const said = /Tests\s+(.*)/.exec(run.stdout)?.[1] ?? 'no result';
    const caught = run.status !== 0;
    if (!caught) survived += 1;
    process.stdout.write(`${caught ? 'caught ' : 'SURVIVED'} ${name}: ${
      said.replace(/\u001b\[[0-9;]*m/g, '')}\n`);
  } finally { fs.writeFileSync(file, was); }
}
process.stdout.write(`${FAULTS.length} planted, ${survived} survived\n`);
process.exit(survived ? 1 : 0);
