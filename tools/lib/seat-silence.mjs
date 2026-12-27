// A seat that gives nothing back is silent: that is no failed try. Every
// road to a seat says so through `noAnswer`, and the job runner asks again
// by the order's clock. A seat that cannot be started at all is our own
// fault, said through `unstartable`: no clock mends that.

export const noAnswer = (message) => Object.assign(new Error(message),
  { noAnswer: true });

export const unstartable = (error) => Object.assign(new Error(
  `the seat could not be started: ${error.message}`), { unstartable: true });

/** The one test of silence, for every road: only the mark says so, on the
 * error or on the one it wraps (`cause`). It is put where the error is
 * made, never read from its words. Any other throw is a failure, the
 * caller's to count. */
export const isSilence = (error) => Boolean(error)
  && (error.noAnswer === true || isSilence(error.cause));

/** How long a seat may give no output: twice the longest completed seat
 * call in our usage logs (1,128 s, a website concept). */
export const QUIET_MS = 2 * 1128_000;
let quiet = QUIET_MS;
/** For tests; with no value the real limit is back. */
export function useQuietLimit(ms) { quiet = ms ?? QUIET_MS; }

/** The child's whole process group, where it was started as its own. */
function killGroup(child) {
  try {
    if (child.pid) process.kill(-child.pid, 'SIGKILL');
    else child.kill('SIGKILL');
  } catch {
    child.kill('SIGKILL');
  }
}

/** Kills `child` and tells `silent(error)` once it has given no output for
 * the limit. `heard()` at each output, `off()` when it has ended. */
export function quietLimit(child, silent) {
  let timer;
  const off = () => clearTimeout(timer);
  const heard = () => {
    off();
    const ms = quiet;
    timer = setTimeout(() => {
      silent(noAnswer(`the seat gave no output for ${ms / 1000} s`));
      killGroup(child);
    }, ms);
  };
  heard();
  return { heard, off };
}

const ABSENT = /ENOENT|executable not found|failed to spawn/i;
/** What an error that ended a seat's session, unanswered, says. */
const silenceOf = (e) => (ABSENT.test(`${e?.code} ${e?.message}`)
  ? unstartable(e) : noAnswer(e?.message ?? String(e)));

/** True where the message is something the seat itself said. */
const said = (m) => m?.type === 'assistant' || (m?.type === 'result'
  && (m.subtype !== 'success' || Boolean(String(m.result ?? '').trim())));

/** The messages of an SDK seat's session `q`: the one road every such
 * seat is read through. Quiet past the limit, `abort` ends it. A session
 * that ends with nothing said by the seat throws `noAnswer`. */
export async function* heardFrom(q, abort) {
  let answered = false;
  let timer;
  const heard = () => {
    clearTimeout(timer);
    timer = setTimeout(() => abort.abort(), quiet);
  };
  try {
    heard();
    for await (const m of q) {
      heard();
      answered ||= said(m);
      yield m;
    }
  } catch (e) {
    throw answered ? e : silenceOf(e);
  } finally {
    clearTimeout(timer);
  }
  if (!answered) throw noAnswer('the seat gave no answer');
}
