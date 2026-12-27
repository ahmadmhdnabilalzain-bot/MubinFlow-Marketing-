// One paid call to fal's queue for the doors outside media-gen (speech to
// text, the 3D model), in the one order of every paid call (paid-call.mjs).
import { paidCall } from './paid-call.mjs';
import { namedBy } from './paid-mark.mjs';
import { nextSlot } from './paid-place.mjs';
import { inProgress, jobKey, letGo, mayHaveBeenTaken, scope }
  from './paid-jobs.mjs';

/** Whether the answer to a result read ends the job: the provider's no,
 * not our key, a job not there just now, or too many at once. */
export const ended = (res) => res.status >= 400 && res.status < 500
  && ![401, 402, 403, 404, 429].includes(res.status);

/** `read(res)`, marked `failed` where the provider ended the job. */
export async function resultOf(res, read) {
  try {
    return await read(res);
  } catch (e) {
    throw ended(res) ? Object.assign(e, { failed: true }) : e;
  }
}

/** The job an answer to the submit names; nothing where a part is
 * missing. */
const named = (job) => (status, text) => {
  if (status >= 300) return undefined;
  const got = job(JSON.parse(text));
  return Object.values(got).every(Boolean) ? got : undefined;
};

/** Sends; says what a send with no job id came to. */
async function submit({ send, read, job }) {
  let res;
  namedBy(named(job));
  try {
    res = await send();
  } catch (e) {
    return { state: mayHaveBeenTaken(e) ? 'lost' : 'unsent', why: e.message,
      no: e };
  }
  try {
    return { job: job(await read(res)) };
  } catch (e) {
    const gone = res.ok || res.status >= 500;
    // our key, or too many at once: nothing was taken
    const ours = [401, 402, 403, 429].includes(res.status);
    return { state: gone ? 'lost' : ours ? 'unsent' : 'refused',
      why: e.message, no: e };
  }
}

/** { answer, record, after }. `door`: { jobs, url, body, send() and
 * read(res) of the submit, job(submitted) -> what is needed to ask again,
 * wait(job) -> the finished answer; it throws `failed` set where the
 * provider says so }. With no `jobs` nothing is kept. The caller lets
 * `record` go once it has filed what it made. */
export async function queuedOnce(door) {
  const { jobs, url, body } = door;
  const slot = nextSlot();
  const key = jobs ? jobKey('door', scope(), url, slot ?? body) : '';
  const got = await paidCall({ jobs, key, kind: 'json', piece: slot,
    how: { by: 'json', kind: 'json' },
    send: () => submit(door),
    look: async (job) => {
      try {
        const answer = await door.wait(job);
        return { state: 'done',
          files: [Buffer.from(JSON.stringify(answer))] };
      } catch (e) {
        return { state: e.failed ? 'failed' : 'unknown', why: e.message,
          no: e };
      }
    } });
  if (got.state === 'busy') throw new Error(inProgress('fal: this work'));
  if (got.state === 'done') {
    return { answer: JSON.parse(got.files[0]), record: got.record,
      after: got.after };
  }
  const why = got.no instanceof Error && got.state !== 'refused' ? got.no
    : new Error(`fal: ${got.why}`);
  throw Object.assign(why, { state: got.state });
}

export { letGo };
