// The HTTP seam: the platform's `fetch`, and a bound on how long one
// call may take. A timed-out call throws; the adapters turn that into
// "money may have been taken", never into a retry.
import { gatedHttp } from "../../../tools/lib/usage.mjs";
import type { Http } from "./types";

/** The real seam: `fetch` through the usage gateway (LEDGER 4la), so
 * every paid call is metered, capped and recorded to its job. Headers
 * are lower-cased and bytes returned. */
export const fetchHttp: Http = (r) => gatedHttp(r);

/** Bounds each call of `http` to `ms` milliseconds. */
export function withTimeout(http: Http, ms: number): Http {
  return (r) => new Promise((resolve, reject) => {
    const stop = new AbortController();
    const t = setTimeout(() => {
      const late = new Error("timed out");
      late.name = "TimeoutError";
      stop.abort(late);
      reject(late);
    }, ms);
    http({ ...r, signal: stop.signal }).then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); });
  });
}
