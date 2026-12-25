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
    'if (await mendHalf(i) === "lost") return EMPTY;\n    const left',
    'await mendHalf(i);\n    const left'],
  ['counts a staged release as live', 'src/adapters/vercel.ts',
    'return s !== "STAGED";', 'return true;'],
];
// One for each mend of the launch: [name, file, from, to].
const R = 'src/switch/releases.ts', O = 'src/launch/over.ts';
const V = 'src/adapters/vercel.ts', N = 'src/adapters/netlify.ts';
const E = 'src/switch/engine.ts';
const NONE = '{ pages: [], redirects: [] }';
const SWITCH = FAULTS.length;
FAULTS.push(
  ['a settle reads only the marker, on releases', R,
    'p.checks ? await checked(i, p.mark, p.checks) : [UNCHECKABLE]',
    `await checked(i, p.mark, ${NONE})`],
  ['a settle reads only the marker, on files', E,
    'await faults(i, f, i.state.checks)',
    `await liveFaults(i.http, base(i), f.id, ${NONE}, i.random)`],
  ['e a release of theirs on top is taken down',
    'src/adapters/releases.ts', 'if (!(now === id ||',
    'if (false && !(now === id ||'],
  ['d an unchecked old record is called live', E,
    ': [UNCHECKABLE];', ': [];'],
  ['b a failed way back is forgotten', R,
    'const why = "why" in back ? back.why : "";',
    'delete i.state.pending; const why = "why" in back ? back.why : "";'],
  ['b a restored release still says it was not', O,
    'if ((out.code === "put-back"', 'if ((false'],
  ['b an asked way back drops the record first', R,
    'try {\n    await i.adapter.rollback(',
    'delete i.state.live;\n  try {\n    await i.adapter.rollback('],
  ['c a stopped way back is not known as ours', 'src/switch/back.ts',
    'if (ourWay) return', 'if (false) return'],
  ['d a record with no way back is acted on', O,
    'if (s.live && !kept(s)) {', 'if (false) {'],
  ['e netlify: no upper time', N,
    '&& Date.parse(str(d["published_at"])) <= end)', ')'],
  ['e vercel: no upper time', V,
    '&& Number(d["ready"] ?? 0) <= end', ''],
  ['f vercel: builds with automatic domains off', V,
    '["autoAssignCustomDomains"] === false', '["never"] === false'],
  ['g vercel: their promote is not read', V,
    'const chosen = to &&', 'const chosen = false && to &&'],
  ['g netlify: their publish is not read', N,
    'return (await deploys())\n', 'return [...[]]\n'],
  ['h a failed build goes up after a way back', O,
    's.failed = { ...s.failed, n: MOST };', ''],
);
const TESTS = ['tests/switch', 'tests/switch-faults', 'tests/switch-kill',
  'tests/release-kill', 'tests/launch-switch', 'tests/switch-forms',
  'tests/release-meanwhile', 'tests/mend-orders', 'tests/mend-disk',
  'tests/mend-releases'];
// the tests of the mends, the only ones run for a fault of a mend
const MENDS = ['tests/mend-hosted', 'tests/mend-client-acts',
  'tests/mend-files', 'tests/launch-kill'];

const FAILED = /^ FAIL +tests\/(mend-(hosted|client|files)|launch-kill)/;
let survived = 0;
// `node scripts/plant-faults.mjs mends`: only the faults of the mends
const chosen = process.argv[2] === 'mends' ? FAULTS.slice(SWITCH) : FAULTS;
for (const [name, file, from, to] of chosen) {
  const tests = FAULTS.findIndex((f) => f[0] === name) < SWITCH
    ? TESTS : MENDS;
  const was = fs.readFileSync(file, 'utf8');
  if (!was.includes(from)) throw new Error(`no place for: ${name}`);
  fs.writeFileSync(file, was.replace(from, to));
  try {
    const run = spawnSync('npx', ['vitest', 'run', ...tests],
      { encoding: 'utf8', timeout: 600_000 });
    const said = /Tests\s+(.*)/.exec(run.stdout)?.[1] ?? 'no result';
    const caught = run.status !== 0;
    if (!caught) survived += 1;
    process.stdout.write(`${caught ? 'caught ' : 'SURVIVED'} ${name}: ${
      said.replace(/\u001b\[[0-9;]*m/g, '')}\n`);
    // which of the tests of the mends failed, by name
    const all = (run.stdout + run.stderr)
      .replace(/\u001b\[[0-9;]*m/g, '').split('\n');
    for (const line of all.filter((l) => FAILED.test(l))) {
      process.stdout.write(`    ${line.trim()}\n`);
    }
  } finally { fs.writeFileSync(file, was); }
}
process.stdout.write(`${chosen.length} planted, ${survived} survived\n`);
process.exit(survived ? 1 : 0);
