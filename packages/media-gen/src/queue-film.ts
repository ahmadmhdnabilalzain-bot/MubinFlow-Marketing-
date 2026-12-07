// A film made through a queue: submit, read the status until it is
// complete, read the result, fetch the file. It is plain: a service
// is a small `QueueSpec`; this file knows no service. The key goes
// only to the hosts the spec names, never to the film's address. One
// submit; the status reads are not paid. A call that is not ready
// when the time is up is cancelled, never submitted again.
import {
  errorWords, keyRefused, providerWords, scrub, unknownCharge,
} from "./answer";
import type { CallContext, Failure, HttpResponse } from "./types";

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
  /** What the file is called in a refusal; "film" if unset. */
  noun?: string;
  /** How a cancel is sent; "PUT" if unset. */
  cancelMethod?: "PUT" | "POST";
  /** The response header that reports billable units, if any. */
  unitsHeader?: string;
  pollMs: number;
};

export type Queued = { bytes: Uint8Array; units?: string; id: string };

const json = (r: HttpResponse): Record<string, any> | null => {
  try { return JSON.parse(new TextDecoder().decode(r.body)); } catch {
    return null;
  }
};
const onHost = (u: string, hosts: string[]) => {
  try { const x = new URL(u); return x.protocol === "https:"
    && hosts.includes(x.host); } catch { return false; }
};

/** Runs one queued call to its file. */
export async function runQueued(c: CallContext, s: QueueSpec, name: string):
Promise<{ ok: true; got: Queued } | Failure> {
  const auth = { authorization: `Key ${c.key}` };
  let sub: HttpResponse;
  try {
    sub = await c.http({ method: "POST", url: s.submitUrl,
      headers: { ...s.headers, ...auth },
      body: JSON.stringify(s.body) });
  } catch {
    return unknownCharge(`${name}: the submit went out and no answer `
      + "came; whether it was accepted is not known");
  }
  if (sub.status === 401 || sub.status === 403) {
    return keyRefused(name, "");
  }
  const sj = json(sub);
  const a = sub.status < 300 && sj ? s.addresses(sj) : null;
  if (!a || ![a.status, a.result, a.cancel].every((u) =>
    onHost(u, s.hosts))) return providerWords(
    `${name} ${errorWords(sub, c.key)}`);
  return waitFor(c, s, name, auth, a);
}

type Addr = { id: string; status: string; result: string; cancel: string };

async function waitFor(c: CallContext, s: QueueSpec, name: string,
  h: Record<string, string>, a: Addr) {
  const tries = Math.ceil(c.timeoutMs / s.pollMs);
  const pending = `${name}: accepted as ${a.id}, charge not known`;
  for (let i = 0; i < tries; i++) {
    let st: HttpResponse;
    try { st = await c.http({ method: "GET", url: a.status, headers: h });
    } catch { return unknownCharge(pending); }
    if (st.status >= 400) return unknownCharge(
      `${pending} (${errorWords(st, c.key)})`);
    const j = json(st);
    const state = j ? s.state(j) : "waiting";
    if (state === "done") return fetchResult(c, s, name, h, a);
    if (typeof state === "object") return providerWords(
      `${name}: ${a.id} ended without a ${s.noun ?? "film"}: ${
        scrub(state.failed, c.key)}; its pages say it is not charged`);
    await c.sleep(s.pollMs);
  }
  try { await c.http({ method: s.cancelMethod ?? "PUT", url: a.cancel,
    headers: h }); }
  catch { /* the cancel is best effort */ }
  return unknownCharge(`${name}: ${a.id} was not ready in time and a `
    + "cancel was sent; whether money was taken is not known");
}

async function fetchResult(c: CallContext, s: QueueSpec, name: string,
  h: Record<string, string>, a: Addr) {
  let r: HttpResponse;
  try { r = await c.http({ method: "GET", url: a.result, headers: h });
  } catch { return unknownCharge(`${name}: ${a.id} done, result unread`); }
  const j = json(r);
  const noun = s.noun ?? "film";
  const url = r.status === 200 && j ? s.fileUrl(j) : undefined;
  if (!url || !isHttps(url)) return unknownCharge(`${name} ${
    errorWords(r, c.key)}: the request completed without a ${noun}`);
  let f: HttpResponse;
  try { f = await c.http({ method: "GET", url, headers: {} }); } catch {
    return unknownCharge(`${name}: ${a.id} made a ${noun} that `
      + "could not be fetched");
  }
  if (f.status !== 200 || f.body.length === 0) return unknownCharge(
    `${name}: ${a.id} made a ${noun} that could not be fetched`);
  const units = s.unitsHeader ? r.headers[s.unitsHeader.toLowerCase()]
    : undefined;
  return { ok: true as const, got: { bytes: f.body, id: a.id,
    ...(units ? { units } : {}) } };
}

const isHttps = (u: string) => {
  try { return new URL(u).protocol === "https:"; } catch { return false; }
};
