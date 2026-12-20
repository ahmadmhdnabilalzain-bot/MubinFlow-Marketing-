// The seam: one function sends a request. A test scripts it; a live
// run uses `fetch`. No other place sends anything out of the package.
import {
  connectRequest, postOutcome, postRequest, type ConnectIn, type PostIn,
  type Req,
} from "./rules";

export type Http = (r: Req) =>
  Promise<{ status: number; body: unknown }>;

export const fetchHttp: Http = async (r) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    redirect: "error", ...(r.body ? { body: r.body } : {}) });
  return { status: res.status, body: await res.json().catch(() => null) };
};

/** The agency's Zernio client; `apiKey` comes from Secrets. */
export function createZernio(o: { apiKey: string; http?: Http }) {
  const http = o.http ?? fetchHttp;
  return {
    /** The address the client's browser is sent to, posting only
     * unless the areas say more. */
    async connect(i: ConnectIn): Promise<string> {
      const r = await http(connectRequest(o.apiKey, i));
      const url = (r.body as { authUrl?: unknown } | null)?.authUrl;
      if (r.status !== 200 || typeof url !== "string") {
        throw new Error(`connect failed: ${r.status}`);
      }
      return url;
    },
    async post(i: PostIn) {
      const r = await http(postRequest(o.apiKey, i));
      return { outcome: postOutcome(r.status, r.body), body: r.body };
    },
  };
}
