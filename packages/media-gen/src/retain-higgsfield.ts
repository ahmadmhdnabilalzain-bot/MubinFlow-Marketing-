// The Higgsfield deletion call: `DELETE /requests/{request_id}` on
// https://api.higgsfield.ai, auth `Key <id>:<secret>` (pages named in
// `retain-offers.ts`, read 2026-12-10). The send seam is a function so
// a test scripts the provider; the key stays in one header.
import type { Deleter } from "./retain-types";

/** One DELETE, as the seam makes it. */
export type DeleteRequest = {
  method: "DELETE"; url: string; headers: Record<string, string>;
};
export type DeleteSend = (r: DeleteRequest) =>
  Promise<{ status: number; body?: Uint8Array }>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A deleter for Higgsfield. The id is checked first so nothing odd
 * reaches the address. */
export function higgsfieldDeleter(send: DeleteSend,
  key: string): Deleter {
  return async (requestId) => {
    if (!UUID.test(requestId)) {
      return { status: 0, detail: "the request id is not a UUID" };
    }
    const r = await send({ method: "DELETE",
      url: `https://api.higgsfield.ai/requests/${requestId}`,
      headers: { authorization: `Key ${key}` } });
    let detail: string | undefined;
    try {
      const text = new TextDecoder().decode(r.body ?? new Uint8Array());
      const j = JSON.parse(text);
      if (typeof j?.detail === "string") detail = j.detail;
    } catch { /* the body was not JSON */ }
    return { status: r.status, ...(detail ? { detail } : {}) };
  };
}
