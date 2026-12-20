// LEDGER 4qp: no step of an order waits on a person of ours. Pure
// scanners, used by tools/no-person-waits.test.mjs and fed planted
// data there to prove they fail.
import fs from 'node:fs';
import path from 'node:path';

export const OK_RELEASERS = ['client', 'agent', 'show'];

/** Steps parked by LEDGER 4qq (pricing and payment): not scanned. */
export const PARKED_4QQ = [
  'apps/web/src/server/job-change.ts',
  'packages/marketing/src/marketing/services/job-request-routing.ts',
  'packages/signup/',
  'packages/pay-stripe/',
  'packages/pay-telr/',
  'apps/web/src/app/operator/orders/',
];

/** Known holds on a person that are not order steps of ours: a
 * held outward action waits for the person its class names, which
 * defaults to the client. Listed, so a new one fails the test. */
const HELD = 'a held outward action waits for the person its class names';
export const EXEMPT = {
  'packages/marketing/src/marketing/services/toolhost-release.ts': HELD,
  'packages/marketing/src/marketing/services/toolhost-message.ts': HELD,
};

const ACTOR = /kind:\s*['"](person|owner|lead)['"]/g;
const WAIT = /['"]a-person['"]/g;

/** Lifecycle rows that name a releaser of ours, or break the split. */
export function lifecycleViolations(dir, artifactsFile) {
  const arts = JSON.parse(fs.readFileSync(artifactsFile, 'utf8'));
  const sign = Object.fromEntries((arts.artifacts ?? arts)
    .map((a) => [a.id, a.signOff]));
  const out = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const rows = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
      .artifacts ?? {};
    for (const [id, r] of Object.entries(rows)) {
      if (r.release !== true) continue;
      const by = r.releasedBy;
      if (!OK_RELEASERS.includes(by)) {
        out.push(`${f} ${id}: released by "${by}"`);
      } else if (by === 'agent' && r.releaseSeat !== sign[id]) {
        out.push(`${f} ${id}: seat ${r.releaseSeat} is not the sign-off`);
      }
    }
  }
  return out;
}

/** Person actors and person waits in the text of one source file. */
export function sourceViolations(rel, text) {
  if (PARKED_4QQ.some((p) => rel.startsWith(p) || rel === p)) return [];
  const out = [];
  for (const m of text.matchAll(ACTOR)) {
    out.push(`${rel}: actor kind "${m[1]}" in an order record`);
  }
  if (!Object.hasOwn(EXEMPT, rel)) {
    for (const _m of text.matchAll(WAIT)) {
      out.push(`${rel}: a wait on "a-person"`);
    }
  }
  return out;
}

const SKIP = new RegExp('node_modules|no-person-waits\\.mjs|/dist/|'
  + '\\.test\\.|/tests?/|^lab/');

function* walk(root, rel) {
  for (const e of fs.readdirSync(path.join(root, rel),
    { withFileTypes: true })) {
    const r = `${rel}/${e.name}`;
    if (SKIP.test(r)) continue;
    if (e.isDirectory()) yield* walk(root, r);
    else if (/\.(ts|tsx|mjs)$/.test(e.name)) yield r;
  }
}

/** Every violation in the repository's code. */
export function repoViolations(root) {
  const out = [];
  for (const top of ['packages', 'apps', 'tools']) {
    if (!fs.existsSync(path.join(root, top))) continue;
    for (const rel of walk(root, top)) {
      const text = fs.readFileSync(path.join(root, rel), 'utf8');
      out.push(...sourceViolations(rel, text));
    }
  }
  return out;
}
