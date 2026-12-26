// A film made through a queue: submit, read the status until it is
// complete, read the result, fetch the file. It is plain: a service
// is a small `QueueSpec`; this file knows no service. The key goes
// only to the hosts the spec names, never to the film's address. One
// submit; the status reads are not paid. A call that is not ready
// when the time is up is cancelled, never submitted again.
import {
  errorWords, keyRefused, providerWords, scrub, unknownCharge,
} from "./answer";
import {
  claim, inProgress, jobKey, letGo, mayHaveBeenTaken, savedPaid, savePaid,
  scope, type Claim,
} from "../../../tools/lib/paid-jobs.mjs";
import { LOST } from "../../../tools/lib/paid-asks.mjs";
import { bookEnd } from "../../../tools/lib/usage.mjs";
import { limited } from "./ask-limit";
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

/** How long fal keeps a job's result. */
const KEPT_MS = 7 * 24 * 3_600_000;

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

/** Runs one queued call to its file. A job already accepted for the
 * same work is collected, from the saved bytes first, and nothing is sent.
 * A submit that never got its job id is a lost try: one more is made, and
 * with that lost as well the work is held. */
export async function runQueued(c: CallContext, s: QueueSpec, name: string,
  join: QueueJoin | undefined = c.join): Promise<Done> {
  const key = c.jobs ? jobKey("queue", scope(c.client), c.work ?? "",
    s.submitUrl, s.body) : "";
  const open = claim(c.jobs, key);
  if (open.busy) return providerWords(inProgress(`${name}: this work`));
  try {
    const record = c.jobs ? `${c.jobs}/${key}` : "";
    const rec: Record<string, any> = open.rec ?? {};
    const done = (got: Queued): Done => ({ ok: true, got: { ...got,
      ...(record ? { record, stored: () => letGo([record]) } : {}) } });
    const had = rec.job as PaidJob | undefined;
    const kept = rec.saved ? savedPaid(record, rec.saved as number) : null;
    if (had && kept) {
      return done({ bytes: kept[0]!, id: had.id, more: kept.slice(1),
        ...(rec.units ? { units: rec.units as string } : {}) });
    }
    const lost = !had && rec.unknown ? Number(rec.tries ?? 1) : 0;
    if (lost >= 2) {
      return { ...unknownCharge(`${name}: ${LOST}`), lost: true };
    }
    const tries = had ? Number(rec.tries ?? 1) : lost + 1;
    // nothing went, or nothing was charged: the lost try is remembered
    const forget = () => (lost
      ? open.put({ unknown: true, tries: lost }) : open.drop());
    const auth = { authorization: `Key ${c.key}` };
    const got = had ? await resumeQueued(c, s, name, had, join)
      : await submit(c, s, name, join, auth, { ...open, drop: forget },
        tries);
    if (!got.ok) {
      // ended at the provider: nothing is left to look up
      if (!got.chargeUnknown) forget();
      return got;
    }
    const made = got.got;
    if (record) {
      const files = [made.bytes, ...(made.more ?? [])];
      savePaid(record, files);
      open.put({ job: made.job!, tries, saved: files.length,
        ...(made.units ? { units: made.units } : {}), keepMs: KEPT_MS });
    }
    return done({ ...made, ...(lost && !had ? { after: lost } : {}) });
  } finally {
    open.done();
  }
}

async function submit(c: CallContext, s: QueueSpec, name: string,
  join: QueueJoin | undefined, auth: Record<string, string>,
  open: Claim, tries: number): Promise<Done> {
  const no = makeRefusal(c, s.noun, s.body);
  if (no) {
    open.drop();
    return { ok: false, code: "render-refused", message: no };
  }
  // twice at most for one ask of an order, then held (ask-limit.ts)
  return limited({ jobs: c.jobs, client: c.client, work: c.work,
    url: s.submitUrl, body: s.body },
  () => sent(c, s, name, join, auth, open, tries), (why): Failure => {
    open.drop();
    return { ok: false, code: "render-refused", message: `${name}: ${why}` };
  });
}

