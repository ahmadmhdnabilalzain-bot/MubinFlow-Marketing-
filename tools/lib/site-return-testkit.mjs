// A returned website copy with a free seat, for the tests and the probe
// of the Arabic confirmation on a return.
import { ruled } from './had-testkit.mjs';
import { AR } from './site-testkit.mjs';

const POINT = { id: 'p1', by: 'gulf-reader', kind: 'blocking',
  state: 'open', wrong: 'Contact: say it in the first line.' };

export const returnedOf = (doc) => ({ body: doc.body,
  envelope: { ...doc.envelope, ledger: [POINT] } });

const askedIn = (task) => task.slice(task.lastIndexOf('[{'));

/** The writer's answers to the point: a new line, or an exact edit. */
function pointSaid(step, task, road) {
  if (step === 'edits-v2') {
    if (road === 'write') {
      return { write: [{ point: 'p1', why: 'new writing' }] };
    }
    const texts = JSON.parse(task.split('[TEXTS]\n')[1]
      .split('\n[END TEXTS]')[0]);
    const { at, text } = texts.find((t) => /send\/ar$/.test(t.at));
    return { edits: [{ point: 'p1', at, from: text, to: AR }] };
  }
  if (step === 'route-v2') {
    return { routes: [{ point: 'p1', parts: ['/contact'], why: 'Say it.' }] };
  }
  if (step === 'revise-contact-v2') {
    const a = JSON.parse(task.split('[PREVIOUS]\n')[1]
      .split('\n[END PREVIOUS]')[0]);
    return { ...a, arabic: `${a.arabic} ${AR}` };
  }
  return step.startsWith('gloss') && { glosses: JSON.parse(askedIn(task))
    .map(({ key }) => ({ key, gloss: 'Contact us.' })) };
}

/** `said(n)`: the writer's n-th reading of the Arabic, or a throw. */
export function returnSeats(cacheDir, said = () => true, road = 'write') {
  const seen = { calls: [], tasks: {} };
  let readings = 0;
  const seat = async ({ step, task }) => {
    seen.calls.push(step);
    seen.tasks[step] = task;
    if (step.startsWith('arabic-talk-confirm')) {
      const settled = said(readings += 1);
      const ids = JSON.parse(task).map((l) => l.id);
      return JSON.stringify({ settled, words: settled
        ? 'Each line says what was meant.' : 'One line says less.',
      open: settled ? [] : ids.map((id) => ({ id, why: 'say it whole' })) });
    }
    if (step.startsWith('arabic-talk-mend')) {
      return JSON.stringify({ lines: JSON.parse(task)
        .map((l) => ({ id: l.id, ar: `${l.ar} ${AR}` })) });
    }
    if (step.startsWith('arabic-talk-rule')) {
      return ruled('It is said whole.', false);
    }
    if (step.startsWith('arabic-talk-')) {
      return JSON.stringify({ confirmed: true, words: 'I have it.' });
    }
    return JSON.stringify(pointSaid(step, task, road));
  };
  return { seen, cacheDir, seat,
    pageGate: async (lines) => ({ approved: true, lines }) };
}
