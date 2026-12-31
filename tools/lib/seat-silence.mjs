// A seat that gives nothing back is silent: that is no failed try. Every
// road to a seat says so through `noAnswer`, and the job runner asks again
// by the order's clock. A refused key or credit is `accountFault`: the
// team's row at once. Everything else is a failure.

export const noAnswer = (message) => Object.assign(new Error(message),
  { noAnswer: true });

/** The team's to mend: the key or the credit was refused. */
export const accountFault = (message) => Object.assign(new Error(message),
  { account: true });

const ACCOUNT = new Set(['authentication_failed', 'billing_error',
  'oauth_org_not_allowed', 'account_on_hold', 'verification_required',
  'cloud_credential_error']);
const PASSING = new Set(['rate_limit', 'overloaded', 'server_error']);

/** A session's end that says the seat was not reached, as the error to
 * throw on; null for every other end. */
export const endFault = (end) => (end.silent
  ? noAnswer(end.error ?? 'the seat gave no answer') : end.account
    ? accountFault(end.error ?? 'the seat refused our key') : null);

/** A seat's refusal as its error, by the typed fields alone (the HTTP
 * `status`, the error `type`), never by its words. Only trouble that
 * passes by itself is silence; unknown is a failure. */
export function faultOf(message, { status, type }) {
  if ([401, 402, 403].includes(status) || ACCOUNT.has(type)) {
    return accountFault(message);
  }
  const passing = status ? status === 408 || status === 429 || status >= 500
    : PASSING.has(type);
  return passing ? noAnswer(message) : new Error(message);
}

/** The one test of silence, for every road: only the mark says so, on the
 * error or on the one it wraps (`cause`). It is put where the error is
 * made, never read from its words. Any other throw is a failure, the
 * caller's to count. */
export const isSilence = (error) => Boolean(error)
  && (error.noAnswer === true || isSilence(error.cause));

/** For `.catch`: `value` for a failure; silence is thrown on. */
export const unlessSilent = (value) => (error) => {
  if (isSilence(error)) throw error;
  return value;
};

/** How long a seat may give no output: twice the longest completed seat
 * call in our usage logs (1,128 s, a website concept). */
export const QUIET_MS = 2 * 1128_000;
let quiet = QUIET_MS;
/** For tests; with no value the real limit is back. */
export function useQuietLimit(ms) { quiet = ms ?? QUIET_MS; }
/** The limit in force, for a road that keeps its own timer. */
export const quietMs = () => quiet;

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

/** True where the message is the seat's own answer. */
const said = (m) => (m?.type === 'assistant' && !m.error)
  || (m?.type === 'result' && !m.is_error
    && (m.subtype !== 'success' || Boolean(String(m.result ?? '').trim())));

/** The messages of an SDK seat's session `q`: the one road every such
 * seat is read through. Quiet past the limit, `abort` ends it, and that
 * is silence, as is a session that ends with nothing said. A typed refusal
 * is thrown as `faultOf` classes it; a session that breaks stays a
 * failure. */
export async function* heardFrom(q, abort) {
  let answered = false;
  let hung = false;
  let refused;
  let timer;
  const heard = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      hung = true;
      abort.abort();
    }, quiet);
  };
  const trouble = (m) => (refused ? faultOf('the seat refused', refused)
    : m);
  try {
    heard();
    for await (const m of q) {
      heard();
      answered ||= said(m);
      if (m?.error) refused = { ...refused, type: m.error };
      if (m?.is_error && m.api_error_status) {
        refused = { ...refused, status: m.api_error_status };
      }
      yield m;
    }
  } catch (e) {
    if (hung) throw noAnswer('the seat hung');
    throw trouble(e);
  } finally {
    clearTimeout(timer);
  }
  if (refused) throw trouble();
  if (!answered) throw noAnswer('the seat gave no answer');
}

/** What is no try on a step: a silent seat, a refused key or a held door.
 * It is thrown on as it was, and the step's clock asks again. */
export const noTry = (e) => isSilence(e) || Boolean(e?.account || e?.held);

/** A chat's test: also a call our own door refused (spend, knowledge),
 * marked `ours` where it is made. Our fault: no try, and nothing is said
 * against the client's words or file. */
export const chatNoTry = (e) => noTry(e) || Boolean(e?.ours);
