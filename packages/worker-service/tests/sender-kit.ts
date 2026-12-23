// A stand-in for the mail sender: it sends what was queued, and writes
// the record a real sender writes. Nothing leaves the test.
import type { ServiceRecords } from "../src/records";

/** Sends every queued message not yet sent, at `at`. */
export async function deliver(records: ServiceRecords, at: string) {
  for (const { key } of await records.list("client-message")) {
    if (await records.get("client-message-sent", key)) continue;
    await records.put("client-message-sent", key, { at });
  }
}

/** Records whose messages are sent as they are queued, while `up`. */
export function sending<R extends ServiceRecords>(records: R,
  up: () => boolean = () => true): R {
  return { ...records, put: async (c: string, k: string, v: unknown) => {
    await records.put(c, k, v);
    if (c === "client-message" && up()) {
      await records.put("client-message-sent", k,
        { at: (v as { at: string }).at });
    }
  } };
}
