// The live second-agent review of one order's live-3D plan, as one
// command (the owner opened every review of mubinflow-ae-site alone):
//   node --import tsx tools/interaction-review.mjs <order.json>
// The plan is made, or its held draft read back from disk, then scored by
// the second agent and adjusted. A lift not on file keeps it held.
import 'tsx';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { inStep, orderIdOf } from './lib/generation-lift.mjs';
import { interactionStep, PLAN_DOC } from './lib/website-interaction.mjs';

export async function reviewOrder(file, deps = {}) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const dir = path.dirname(path.resolve(file));
  return inStep({ order: orderIdOf(order, file), artifact: 'website-build',
    runsDir: path.join(dir, 'lifts') }, () => interactionStep({ order, file,
    jobNumber: order.jobNumber ?? 'INT-interaction' }, { live: true,
    ...deps }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file] = process.argv.slice(2);
  if (!file) throw new Error('usage: interaction-review <order.json>');
  const got = await reviewOrder(file);
  console.log(got.ok ? `FINAL ${path.join(path.dirname(file), PLAN_DOC)}`
    : `${got.code}: ${got.message}`);
  if (!got.ok) process.exitCode = 1;
}
