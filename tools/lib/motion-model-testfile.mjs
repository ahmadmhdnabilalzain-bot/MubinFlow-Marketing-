// Tests only: a model as the road files it, its record beside it and its
// paid mesh call on a job's usage record, under a temporary jobs root.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MESH } from './asset-3d/photo-model.mjs';
import { MODEL_PATH, recordFile } from './motion-model.mjs';
import { jobDir, USAGE_FILE } from './usage.mjs';

export function fileTestModel(glb) {
  const root = process.env.MF_JOBS_ROOT
    ?? fs.mkdtempSync(path.join(os.tmpdir(), 'jobs-'));
  process.env.MF_JOBS_ROOT = root;
  const job = 'INT-model';
  const call = crypto.randomUUID();
  fs.mkdirSync(jobDir(root, job), { recursive: true });
  fs.appendFileSync(path.join(jobDir(root, job), USAGE_FILE),
    `${JSON.stringify({ job, callId: call, model: MESH, outcome: 'ok' })}\n`);
  fs.writeFileSync(recordFile(glb), JSON.stringify({ madeBy: MODEL_PATH,
    source: 's', model: MESH, prompt: 'p', licence: { route: 'fal' },
    job, call, sha256: crypto.createHash('sha256')
      .update(fs.readFileSync(glb)).digest('hex') }));
}
