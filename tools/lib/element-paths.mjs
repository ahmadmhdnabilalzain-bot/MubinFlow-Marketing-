// The approved made-by path of each kind (LEDGER 4tn) and the proof of
// its paid steps. A record that follows another path, or whose paid
// step has no matching usage.jsonl line, is refused.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');

/** One line of a usage file: the real file, or a test's stand-in. */
export function usageLine(file, line) {
  const f = path.isAbsolute(file) ? file : path.join(ROOT, file);
  if (!fs.existsSync(f)) return null;
  const text = fs.readFileSync(f, 'utf8').split('\n')[line - 1];
  try { return text ? JSON.parse(text) : null; } catch { return null; }
}

const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Problems with the made-by path of a record. */
export function pathProblems(r, kind) {
  const at = `record ${r?.id ?? '?'}`;
  if (!Array.isArray(r.path) || r.path.length === 0) {
    return [`${at}: no made-by path (4tn)`];
  }
  if (!kind.approvedMadeBy.some((p) => same(p, r.path))) {
    return [`${at}: path ${r.path.join(' > ')} is not approved for `
      + `${kind.id} (needs ${kind.approvedMadeBy.map((p) => p.join(' > '))
        .join(' or ')})`];
  }
  return [];
}

/** Problems with the proof of the paid steps of a record. */
export function usageProblems(r, steps, read = usageLine) {
  const p = [], at = `record ${r?.id ?? '?'}`;
  for (const s of r.path ?? []) {
    if (!steps[s]?.paid) continue;
    const proof = (r.proof ?? []).find((x) => x.step === s);
    if (!proof) {
      p.push(`${at}: paid step ${s} has no usage proof`);
      continue;
    }
    const row = read(proof.file, proof.line);
    if (!row) {
      p.push(`${at}: ${s}: no usage line ${proof.file}:${proof.line}`);
      continue;
    }
    if (row.job !== proof.job || row.model !== proof.model) {
      p.push(`${at}: ${s}: the usage line is another job or model`);
    }
    if (!new RegExp(steps[s].models ?? '.', 'i').test(String(row.model))) {
      p.push(`${at}: ${s}: model ${row.model} is not an approved model`);
    }
    if (typeof row.costUsd === 'number' && proof.costUsd !== row.costUsd) {
      p.push(`${at}: ${s}: cost differs from the usage line`);
    }
  }
  return p;
}
