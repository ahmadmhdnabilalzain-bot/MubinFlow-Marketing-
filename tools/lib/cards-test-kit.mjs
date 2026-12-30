// Shared set-up of the card path's tests: the stored own-site order and
// a made-up order of another business (the path is never special to one
// order), both read from files, never invented inline.
import { LIVE } from './website-order.mjs';
import './sector-bar-testkit.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { plantScreens } from './planted-screens.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), '..', '..');
export const MODELS = { cd: 'claude-opus-5-6', sonnet: 'claude-sonnet-5-6' };

const temps = [];
process.on('exit', () => {
  for (const d of temps) fs.rmSync(d, { recursive: true, force: true });
});

/** A test's temporary folder, removed when the process ends, whether the
 * tests passed or not. Never for a command's own output. */
export function tempDir(prefix) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  temps.push(dir);
  return dir;
}

/** The stored own-site order, read from the repository root. */
export function ownOrder() {
  process.chdir(ROOT);
  return plantScreens(JSON.parse(fs.readFileSync(path.join(ROOT,
    `${LIVE}/order.json`), 'utf8')));
}

/** A made-up order of three live products and its own colours, patterns
 * and fresh-eyes words, with a client brief on disk. */
export function otherOrder() {
  const dir = tempDir('cards-other-');
  const brief = path.join(dir, 'client-brief.json');
  fs.writeFileSync(brief, JSON.stringify({ body: { offerAndSalesProcess: {
    heroStock: ['Acme - Dental', 'Acme - Optics', 'Acme - Physio'].map(
      (product) => ({ product, inStock: true })) },
  snapshot: { business: 'Acme runs clinics across Dubai. It sells '
    + 'booking software to clinics.' },
  customers: { idealCustomerWho: 'Clinic owners in the UAE.' } } }));
  return { orderId: 'acme-clinics', client: 'acme-clinics', job: 'other',
    names: { en: 'Acme' }, sector: 'health',
    records: [{ artifact: 'client-brief', files: [brief] }],
    brand: { kind: 'existing', logo: { file: 'acme.svg' }, colours: [
      { hex: '0B2B26' }, { hex: 'F2EFE6' }, { hex: 'C9B27C' }],
    tone: [{ note: 'Warm and clinical, never cold.' }] },
    sectorPatterns: { names: ['suite-first', 'proof-wall'] },
    freshEyes: { sector: ['clinic', 'health'], offer: ['booking',
      'software'] } };
}

/** The own-site order as it stood before its concept was written: a test
 * of the card path starts there, however far the live order has gone. */
export function beforeConcept(order) {
  const early = (a) => ['assessment-website', 'council-record',
    'client-brief'].includes(a);
  const keep = (rows) => (rows ?? []).filter((r) => early(r.artifact));
  const { waits, arabicHeadlines, ownerPick, ...rest } = order;
  return { ...rest, signed: (order.signed ?? []).filter(early),
    records: keep(order.records), approvals: keep(order.approvals),
    awaiting: keep(order.awaiting) };
}

/** A new jobs root: where a test's card read files its talks. */
export const jobsRoot = () => fs.mkdtempSync(path.join(os.tmpdir(),
  'card-jobs-'));
