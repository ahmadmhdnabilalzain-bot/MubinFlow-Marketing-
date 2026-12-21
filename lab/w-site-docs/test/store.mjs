// What the copy's product store holds of a document (proof only).
import fs from 'node:fs';
import path from 'node:path';

const docsIn = (v) => (!v || typeof v !== 'object' ? []
  : v.envelope?.artifact ? [v] : Object.values(v).flatMap(docsIn));

export function latest(file, artifact) {
  const dir = path.join(path.dirname(file), 'order.json.store', 'store');
  if (!fs.existsSync(dir)) return null;
  const all = fs.readdirSync(dir).filter((n) => n.endsWith('.jsonl'))
    .flatMap((n) => fs.readFileSync(path.join(dir, n), 'utf8')
      .split('\n').filter(Boolean).flatMap((l) => docsIn(JSON.parse(l))));
  return all.findLast((d) => d.envelope.artifact === artifact) ?? null;
}

/** The version the next run of this document is about. */
export function nextVersion(file, artifact) {
  const e = latest(file, artifact)?.envelope;
  if (!e) return 1;
  return e.status === 'changes-requested' ? e.version + 1 : e.version;
}

/** A reviewer's own open blocking points, or the open notes. */
export const openOf = (file, artifact, by, kind = 'blocking') =>
  (latest(file, artifact)?.envelope.ledger ?? []).filter((p) =>
    p.state === 'open' && p.kind === kind && p.by === by);
