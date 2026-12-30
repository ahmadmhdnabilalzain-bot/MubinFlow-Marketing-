// One look at a fal job already accepted, for the host's paid sweep
// (tools/lib/paid-sweep.mjs): status, result and file reads only, no
// waiting and no cancel. The proxy adds the key.
import { falSpec } from "./adapter-fal";
import { look } from "./queue-film";
import type { CallContext, Http, PaidJob } from "./types";

export async function lookPaid(how: { endpoint: string; noun: string;
  client?: string }, job: PaidJob, http: Http) {
  const c: CallContext = { client: how.client ?? "agency", key: "x", http,
    timeoutMs: 1, filmDelivery: "inline", sleep: async () => {},
    ceilings: {}, references: [] };
  const spec = falSpec(how.endpoint, {}, how.noun);
  // a dub answers with its sound
  if (how.noun === "dubbed sound") spec.fileUrl = (j) => j.audio?.url;
  return look(c, spec, "fal",
    { authorization: `Key ${c.key}` }, job, undefined, { once: true });
}