async function sent(c: CallContext, s: QueueSpec, name: string,
  join: QueueJoin | undefined, auth: Record<string, string>,
  open: Claim, tries: number): Promise<Done> {
  // noted before it is sent: a run killed now counts it as a try
  open.put({ unknown: true, tries });
  // the error itself, before it is classified: it says if it ever left
  let thrown: unknown;
  const http: typeof c.http = async (r) => {
    try { return await c.http(r); } catch (e) { thrown = e; throw e; }
  };
  const put = await submitOnce({ ...c, http }, { method: "POST", url:
      s.submitUrl,
    headers: { ...s.headers, ...auth }, body: JSON.stringify(s.body),
    ...(s.meter ? { meter: s.meter } : {}) },
  join);
  if (!put.ok) {
    if (thrown !== undefined && !mayHaveBeenTaken(thrown)) {
      open.drop();
      return providerWords(`${name}: nothing was sent (${
        scrub(String((thrown as Error).message ?? thrown), c.key)})`);
    }
    const f = submitFailed(name, c.key, put.fault);
    if (!f.chargeUnknown) open.drop();
    return f;
  }
  const sub = put.response;
  if (sub.status < 500 && sub.status >= 300) open.drop();
  if (sub.status === 401 || sub.status === 403) {
    return keyRefused(name, "");
  }
  const sj = json(sub);
  const a = sub.status < 300 && sj ? s.addresses(sj) : null;
  if (!a || ![a.status, a.result, a.cancel].every((u) =>
    onHost(u, s.hosts))) return providerWords(
    `${name} ${errorWords(sub, c.key)}`);
  open.put({ job: a, tries, keepMs: KEPT_MS });
  return waitFor(c, s, name, auth, a, join);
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
const lost = (a: Addr, message: string): Failure =>
  ({ ...unknownCharge(message), job: a });

/** Looks up a job already accepted: reads only, nothing is submitted. */
export async function resumeQueued(c: CallContext, s: QueueSpec,
  name: string, a: PaidJob, join: QueueJoin | undefined = c.join):
Promise<{ ok: true; got: Queued } | Failure> {
  if (![a.status, a.result, a.cancel].every((u) => onHost(u, s.hosts))) {
    return lost(a, `${name}: ${a.id} is not at the provider's address; `
      + "it is not looked up");
  }
  return waitFor(c, s, name, { authorization: `Key ${c.key}` }, a, join);
}

async function waitFor(c: CallContext, s: QueueSpec, name: string,
  h: Record<string, string>, a: Addr, join?: QueueJoin) {
  const tries = Math.ceil(c.timeoutMs / s.pollMs);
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
    // the provider no longer has the job: it cannot be collected
    if (st.status === 404) return providerWords(
      `${pending}, and the provider no longer has it`);
    if (st.status >= 400) return lost(a, 
      `${pending} (${errorWords(st, c.key)})`);
    const j = json(st);
    const state = j ? s.state(j) : "waiting";
    if (state === "done") return fetchResult(c, s, name, h, a, join);
    if (typeof state === "object") {
      const why = `${name}: ${a.id} ended without a ${s.noun ?? "film"}: ${
        scrub(state.failed, c.key)}; its pages say it is not charged`;
      bookEnd(a.id, { ok: false, costUsd: 0, reason: why });
      return providerWords(why);
    }
    await c.sleep(s.pollMs);
  }
  try { await c.http({ method: s.cancelMethod ?? "PUT", url: a.cancel,
    headers: h }); }
  catch { /* the cancel is best effort */ }
  return lost(a, `${name}: ${a.id} was not ready in time and a `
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
  h: Record<string, string>, a: Addr, join?: QueueJoin) {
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
    return providerWords(why);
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
  }
  await settleJob(join, { requestId: a.id, outcome: "done",
    status: "completed", fileUrl: url });
  const units = s.unitsHeader ? r.headers[s.unitsHeader.toLowerCase()]
    : undefined;
  return { ok: true as const, got: { bytes: f.body, id: a.id, job: a,
    ...(units ? { units } : {}), ...(more.length ? { more } : {}) } };
}

const isHttps = (u: string) => {
  try { return new URL(u).protocol === "https:"; } catch { return false; }
};
