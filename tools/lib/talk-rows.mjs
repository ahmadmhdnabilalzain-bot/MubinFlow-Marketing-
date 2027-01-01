// The talk rows a planted ruling is run on: every ruled channel of the
// tools road, and the cases for ruled talks no channel probe goes through.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';

export const ROOT = new URL('../..', import.meta.url).pathname;
const RUN = path.join(ROOT, 'tools/talk-probes/plant-run.mjs');
const CASES = ['approval-seats', 'arabic-gate', 'hand-over', 'talk-shelf',
  'carried', 'brief-arabic', 'preview', 'field-repair', 'ideas',
  'used', 'app-judging', 'copy-command'].map((n) => `ruled-${n}`);

export const rows = () => [...JSON.parse(fs.readFileSync(path.join(ROOT,
  'org/talk-channels.json'), 'utf8')).channels
  .filter((r) => r.road === 'tools' && r.built && r.rounds !== 0)
  .map((r) => r.id), ...CASES];

/** One row under one plant, in a process of its own. */
export const planted = (id, mode) => new Promise((done) => execFile(
  process.execPath, ['--import', 'tsx', RUN, id], { cwd: ROOT,
    timeout: 600000, maxBuffer: 2 ** 26,
    // a jobs folder as every real run has: a talk of no job rows there
    env: { ...process.env, NODE_TEST_CONTEXT: undefined, TALK_PLANT: mode,
      MF_JOBS_ROOT: fs.mkdtempSync(
      path.join(os.tmpdir(), 'jobs-')) } }, (e, out) => {
    const line = /^PLANT (.*)$/m.exec(out ?? '')?.[1];
    done({ id, ...(line ? JSON.parse(line)
      : { ruled: 0, files: [], error: String(e) }) });
  }));
