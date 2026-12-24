// The senior seat's approval of the built logo kit (LEDGER 4rd, 4er). A
// return goes back to the logo job itself: the picked mark is mended to
// the reviewer's words and the kit is built and checked again. After the
// last return the shared fresh read picks a road (second-read.mjs), once
// for each order; nothing waits for a person.
import path from 'node:path';
import { approve } from './approval-run.mjs';
import { loadApprovals } from './approvals.mjs';
import { cardRubric } from './card-ban-rubric.mjs';
import { logoLook } from './seat-eyes.mjs';
import { answerNow, askSenior } from './second-read.mjs';

const KEEP = 'Keep the mark the client picked. Mend only this: ';

export async function approveKit(st, seatAsk, d) {
  const order = st.get('second-reads.json', { approvals: [] });
  const look = d.look ?? logoLook;
  const mend = async (why) => {
    const done = await d.rework([`${KEEP}${why}`]);
    if (!done.ok) throw new Error(`the kit's rework: ${done.message}`);
  };
  const said = await answerNow(order, d.words, 'business-kit');
  if (said) await mend(said);
  const r = await approve({ artifact: 'business-kit',
    matrix: loadApprovals(d.root), agents: d.agents,
    // the seat sees the sheet and the applications, as pictures
    ask: async (q) => seatAsk({ ...q, rubric: cardRubric(),
      files: await look(path.join(st.dir, 'kit')) }, st),
    rework: async (_artifact, reasons) => mend(reasons.join('; ')),
    secondRead: d.secondRead ?? askSenior, order, root: d.root,
    job: d.job, brief: JSON.stringify(st.get('brief.json', {})),
    body: JSON.stringify(st.get('gates.json', {})) });
  st.put('second-reads.json', order);
  st.put('approval.json', r);
  if (r.status === 'signed-off') return { ok: true };
  const asked = r.status === 'ask-client' ? r.why : null;
  return { ok: false, code: 'failed', message: asked
    ?? `held at ${r.by}${r.secondStop ? `; make-second-stop: ${r.by}`
      : ''}` };
}
