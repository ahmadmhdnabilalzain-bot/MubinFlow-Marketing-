// `screens <order.json> --dir <folder>`: files the product screens in a
// folder (its screens.json names them) on the order's signed intake, as
// uploads, so the card sheet's "Real assets on file" and the preview
// find them. No model call. Logged in the job's history like `material`.
import fs from 'node:fs';
import path from 'node:path';
import { logEvent, openMakeHost, refuse } from './make-util.mjs';

const IMAGE = /^[a-z0-9-]+\.(png|jpe?g|webp)$/;
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** The upload entries of a screens folder, or why it cannot be filed.
 * `ref` is relative to the working directory: the repository root. */
export function screenUploads(dir, at) {
  let rows;
  try { rows = readJson(path.join(dir, 'screens.json')); } catch (e) {
    return { why: [`screens: no readable screens.json: ${
      e.message.slice(0, 100)}`] };
  }
  if (!Array.isArray(rows) || rows.length === 0) {
    return { why: ['screens: screens.json lists no screen'] };
  }
  const why = [];
  const uploads = rows.map((r) => {
    const name = String(r.file ?? '');
    const ref = path.relative(process.cwd(), path.resolve(dir, name));
    if (!IMAGE.test(name) || !fs.existsSync(ref)) {
      why.push(`screens: no picture file "${name}" in the folder`);
    }
    if (!r.title || !r.shows || !r.label) {
      why.push(`screens: ${name} needs a title, what it shows and a label`);
    }
    return { name, ref, read: true,
      summary: `${r.title}: ${r.shows} ${r.label}.`, at };
  });
  return why.length > 0 ? { why } : { uploads };
}

/** The entries not yet on the intake (by file path). */
const newOnes = (intake, uploads) => uploads.filter((u) =>
  !(intake.uploads ?? []).some((x) => x.ref === u.ref));

export async function screensCommand(file, opts, deps) {
  const order = deps.read(file);
  if (order.intake?.kind !== 'chat') {
    return refuse(['screens: the order has no signed intake']);
  }
  if (typeof opts.dir !== 'string') {
    return refuse(['screens needs --dir <folder with screens.json>']);
  }
  const got = screenUploads(opts.dir, new Date().toISOString());
  if (got.why) return refuse(got.why);
  const intake = readJson(order.intake.file);
  const add = newOnes(intake, got.uploads);
  if (add.length === 0) return refuse(['screens: all are already filed']);
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'agent', id: 'lead' }, 'order-file',
      undefined, `screens-${path.basename(opts.dir)}`, `${add.length} `
      + `product screens filed from ${path.relative(process.cwd(),
        path.resolve(opts.dir))}`);
    deps.write(order.intake.file, { ...intake,
      uploads: [...(intake.uploads ?? []), ...add] });
  } finally { await w.close(); }
  console.log(`SCREENS ${add.length}: ${add.map((u) => u.name).join(', ')}`);
}
