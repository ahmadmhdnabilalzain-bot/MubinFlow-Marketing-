// A film made through a queue: submit, read the status until it is
// complete, read the result, fetch the file. It is plain: a service
// is a small `QueueSpec`; this file knows no service. The key goes
// only to the hosts the spec names, never to the film's address. One
// submit; the status reads are not paid. A call that is not ready
// when the time is up is cancelled, never submitted again.
import { STOPPED, stoppedNow } from "../../../tools/lib/stop-look.mjs";
import {
  errorWords, keyRefused, providerWords, scrub, unknownCharge,
} from "./answer";
import {
  inProgress, jobKey, letGo, mayHaveBeenTaken, paidJobsDir, scope,
} from "../../../tools/lib/paid-jobs.mjs";
import { paidCall } from "../../../tools/lib/paid-call.mjs";
import { marked, namedBy }
  from "../../../tools/lib/paid-mark.mjs";
import { nextSlot } from "../../../tools/lib/paid-place.mjs";
import { bookEnd } from "../../../tools/lib/usage.mjs";
import { makeRefusal } from "./make-gate";
import type { Fault } from "./fault-types";
import {
  readStatus, settleJob, submitOnce, type QueueJoin,
} from "./job-join";
import type { CallContext, Failure, HttpResponse, Meter, PaidJob }
  from "./types";

/** What a queue service is, as data and two small readers. */
export type QueueSpec = {
  /** Hosts the key may be sent to. */
  hosts: string[];
  submitUrl: string; headers: Record<string, string>; body: object;
  /** The address of each step, from the submit answer. */
  addresses(j: Record<string, any>):
  { id: string; status: string; result: string; cancel: string } | null;
  /** `waiting`, `done`, or `{ failed }` with the provider's words for
   * a request that ended without a file. */
  state(j: Record<string, any>): "waiting" | "done" | { failed: string };
  /** The file's address in a result answer. */
  fileUrl(j: Record<string, any>): string | undefined;
  /** The addresses of further files of the same answer, in order. */
  moreUrls?(j: Record<string, any>): string[];
  /** What the file is called in a refusal; "film" if unset. */
  noun?: string;
  /** How a cancel is sent; "PUT" if unset. */
  cancelMethod?: "PUT" | "POST";
  /** The response header that reports billable units, if any. */
  unitsHeader?: string;
  pollMs: number;
  /** What the usage log cannot read from the submit; never sent. */
  meter?: Meter;
};

export type Queued = { bytes: Uint8Array; units?: string; id: string;
  more?: Uint8Array[];
  /** The provider's address of the job. */
  job?: PaidJob;
  /** Tries of this work that were lost before this one was sent. */
  after?: number;
  /** The job's record (no ending): a caller files it beside the bytes
   * and lets it go (`letGo`) once its own record holds them. */
  record?: string;
  /** Call once the files are safely stored: only then is the job's
   * record let go, so a run killed before that collects it again. */
  stored?: () => void };

const json = (r: HttpResponse): Record<string, any> | null => {
  try { return JSON.parse(new TextDecoder().decode(r.body)); } catch {
    return null;
  }
};
const onHost = (u: string, hosts: string[]) => {
  try { const x = new URL(u); return x.protocol === "https:"
    && hosts.includes(x.host); } catch { return false; }
};

type Done = { ok: true; got: Queued } | Failure;
/** Where a job stands, as the one paid order reads it (paid-call.mjs). */
type Look = { state: "done"; files: Uint8Array[];
  lengths?: (string | undefined)[]; units?: string }
  | { state: "working" | "unknown" | "failed"; why: string; no: Failure };

const kindOf = (noun = "film") => noun === "picture" ? "picture"
  : /sound/.test(noun) ? "sound" : "film";

/** Runs one queued call to its file. A job already accepted for the
 * same work is collected, from the saved bytes first, and nothing is sent.
 * A send that never got its job id is held until a person's release. */
