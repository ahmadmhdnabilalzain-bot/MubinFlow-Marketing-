// The logo brief, on the same road as a website order's (LEDGER 4lc):
// the onboarding agent writes it from the signed intake and the answers
// through the five-step loop, the account manager's seat passes it, and
// only the client's own typed confirmation signs it. Nothing is signed
// on anyone's behalf, and while review is held (4ts) it stops here.
import './logo-tsx.mjs';
import { loadApprovals } from './approvals.mjs';
import { approve } from './approval-run.mjs';

const ROOT = new URL('../..', import.meta.url).pathname;

const taskOf = (facts, notes) => 'Write the logo brief of this business '
  + 'for its own owner to confirm, in plain words. Use only these facts; '
  + 'invent nothing. Cover the name, what the business does, who it '
  + 'serves, the feeling wanted and where the logo is used.\n\n'
  + `${JSON.stringify(facts)}${notes ? `\nFix:\n${notes}` : ''}`;

/** { ok, brief, reviewer } once the account manager passes it, else
 * { ok: false, message }. `write(call)` and `seat(q, doc)` are the
 * metered model calls; `generate` is the loop. */
export async function writeBrief({ id, facts, write, seat, generate,
  agents, talks, save, folder,
  job }) {
  const made = await generate({ actions: ['client-brief'], id, kind: 'text',
    service: 'logo-and-identity', task: taskOf(facts) }, write, { folder });
  const no = (message) => ({ ok: false, code: 'failed', message });
  if (made.held) return no('logo brief: review held (4ts)');
  const text = String(made.content).trim();
  if (!text) return no('logo brief: nothing was written');
  const r = await approve({ artifact: 'client-brief', agents, order: job,
    matrix: loadApprovals(ROOT), stopOnReturn: true, talks, save,
    ask: (q) => seat(q, text) });
  return r.status === 'signed-off'
    ? { ok: true, brief: text, reviewer: r.by }
    : { ...no(`logo brief: ${r.status} by ${r.by}`), ...(r.status === 'held'
      ? { stopped: { matter: 'client-brief', seat: r.by } } : {}) };
}
