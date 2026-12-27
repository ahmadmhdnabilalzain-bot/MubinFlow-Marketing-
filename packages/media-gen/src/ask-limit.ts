// The one limit on a paid send (the count and the hold:
// tools/lib/paid-asks.mjs): the same ask of an order goes out twice at
// most. Every send of this package that buys something passes here.
import { createHash } from "node:crypto";
import { asking } from "../../../tools/lib/paid-asks.mjs";
import { jobKey, scope } from "../../../tools/lib/paid-jobs.mjs";
import { STOPPED, stoppedNow } from "../../../tools/lib/stop-look.mjs";

export type Ask = {
  /** The paid jobs folder; no count without one (a scripted test). */
  jobs?: string | undefined; client?: string | undefined;
  work?: string | undefined;
  url: string; body: unknown;
  /** A person released this send: exactly one, past the count. */
  released?: boolean | undefined;
};

/** A send that cost nothing is not counted. */
const FREE = /did not accept the key|nothing was sent/;

const hashed = (_k: string, v: unknown) => v instanceof Uint8Array
  ? createHash("sha256").update(v).digest("hex") : v;

/** `send`, unless this ask has failed twice: then `held(why)`. */
export async function limited<T extends { ok: boolean }, H>(a: Ask,
  send: () => Promise<T>, held: (why: string) => H): Promise<T | H> {
  // a declared stop is looked for last, before the send is marked
  if (await stoppedNow()) return held(STOPPED);
  if (!a.jobs || a.released) return send();
  const ask = asking(a.jobs, jobKey("ask", scope(a.client), a.work ?? "",
    a.url, JSON.stringify(a.body, hashed)));
  if (ask.refused !== undefined) return held(ask.refused);
  const got = await send().catch((e: unknown) => {
    ask.failed(e);
    throw e;
  });
  const why = (got as { message?: string }).message ?? "";
  if (got.ok) ask.done();
  else if (FREE.test(why)) ask.unsent();
  else ask.failed(why);
  return got;
}
