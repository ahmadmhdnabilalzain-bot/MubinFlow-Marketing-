// Stages a picture for the owner only with a passing verdict beside the
// whole reference list (LEDGER 4nt: "nothing visual is shown to the
// owner without a passing verdict; this holds for the lead too").
//   node --import tsx tools/owner-show.mjs <file> --verdict <path>
//     [--out <dir>] [--sector <id> | --order <order.json>]
// The verdict (tools/floor-all.mjs writes it) must be valid, of this
// very file (its version is the file's bytes), passing, and cover every
// reference of its kind that has pictures now. Then the file is copied
// to the staging folder (default owner-show/, not committed); otherwise
// nothing is staged and the exit code is 1.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureReferences } from './lib/ensure-references.mjs';
import {
  evidenceNow, pictureVersion, visualShownProblems,
} from './lib/visual-floor.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');

/** What the owner is shown: the verdict's piece, this file's version and
 * the job's sector (LEDGER 4oq), so the floor judges by it. */
export const ownerWant = (v, file, sector) => ({ kind: v.kind,
  subject: v.subject, version: pictureVersion(file), sector });

/** The sector of a show: --sector, else the order's. */
export const ownerSector = (sector, order) => sector ?? order?.sector;

/** Why this file may not be staged for the owner with this verdict. */
export async function ownerShowProblems(file, verdictFile,
  evidence = evidenceNow(), sector = undefined) {
  if (!file || !fs.existsSync(file)) return [`no such picture: ${file}`];
  if (!verdictFile || !fs.existsSync(verdictFile)) {
    return ['floor of the whole list: no verdict given (--verdict); '
      + 'nothing is shown to the owner without a passing one'];
  }
  const c = await import('../packages/contract/src/index.ts');
  const v = JSON.parse(fs.readFileSync(verdictFile, 'utf8'));
  const ok = c.MarketingVisualVerdict.safeParse(v);
  if (!ok.success) {
    return ok.error.issues.map((i) => `floor of the whole list: `
      + `${i.message}`);
  }
  return visualShownProblems([v], ownerWant(v, file, sector), evidence,
    'shown to the owner');
}

export async function ownerShow(argv) {
  const [file, ...rest] = argv;
  await ensureReferences({ evidence: true });
  const opt = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1]
    : undefined);
  const order = opt('--order')
    ? JSON.parse(fs.readFileSync(opt('--order'), 'utf8')) : undefined;
  const bad = await ownerShowProblems(file, opt('--verdict'),
    undefined, ownerSector(opt('--sector'), order));
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return null;
  }
  const dir = path.resolve(opt('--out') ?? path.join(root, 'owner-show'));
  fs.mkdirSync(dir, { recursive: true });
  const to = path.join(dir, path.basename(file));
  fs.copyFileSync(file, to);
  console.log(`STAGED ${to}`);
  return to;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  ownerShow(process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 2;
  });
}
