// Every gate a gated step applies, as data (am-40): what it checks, its
// limits and lists, how its refusals begin, and the function that runs
// it. One list a step: `make` runs it after a submission, the agent's
// `artifact_check` runs it on a draft, and the maker's and reviewer's
// task text is printed from it. A gate lives nowhere else, so the three
// can never differ. Pure: nothing here runs a model or writes a file.
import { CARD_ART, CARD_GATES } from './gate-rules-card.mjs';
import { CONCEPT_GATES } from './gate-rules-concept.mjs';
import { briefFaults, gradeFaults, producedFaults }
  from './make-facts.mjs';

/** The gates of a made document of any other artifact (make's own
 * check before the sign-off, LEDGER 4pt). ctx: { m, order, body,
 * artifact }. */
export const DOCUMENT_GATES = [
  { id: 'produced', ledger: '4pt', by: 'code',
    checks: 'The document agrees with the record of the client\'s '
      + 'uploads (no other count of files or sends, no claim that a '
      + 'file was not read), says nothing of your tools or session, and '
      + 'keeps the brand as the order holds it.',
    run: (c) => producedFaults(c.m, c.order, c.body) },
  // a mark is a note to the rule read, never a drop (5br)
  { id: 'ready', ledger: '5bk', by: 'host',
    checks: 'On our own site no product carries a readiness mark; the '
      + 'rule read judges a "live" or "coming soon" by what it means.' },
  { id: 'brief-counts', ledger: 'am-13', by: 'code',
    checks: 'In a client brief, a counted line in the service lines or '
      + 'the hero stock names each product it counts.',
    run: (c) => briefFaults(c.artifact, c.body) },
  { id: 'build-grade', ledger: '4ji', by: 'code',
    checks: 'A website build records its Grade and its Review loop.',
    run: (c) => gradeFaults(c.artifact, c.body) },
];

/** Each gated step's gates. `*`: every other made document. */
export const STEP_GATES = { 'website-concept': CONCEPT_GATES,
  [CARD_ART]: CARD_GATES,
  '*': DOCUMENT_GATES };

/** The gates of an artifact's step. */
export const gatesOf = (artifact) => STEP_GATES[artifact]
  ?? STEP_GATES['*'];

/** Every fault of every code gate of the step, in one pass, each with
 * the gate it belongs to. A gate a model settles after the submission
 * (`by` host) has no `run` and is only told. */
export function gateFindings(artifact, ctx) {
  return gatesOf(artifact).filter((g) => g.run).flatMap((g) =>
    g.run({ ...ctx, artifact }).map((fault) => ({ gate: g.id, fault })));
}

/** The same, as the words alone. [] when the document stands. */
export const gateFaults = (artifact, ctx) => gateFindings(artifact, ctx)
  .map((f) => f.fault);

const one = (v) => (Array.isArray(v) ? v.join(', ') : String(v));
const pairs = (o) => Object.entries(o ?? {}).filter(([, v]) =>
  !(Array.isArray(v) && v.length === 0)).map(([k, v]) => `${k}: ${one(v)}`);

/** One gate as the lines an agent reads: its rule, each limit, each
 * list as the order has it, and how its refusal reads. */
export function gateLines(g, ctx) {
  const facts = [...pairs(g.limits), ...pairs(g.lists?.(ctx))];
  return `- [${g.id}${g.ledger ? `, ${g.ledger}` : ''}] ${g.checks}`
    + (facts.length ? ` Limits and lists: ${facts.join('; ')}.` : '')
    + (g.refusals?.length ? ` Refused as: ${g.refusals.map((r) =>
      `"${r}"`).join(' / ')}.` : '')
    + (g.run ? '' : ' (Judged after you submit; `artifact_check` cannot '
      + 'run it.)');
}

/** A long list already printed by a gate above is named, not repeated. */
function once(line, id, printed) {
  return line.replace(/: ([^:;\[\]]{60,}?)(?=[;.]( |$))/g, (all, list) => {
    if (printed.has(list)) return `: as under [${printed.get(list)}]`;
    printed.set(list, id);
    return all;
  });
}

const HEAD = {
  maker: 'GATES code applies to your submission (printed from the gate '
    + 'code itself, am-40). Each one refuses the document. Run '
    + '`artifact_check` on your whole document before `artifact_submit`: '
    + 'it runs these same gates and the tool\'s own checks and lists '
    + 'every fault at once, files nothing and counts no revision. '
    + 'Repair every fault it lists, change nothing it did not name, and '
    + 'check again until it answers `clean: true`; then submit that same '
    + 'document. When `artifact_patch` is among your tools, then after '
    + 'the first whole check repair with it, naming only the faulted '
    + 'paths (a path is in the body; `envelope.` starts one in the '
    + 'envelope); otherwise check the whole document again.',
  reviewer: 'GATES code has already applied to this document (printed '
    + 'from the gate code itself, am-40). The maker cannot pass a change '
    + 'that breaks one: ask for nothing a gate below would refuse, and '
    + 'where a change you ask for touches a gated field, say how it '
    + 'stays inside the gate.',
};

/** The gate text of a step for its maker or its reviewer, generated
 * from the gates' data and the order (never written by hand). */
export function gateBrief(artifact, ctx, who = 'maker') {
  const printed = new Map();
  return `${HEAD[who]}\n${gatesOf(artifact)
    .filter((g) => g.applies?.(ctx.order) ?? true)
    .map((g) => once(gateLines(g, { ...ctx, artifact }), g.id, printed))
    .join('\n')}`;
}