export async function runQueued(c: CallContext, s: QueueSpec, name: string,
  join: QueueJoin | undefined = c.join): Promise<Done> {
  // named by its piece, place and take where the caller has one, never by
  // words a seat may draft anew; else by the request itself
  const slot = nextSlot();
  // no caller is without a folder, so none is without the lock
  const jobs = c.jobs ?? paidJobsDir();
  const key = c.piece ? jobKey("piece", scope(c.client), c.piece,
    s.submitUrl) : slot
    ? jobKey("place", scope(c.client), c.work ?? "", slot, s.submitUrl)
    : jobKey("queue", scope(c.client), c.work ?? "", s.submitUrl, s.body);
  const auth = { authorization: `Key ${c.key}` };
  const got = await paidCall({ jobs, key, kind: kindOf(s.noun),
    piece: c.piece ?? slot ?? c.work, limit: c.timeoutMs,
    placed: Boolean(c.piece),
    // the whole request, words included: another's answer is never ours
    asked: jobKey(s.submitUrl, s.body),
    how: { by: "queue", kind: kindOf(s.noun), noun: s.noun ?? "film",
      endpoint: new URL(s.submitUrl).pathname.slice(1), client: c.client },
    send: () => submit(c, s, name, join, auth),
    look: (job: PaidJob) => look(c, s, name, auth, job, join) });
  if (got.state === "busy") {
    return providerWords(inProgress(`${name}: this work`));
  }
  if (got.state === "lost") {
    return { ...unknownCharge(`${name}: ${got.why}`), state: "lost" };
  }
  if (got.state !== "done") return { ...got.no, state: got.state };
  const [bytes, ...more] = got.files!;
  const record = got.record;
  return { ok: true, got: { bytes: bytes!, id: got.job?.id ?? "",
    ...(more.length ? { more } : {}),
    ...(got.units ? { units: got.units } : {}),
    ...(got.after ? { after: got.after } : {}),
    ...(record ? { record, stored: () => letGo([record]) } : {}) } };
}

/** The job an answer to the submit names, on the provider's own hosts;
 * null where it names none. */
function jobOf(s: QueueSpec, status: number, j: Record<string, any> | null) {
  const a = status < 300 && j ? s.addresses(j) : null;
  return a && [a.status, a.result, a.cancel].every((u) => onHost(u, s.hosts))
    ? a : null;
}

/** The one send: the job's id, or what stopped it. */
async function submit(c: CallContext, s: QueueSpec, name: string,
  join: QueueJoin | undefined, auth: Record<string, string>):
Promise<Sent> {
  const no = makeRefusal(c, s.noun, s.body);
  if (no) {
    return { state: "unsent", no: { ok: false, code: "render-refused",
      message: no } as Failure };
  }
  // a declared stop is looked for last, before the send is marked
  if (await stoppedNow()) {
    return { state: "unsent", no: providerWords(STOPPED) };
  }
  return once(c, s, name, join, auth);
}

type Sent = { job: PaidJob }
  | { state: "unsent" | "refused" | "lost"; why?: string; no: Failure };

async function once(c: CallContext, s: QueueSpec, name: string,
  join: QueueJoin | undefined, auth: Record<string, string>):
