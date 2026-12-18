// A floor verdict for tests of the flow tools (LEDGER 4mg): made by the
// contract's own comparison (packages/marketing/tests/marketing/
// floor-kit.ts), through tsx, never by a second copy of the rule.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');

/** Writes a verdict file and returns its path. `o`: { job, kind,
 * subject, round, ours } as `verdictOf` takes them. */
export function verdictFile(dir, name, o) {
  const f = path.join(dir, name);
  const kit = path.join(root, 'packages/marketing/tests/marketing/'
    + 'floor-kit.ts');
  const code = `import('${kit}').then((m) => process.stdout.write(`
    + `JSON.stringify(m.verdictOf(${JSON.stringify({ job: 'INT-floor',
      ...o })}))))`;
  const r = spawnSync(process.execPath, ['--import', 'tsx', '-e', code],
    { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  fs.writeFileSync(f, r.stdout);
  return f;
}

/** A date after the cut of old verdicts (LEDGER 4op): a verdict made
 * before it, or undated, does not count. */
export const FRESH = '2026-12-18T09:00:00.000Z';

/** A passing row, as the flow keeps it on an order. */
export const passRow = (kind, subject) => ({ kind, subject, round: 1,
  outcome: 'pass', at: FRESH });

// The floor beside the whole reference list (LEDGER 4nt), for tests.
import {
  aspectsOf, POINT, referencesOf,
} from './visual-floor.mjs';

/** A passing row of the whole list, as the flow keeps it on an order:
 * it names every reference of the kind. */
export const passVisualRow = (kind, subject, version = 'v1') => ({
  kind, subject, version, outcome: 'pass', notSeen: [], at: FRESH,
  cd: { pass: true },
  ours: Object.fromEntries(Object.values(POINT).map((c) => [c, 9])),
  aspects: Object.fromEntries(aspectsOf(kind).filter((a) => !POINT[a])
    .map((a) => [a, { ours: 9, refs: Object.fromEntries(
      referencesOf(kind).map((id) => [id, 6])) }])),
  references: referencesOf(kind).map((id) => ({ id })) });

/** Writes an evidence file giving every reference of `kinds` a
 * picture, points MF_VISUAL_EVIDENCE at it, and returns its path. */
export function evidenceFile(dir, kinds, skip = []) {
  const refs = {};
  for (const k of kinds) {
    for (const id of referencesOf(k)) {
      if (skip.includes(id)) continue;
      refs[id] = { pictures: ['capture.png'], aspects: Object.fromEntries(
        aspectsOf(k).map((a) => [a, { pictures: ['x.png'] }])) };
    }
  }
  const f = path.join(dir, 'visual-evidence.json');
  fs.writeFileSync(f, JSON.stringify({ references: refs }));
  process.env.MF_VISUAL_EVIDENCE = f;
  return f;
}

/** A verdict file beside the whole list, made by the contract's own
 * comparison through tsx (marketing's floor-kit `visualVerdictOf`). `o`:
 * { kind, subject, version, ours, floor?, skip? }; every reference of
 * the kind has a picture except those in `skip`. */
export function visualVerdictFile(dir, name, o) {
  const f = path.join(dir, name);
  const kit = path.join(root, 'packages/marketing/tests/marketing/'
    + 'floor-kit.ts');
  const code = `import('${kit}').then((m) => { const e = `
    + `m.evidenceOf('${o.kind}'); for (const s of ${JSON.stringify(
      o.skip ?? [])}) delete e[s]; process.stdout.write(JSON.stringify(`
    + `m.visualVerdictOf({ client: 'rimal-cafe', evidence: e, ...${
      JSON.stringify(o)} })));});`;
  const r = spawnSync(process.execPath, ['--import', 'tsx', '-e', code],
    { cwd: root, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  const v = JSON.parse(r.stdout);
  delete v.client;
  fs.writeFileSync(f, JSON.stringify(v));
  return f;
}
