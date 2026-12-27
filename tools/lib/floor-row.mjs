// A floor judging that stops on a thrown call, the judge's or the maker's,
// has one row (LEDGER 5ef): on its order, else on the list of all jobs. The
// next judgement of the same piece that ends takes it away.
import { orderFileOf } from './floor-hold.mjs';
import { closeGateRow, gateRow } from './gate-row.mjs';
import { commandNow } from './hand-in.mjs';

export async function floorRow(a, run) {
  const at = { file: orderFileOf(a),
    matter: `floor-judge/${a.job}/${a.kind}/${a.subject}` };
  let got;
  try {
    got = await run();
  } catch (e) {
    gateRow({ ...at, job: a.job, seat: 'creative-director',
      why: `the floor judging of ${a.kind} ${a.subject} stopped: ${
        e.message}. Once it can run, judge it again: ${commandNow()} #` });
    throw e;
  }
  closeGateRow(at);
  return got;
}