Promise<Sent> {
  // the error itself, before it is classified: it says if it ever left
  let thrown: unknown;
  let answered: HttpResponse | undefined;
  const out = marked(c.http);
  const http: typeof c.http = async (r) => {
    try { return (answered = await out(r)); } catch (e) {
      thrown = e; throw e;
    }
  };
  namedBy((status, text) => jobOf(s, status, JSON.parse(text)));
  const put = await submitOnce({ ...c, http }, { method: "POST", url:
      s.submitUrl,
    headers: { ...s.headers, ...auth }, body: JSON.stringify(s.body),
    ...(s.meter ? { meter: s.meter } : {}) },
  join);
  if (!put.ok) {
    if (thrown !== undefined && !mayHaveBeenTaken(thrown)) {
      return { state: "unsent", no: providerWords(`${name}: nothing was `
        + `sent (${scrub(String((thrown as Error).message ?? thrown),
          c.key)})`) };
    }
    const f = submitFailed(name, c.key, put.fault);
    const said = put.fault.status ?? 0;
    const state = f.chargeUnknown ? "lost" : [401, 402, 403, 429].includes(said)
      ? "unsent" : "refused";
    // refused: told in the provider's own words
    const no = state === "refused" && answered
      ? providerWords(`${name} ${errorWords(answered, c.key)}`) : f;
    return { state, why: no.message, no };
  }
  const sub = put.response;
  // our key, or too many at once: nothing was taken
  if (sub.status === 401 || sub.status === 403) {
    return { state: "unsent", no: keyRefused(name, "") };
  }
  if (sub.status === 402 || sub.status === 429) {
    return { state: "unsent",
      no: providerWords(`${name} ${errorWords(sub, c.key)}`) };
  }
  const a = jobOf(s, sub.status, json(sub));
  if (!a) {
    const no = providerWords(`${name} ${errorWords(sub, c.key)}`);
    // an answer with no id, or a fault of theirs: it may have been taken
    const gone = sub.status >= 500 || sub.status < 300;
    return { state: gone ? "lost" : "refused", why: no.message, no };
  }
  return { job: a };
}

/** What a refused or lost submit says; the charge is unknown when
 * no answer came. */
function submitFailed(name: string, key: string, f: Fault): Failure {
  if (f.status === 401 || f.status === 403) return keyRefused(name, "");
  if (f.status === undefined || f.outcomeUnknown) return unknownCharge(
    `${name}: the submit went out and no answer came; whether it was `
    + "accepted is not known");
  return providerWords(`${name} ${scrub(f.message, key)}`);
}

type Addr = PaidJob;

/** The charge is unknown, and the provider's job can be asked again. */
const lost = (a: Addr, message: string): Look => ({ state: "unknown",
  why: message, no: { ...unknownCharge(message), job: a } });
const working = (a: Addr, message: string): Look => ({ state: "working",
  why: message, no: { ...unknownCharge(message), job: a } });
const failed = (why: string): Look => ({ state: "failed", why,
  no: providerWords(why) });

/** Looks up a job already accepted: reads only, nothing is submitted. */
export async function resumeQueued(c: CallContext, s: QueueSpec,
  name: string, a: PaidJob, join: QueueJoin | undefined = c.join):
Promise<{ ok: true; got: Queued } | Failure> {
  const got = await look(c, s, name,
    { authorization: `Key ${c.key}` }, a, join);
  if (got.state !== "done") return got.no;
  const [bytes, ...more] = got.files;
  return { ok: true, got: { bytes: bytes!, id: a.id,
    ...(more.length ? { more } : {}),
    ...(got.units ? { units: got.units } : {}) } };
}

