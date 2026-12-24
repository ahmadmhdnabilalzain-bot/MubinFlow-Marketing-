// `material <order.json> --id x --repo <url> --path p --scope s
// --ledger 4tf [--commit sha]`: files a source the owner named on the
// order (LEDGER 4tf, 4tg, 4th), through the flow, logged in the job's
// history like an amendment. Only where it is is recorded (repo, commit,
// path, sha256, scope); the commit and hash are read from the local
// clone. The door gives the text to the agents (order-materials.mjs).
import { execFileSync } from 'node:child_process';
import {
  fetchClone, hashOf, materialProblems, readSource,
} from './order-materials.mjs';
import { logEvent, openMakeHost, refuse } from './make-util.mjs';

/** The entry the options describe, read from the clone; or why not. */
export function entryOf(opts) {
  const m = { id: opts.id, repo: opts.repo, path: opts.path,
    scope: opts.scope, ledger: opts.ledger };
  // only a github.com address is ever cloned
  if (!m.repo?.startsWith('https://github.com/')) {
    return { why: [`material: no local clone of ${m.repo}`] };
  }
  let dir;
  try { dir = fetchClone({ ...m, commit: opts.commit }); } catch (e) {
    return { why: [`material: ${e.message}`] };
  }
  m.commit = opts.commit ?? execFileSync('git', ['-C', dir, 'rev-parse',
    'HEAD'], { encoding: 'utf8' }).trim();
  try { m.sha256 = hashOf(m, dir); } catch (e) {
    return { why: [`material: ${String(e.message)}`] };
  }
  const bad = materialProblems(m);
  if (bad.length > 0) return { why: bad };
  try { readSource(m, dir); } catch (e) { return { why: [e.message] }; }
  return { m };
}

export async function materialCommand(file, opts, deps) {
  const order = deps.read(file);
  const got = entryOf(opts);
  const have = (order.materials ?? []).some((x) => x.id === opts.id);
  const bad = got.why ?? (have ? [`material: ${opts.id} is already filed`]
    : []);
  if (bad.length > 0) return refuse(bad);
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'agent', id: 'lead' }, 'order-file',
      undefined, `material-${got.m.id}`, `source ${got.m.id} filed `
      + `(${got.m.scope}, ${got.m.ledger}): ${got.m.path} at `
      + got.m.commit.slice(0, 8));
    deps.write(file, { ...order, materials: [...(order.materials ?? []),
      got.m] });
  } finally { await w.close(); }
  console.log(`MATERIAL ${got.m.id}: ${got.m.scope}, ${got.m.path}`);
}
