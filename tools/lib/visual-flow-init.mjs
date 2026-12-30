// Opens a website order (LEDGER 4lm, 4lu, 4lc): the intake gate, then
// the brand. A client job's brand is the signed intake's `brandSource`;
// our own site's comes from the stand-in's `--brand` / `--brand-file`.
// On a client job `--brand` and `--brand-file` are only a cross-check
// and are refused when they contradict the intake.
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { sourceShapeProblems } from './brand-source.mjs';
import { intakeFields } from './client-benchmarks.mjs';
<<<<<<< HEAD
import { intakeProblems, intakeRecord, typedProblems }
  from './intake-gate.mjs';
||||||| merged common ancestors
import { intakeProblems, intakeRecord } from './intake-gate.mjs';
=======
import { motionFromIntake } from './order-wiring.mjs';
import { intakeProblems, intakeRecord } from './intake-gate.mjs';
>>>>>>> origin/claude/w-fourth-join
import { withClientRecord } from './client-memory-hooks.mjs';
import {
  addSector, sectorProblem,
} from './reference-index.mjs';
import { rowFor } from './sector-bar.mjs';
import { CARD_MARK } from './card-path.mjs';
import { languageFlagProblems } from './scope-languages.mjs';
import { keepOrderFile } from './order-profile.mjs';

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2) + '\n');

/** The brand the options name (`--brand`, `--brand-file`), or null. */
function optionBrand(opts) {
  if (!opts.brand) return null;
  if (opts.brand === 'none') return { kind: 'none' };
  return opts['brand-file'] ? read(opts['brand-file'])
    : { kind: opts.brand };
}

/** Why the options contradict the signed intake's brand; [] if not. */
export function brandCrossProblems(fromIntake, fromOpts) {
  if (!fromOpts) return [];
  if (fromOpts.kind !== fromIntake.kind) {
    return [`--brand ${fromOpts.kind} contradicts the signed intake, `
      + `which says ${fromIntake.kind}`];
  }
  // a bare `--brand existing` names the kind only; a file must match
  const bare = Object.keys(fromOpts).length === 1;
  return bare || isDeepStrictEqual(fromOpts, fromIntake) ? []
    : ['--brand-file contradicts the signed intake\'s brand'];
}

/** The order's brand fields: the intake's, else the stand-in's. */
function brandOf(opts, signed) {
  const src = signed?.brandSource ?? optionBrand(opts);
  if (!src) return {};
  const bad = sourceShapeProblems(src);
  if (bad.length > 0) throw new Error(bad.join('; '));
  return { brand: src, guidelinesOrdered: opts.guidelines === 'yes',
    logoOrder: src.kind === 'none' ? { id: opts['logo-order']
      ?? 'logo-order-linked', status: 'waiting' } : undefined };
}

/** Why a signed intake is not for this client or order; [] if it is.
 * Shared by `init` and `reintake` so both hold the same comparison. */
export function intakeIdentityProblems(signed, client, orderId) {
  const bad = [];
  if (signed?.client !== client) {
    bad.push(`signed intake is for client ${signed?.client}, `
      + `not ${client}`);
  }
  if (signed?.order !== undefined && signed.order !== orderId) {
    bad.push(`signed intake is for order ${signed.order}, `
      + `not ${orderId}`);
  }
  return bad;
}

export function refuse(problems) {
  for (const b of problems) console.log(`REFUSED ${b}`);
  process.exitCode = 1;
}

/** The order `opts` open: `{ order }`, or `{ problems }` when refused.
 * Shared by `init` and `reintake` so both hold the same checks. */
