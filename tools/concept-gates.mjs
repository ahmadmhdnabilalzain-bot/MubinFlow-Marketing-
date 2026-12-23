// Every gate `make <order> website-concept` runs before it files, on the
// order's last submission, with no model call and no spend:
//   node --import tsx tools/concept-gates.mjs <order.json>
//       [--council-run <file>]
// `--council-run` names the council run when the order records none,
// as `visual-flow.mjs make ... --council-run` does.
// The submission is the latest `artifact_submit` of
// runs/website-concept-creative-director-submit.jsonl beside the order
// (the run's own log; the start run's log when there is no submit one).
// It prints each fault, or "gates: pass". The gates are the step's own
// functions (tools/lib/concept-gates.mjs, read-brief.mjs), never copies.
import fs from 'node:fs';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { conceptGateFaults } from './lib/concept-gates.mjs';
import { staleReadProblems } from './lib/read-brief.mjs';
import { brandHeader, conceptsOf } from './lib/make-concept.mjs';
import { councilOf } from './lib/make-concept-council.mjs';
import { applyDirections } from './lib/concept-wire-ctx.mjs';
import { pathToFileURL } from 'node:url';

const ART = 'website-concept';

/** The body of the last submission in a run log; undefined if none. */
export function lastSubmission(file) {
  if (!fs.existsSync(file)) return undefined;
  const lines = fs.readFileSync(file, 'utf8').split('\n')
    .filter((l) => l.trim() !== '').map((l) => JSON.parse(l));
  return lines.filter((e) => e.kind === 'tool'
    && e.name === 'artifact_submit' && e.input?.document?.body)
    .at(-1)?.input.document.body;
}

/** The log of the order's last concept run: submit, else start. */
function logOf(dir) {
  const of = (k) => path.join(dir, 'runs',
    `${ART}-creative-director-${k}.jsonl`);
  return [of('submit'), of('start')].find((f) => fs.existsSync(f))
    ?? of('submit');
}

/** The kept concepts as `make` keeps them: the council's five with the
 * wire's directions (the file beside the order, when it exists), then
 * the spare; or the problems that stop the council's run. */
export async function keptOf(order, orderFile, opts = {}) {
  const council = await councilOf(order, opts);
  if (council.problems.length > 0) return { problems: council.problems };
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const rule = await import('../packages/contract/src/index.ts');
  const set = conceptsOf(m, council.run, brandHeader(order), rule);
  const wireFile = path.join(path.dirname(path.resolve(orderFile)), 'docs',
    `${ART}-wire.json`);
  const wire = fs.existsSync(wireFile)
    ? JSON.parse(fs.readFileSync(wireFile, 'utf8')) : undefined;
  return { m, kept: [...applyDirections(set.five, wire), ...set.spare] };
}

/** The faults of the order's last submission; `need` says why none can
 * be judged. The kept five come from the order's council run. */
export async function conceptFaults(orderFile, opts = {}) {
  const order = JSON.parse(fs.readFileSync(orderFile, 'utf8'));
  const log = logOf(path.dirname(path.resolve(orderFile)));
  const body = lastSubmission(log);
  if (!body) return [`no submission in ${path.relative(process.cwd(), log)}`];
  const { m, kept, problems } = await keptOf(order, orderFile, opts);
  if (problems) return problems;
  return [...staleReadProblems(order, orderFile), ...conceptGateFaults(m,
    order, body, kept)];
}

const self = import.meta.url === pathToFileURL(process.argv[1] ?? '').href;
if (self) {
  register();
  const args = process.argv.slice(2);
  const at = args.indexOf('--council-run');
  const run = at < 0 ? undefined : args.splice(at, 2)[1];
  const file = args[0];
  if (!file || (at >= 0 && !run)) {
    console.error('usage: concept-gates.mjs <order.json> '
      + '[--council-run <file>]');
    process.exit(2);
  }
  const faults = await conceptFaults(file,
    run ? { 'council-run': run } : {});
  if (faults.length === 0) console.log('gates: pass');
  else { faults.forEach((f, i) => console.log(`${i + 1}. ${f}`));
    process.exitCode = 1; }
}