export async function look(c: CallContext, s: QueueSpec, name: string,
  h: Record<string, string>, a: Addr, join?: QueueJoin,
  o: { once?: boolean } = {}): Promise<Look> {
  if (![a.status, a.result, a.cancel].every((u) => onHost(u, s.hosts))) {
    return lost(a, `${name}: ${a.id} is not at the provider's address; `
      + "it is not looked up");
  }
  const tries = o.once ? 1 : Math.ceil(c.timeoutMs / s.pollMs);
  const pending = `${name}: accepted as ${a.id}, charge not known`;
  for (let i = 0; i < tries; i++) {
    if (join?.settled?.(a.id)) {
      return fetchResult(c, s, name, h, a, join);
    }
    const rd = await readStatus(c, name, { method: "GET", url: a.status,
      headers: h }, join);
    if (!rd.ok) return lost(a,
      `${pending} (${scrub(rd.fault.message, c.key)})`);
    const st = rd.response;
    // not there just now is not an end: it is asked for again
    if (st.status === 404) return lost(a,
      `${pending}, and the provider does not have it just now`);
    if (st.status >= 400) return lost(a,
      `${pending} (${errorWords(st, c.key)})`);
    const j = json(st);
    const state = j ? s.state(j) : "waiting";
    if (state === "done") return fetchResult(c, s, name, h, a, join);
    if (typeof state === "object") {
      const why = `${name}: ${a.id} ended without a ${s.noun ?? "film"}: ${
        scrub(state.failed, c.key)}; its pages say it is not charged`;
      bookEnd(a.id, { ok: false, costUsd: 0, reason: why });
      return failed(why);
    }
    await c.sleep(s.pollMs);
  }
  // one look of the host's sweep leaves the job running
  if (o.once) return working(a, `${pending}: not finished`);
  try { await c.http({ method: s.cancelMethod ?? "PUT", url: a.cancel,
    headers: h }); }
  catch { /* the cancel is best effort */ }
  return working(a, `${name}: ${a.id} was not ready in time and a `
    + "cancel was sent; whether money was taken is not known");
}
/** A read that costs nothing, tried three times: one dropped
 * connection must not throw away a film already paid for. */
async function read(c: CallContext, url: string,
  headers: Record<string, string>): Promise<HttpResponse> {
  for (let i = 0; ; i++) {
    try {
      const r = await c.http({ method: "GET", url, headers });
      if (i >= 2 || !(r.status === 429 || r.status >= 500)) return r;
    } catch (e) {
      if (i >= 2) throw e;
    }
    await c.sleep(500 * 2 ** i);
  }
}

async function fetchResult(c: CallContext, s: QueueSpec, name: string,
  h: Record<string, string>, a: Addr, join?: QueueJoin): Promise<Look> {
  let r: HttpResponse;
  try { r = await read(c, a.result, h); } catch {
    return lost(a, `${name}: ${a.id} done, result unread`);
  }
  const j = json(r);
  const noun = s.noun ?? "film";
  // the job ended with an error: reading it again changes nothing
  if (r.status >= 400 && r.status < 500 && r.status !== 429) {
    const why = `${name}: ${a.id} ended without a ${noun}: ${
      errorWords(r, c.key)}`;
    bookEnd(a.id, { ok: false, reason: why });
    return failed(why);
  }
  const url = r.status === 200 && j ? s.fileUrl(j) : undefined;
  if (!url || !isHttps(url)) return lost(a, `${name} ${
    errorWords(r, c.key)}: the request completed without a ${noun}`);
  let f: HttpResponse;
  try { f = await read(c, url, {}); } catch {
    return lost(a, `${name}: ${a.id} made a ${noun} that `
      + "could not be fetched");
  }
  if (f.status !== 200 || f.body.length === 0) return lost(a, 
    `${name}: ${a.id} made a ${noun} that could not be fetched`);
  const more: Uint8Array[] = [];
  const lengths = [f.headers["content-length"]];
  for (const u of (j && s.moreUrls ? s.moreUrls(j) : [])) {
    let g: HttpResponse;
    const none = { status: 0, headers: {}, body: new Uint8Array() };
    // Only an https address is asked for at all.
    try { g = isHttps(u) ? await read(c, u, {}) : none; }
    catch { g = none; }
    if (g.status !== 200 || g.body.length === 0) {
      return lost(a, `${name}: ${a.id} made a ${noun} set with a `
        + "file that could not be fetched");
    }
    more.push(g.body);
    lengths.push(g.headers["content-length"]);
  }
  await settleJob(join, { requestId: a.id, outcome: "done",
    status: "completed", fileUrl: url });
  const units = s.unitsHeader ? r.headers[s.unitsHeader.toLowerCase()]
    : undefined;
  return { state: "done", files: [f.body, ...more], lengths,
    ...(units ? { units } : {}) };
}

const isHttps = (u: string) => {
  try { return new URL(u).protocol === "https:"; } catch { return false; }
};