export function openedOrder(opts) {
  const intake = { intake: opts.intake,
    standIn: opts['stand-in-brief'] ?? opts['stand-in'],
    job: opts.job ?? 'client' };
  const bad = [...typedProblems('intake', opts.intake),
    ...typedProblems('stand-in-brief', intake.standIn)];
  if (bad.length === 0) bad.push(...intakeProblems(intake));
  if (bad.length > 0) return { problems: bad };
  const signed = opts.intake ? read(opts.intake) : undefined;
  const lbad = languageFlagProblems(opts.languages, signed);
  if (lbad.length > 0) return { problems: lbad };
  // The order's sector is the signed intake's, asked first and never
  // guessed (LEDGER 4ph, 4pi); our own site names it (--sector). A new
  // sector is added to the list for this order, which waits for its
  // guidelines and references before makers start.
  // without --client / --order-id the order is the intake's own
  const client = opts.client ?? signed?.client ?? 'fictional';
  const orderId = opts['order-id'] ?? signed?.order ?? `${client}-site`;
  const who = signed ? intakeIdentityProblems(signed, client, orderId)
    : [];
  if (who.length > 0) return { problems: who };
  const sector = signed?.sector ?? opts.sector;
  const sectorNew = signed?.sectorNew === true;
  const sbad = sectorNew ? [] : sectorProblem(sector);
  if (sbad.length > 0) return { problems: sbad.map((b) => `order: ${b}`) };
  if (sectorNew) {
    addSector({ sector, words: signed.sectorWords,
      order: orderId });
  }
  const cross = signed ? brandCrossProblems(signed.brandSource,
    optionBrand(opts)) : [];
  if (cross.length > 0) return { problems: cross };
  const route = opts['concept-path'];
  if (route !== undefined && route !== CARD_MARK) {
    return { problems: [`order: unknown concept path ${route}`] };
  }
  const sectorRow = rowFor({ sector, sectorWords: signed?.sectorWords
    ?? opts['sector-words'] }) ?? undefined;
  return { order: { ...brandOf(opts, signed), sector,
    // the row of the sector bar the order reads (5af), recorded
    sectorRow,
    conceptPath: route,
    languages: opts.languages?.split(','),
    sectorWords: signed?.sectorWords ?? opts['sector-words'],
    sectorNew: sectorNew || undefined,
    client,
    signed: (opts.signed ?? '').split(',').filter(Boolean),
    orderId,
    payments: [], job: opts.job ?? 'client',
    scenario: signed?.scenario ?? opts.scenario ?? 'new',
    ownSite: opts.job === 'agency-only',
    standIn: opts['stand-in'] ? { file: opts['stand-in'],
      by: opts['stand-in-by'] } : undefined, orderVersion: Number(
      opts['order-version'] ?? 1), businessRead: opts.read ? {
      file: opts.read, version: 1,
      briefVersion: signed?.version, writtenBy: opts['read-by'],
      signedBy: opts['read-signed-by'] } : undefined, pictures: 0,
    intake: intakeRecord(intake), ...intakeFields(signed),
    ...motionFromIntake(signed, opts.job ?? 'client'),
    // An order on a signed intake is always held until a second seat
    // has restated the brief and the client confirmed it (read-back).
    // A stand-in brief has no signed intake, so it is exempt.
    ...(signed ? { readBackRequired: true } : {}),
    records: [], sent: [] } };
}

/** True when anything is recorded beyond init. Shared by `init`
 * (re-opening) and `reintake` so both hold the same test. */
export function orderBegan(order) {
  return (order.records ?? []).length > 0 || (order.pictures ?? 0) > 0
    || (order.sent ?? []).length > 0 || (order.payments ?? []).length > 0;
}

/** Keeps the order file at `file` beside it before it is re-opened. */
function keepSuperseded(file) {
  const dir = path.join(path.dirname(path.resolve(file)),
    'superseded-orders');
  fs.mkdirSync(dir, { recursive: true });
  const at = new Date().toISOString().replace(/[:.]/g, '-');
  const kept = path.join(dir, `${at}-${path.basename(file)}`);
  fs.copyFileSync(file, kept);
  return kept;
}

export function init(file, opts) {
  const r = openedOrder(opts);
  if (r.problems) return refuse(r.problems);
  let kept;
  if (fs.existsSync(file)) {
    let old;
    try { old = read(file); } catch {
      return refuse([`REFUSED-EXISTING-UNREADABLE: ${file} exists and `
        + 'cannot be read; it is not overwritten']);
    }
    if (orderBegan(old) || (old.intakeHistory ?? []).length > 0) {
      return refuse([`ORDER-EXISTS-RECORDED: ${file} already has `
        + 'records, pictures, sent, payments or intake history; init '
        + 'will not overwrite it']);
    }
    kept = keepSuperseded(file);
  }
  write(file, keepOrderFile(file, withClientRecord(r.order, file),
    { open: true }));
  if (kept) console.log(`old order kept as superseded: ${kept}`);
  console.log(`order opened: ${file}`);
}
