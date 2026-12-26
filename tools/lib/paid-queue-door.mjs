// One paid call to fal's queue for the doors outside media-gen (speech to
// text, the 3D model), in the one order of writes (`paidState`): a rerun
// takes the answer from file, else collects the job by its id, and only
// then sends.
import { LOST_SAID } from './paid-asks.mjs';
import { claim, inProgress, jobKey, letGo, mayHaveBeenTaken, paidState,
  scope } from './paid-jobs.mjs';

const lostError = () => Object.assign(new Error(`fal: ${LOST_SAID}`),
  { lost: true, chargeUnknown: true });

/** Sends; a send that surely was not taken is not counted. */
async function submit(state, { send, read }) {
  state.intend();
  let res;
  try {
    res = await send();
  } catch (e) {
    if (!mayHaveBeenTaken(e)) state.forget();
    throw e;
  }
  if (!res.ok && res.status < 500) state.forget();
  return read(res);
}

/** { answer, record, after }. `door`: { jobs, url, body, send() and
 * read(res) of the submit, job(submitted) -> what is needed to ask again,
 * wait(job) -> the finished answer }. With no `jobs` nothing is kept. The
 * caller lets `record` go once it has filed what it made. */
export async function queuedOnce(door) {
  const { jobs, url, body } = door;
  const key = jobs ? jobKey('door', scope(), url, body) : '';
  const open = claim(jobs, key);
  if (open.busy) throw new Error(inProgress('fal: this work'));
  try {
    const record = jobs ? `${jobs}/${key}` : '';
    const state = paidState(open, record);
    const of = { record, ...(state.lost ? { after: state.lost } : {}) };
    if (state.kept) return { ...of, answer: JSON.parse(state.kept[0]) };
    if (state.held) throw lostError();
    let job = state.job;
    if (!job) {
      job = door.job(await submit(state, door));
      state.sent(job);
    }
    const answer = await door.wait(job);
    state.arrived(job, [Buffer.from(JSON.stringify(answer))]);
    return { ...of, answer };
  } finally {
    open.done();
  }
}

export { letGo };
