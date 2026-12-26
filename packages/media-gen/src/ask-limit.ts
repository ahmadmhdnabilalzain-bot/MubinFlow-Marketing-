// The one limit on a paid send (the count and the hold:
// tools/lib/paid-asks.mjs): the same ask of an order goes out twice at
// most. Every send of this package that buys something passes here.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { asking } from "../../../tools/lib/paid-asks.mjs";
import { jobKey, scope } from "../../../tools/lib/paid-jobs.mjs";

export type Ask = {
  /** The paid jobs folder; no count without one (a scripted test). */
  jobs?: string | undefined; client?: string | undefined;
  work?: string | undefined;
  url: string; body: unknown;
};

/** A send that cost nothing is not counted. */
const FREE = /did not accept the key|nothing was sent|answer lost/;

const hashed = (_k: string, v: unknown) => v instanceof Uint8Array
  ? createHash("sha256").update(v).digest("hex") : v;

const keyOfAsk = (a: Ask) => jobKey("ask", scope(a.client), a.work ?? "",
  a.url, JSON.stringify(a.body, hashed));

/** Forgets the count of an ask whose send is held as lost: only a person's
 * release lets one more go. */
export const clearAsk = (a: Ask) => {
  if (a.jobs) fs.rmSync(path.join(a.jobs, "asks", keyOfAsk(a)),
    { recursive: true, force: true });
};

/** `send`, unless this ask has failed twice: then `held(why)`. */
export async function limited<T extends { ok: boolean }, H>(a: Ask,
  send: () => Promise<T>, held: (why: string) => H): Promise<T | H> {
  if (!a.jobs) return send();
  const ask = asking(a.jobs, keyOfAsk(a));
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
