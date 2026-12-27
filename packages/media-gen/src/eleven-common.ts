// What the two ElevenLabs adapters share: one POST that answers with
// audio, and the reading of its refusals. Written from
// https://elevenlabs.io/docs/api-reference/text-to-speech/convert,
// /music/compose and /docs/eleven-api/resources/errors, read on
// 2026-12-06. The key goes in the `xi-api-key` header alone. The
// pages state no billed figure in an answer, so cost is by table.
import { STOPPED, stoppedNow } from "../../../tools/lib/stop-look.mjs";
import { inProgress, jobKey, letGo, mayHaveBeenTaken, paidJobsDir,
  scope }
  from "../../../tools/lib/paid-jobs.mjs";
import { paidCall } from "../../../tools/lib/paid-call.mjs";
import { nextSlot } from "../../../tools/lib/paid-place.mjs";
import { marked } from "../../../tools/lib/paid-mark.mjs";
import {
  noPlan, errorWords, keyRefused, providerWords, notSent, unknownCharge,
} from "./answer";
import type { CallContext, Failure } from "./types";

export const ELEVEN_BASE = "https://api.elevenlabs.io";

/** Makes the one paid call and returns the audio bytes. The sound comes
 * with the answer and no job id (paid-call.mjs). */
export async function postAudio(c: CallContext, path: string, body: object):
Promise<{ ok: true; bytes: Uint8Array; record?: string } | Failure> {
  const unplanned = noPlan(c.planId);
  if (unplanned) return unplanned;
  const slot = nextSlot();
  const jobs = c.jobs ?? paidJobsDir();
  const key = jobKey("eleven", scope(c.client), c.work ?? "",
    path, slot ?? body);
  const got = await paidCall({ jobs, key, kind: "sound",
    piece: slot ?? c.work, limit: c.timeoutMs, asked: jobKey(path, body),
    how: { by: "answer", kind: "sound" },
    look: async () => ({ state: "unknown" }),
    send: async () => {
      // a declared stop is looked for last, before the send
      if (await stoppedNow()) {
        return { state: "unsent", why: STOPPED, no: providerWords(STOPPED) };
      }
      const r = await audioOf(c, path, body);
      if (r.ok) return { done: [r.bytes] };
      return { state: r.chargeUnknown ? "lost" : r.state ?? "refused",
        why: r.message, no: r };
    } });
  if (got.state === "busy") {
    return providerWords(inProgress("elevenlabs: this work"));
  }
  if (got.state === "lost") {
    return { ...unknownCharge(`elevenlabs: ${got.why}`), state: "lost" };
  }
  if (got.state !== "done") return { ...got.no, state: got.state };
  return { ok: true, bytes: got.files![0]!,
    ...(got.record ? { record: got.record } : {}) };
}

/** What a caller of `postAudio` passes on to whoever stores the sound. */
export const paidAt = (got: { record?: string }) => got.record
  ? { record: got.record, stored: () => letGo([got.record!]) } : {};

async function audioOf(c: CallContext, path: string, body: object):
Promise<{ ok: true; bytes: Uint8Array } | Failure> {
  let res;
  try {
    res = await marked(c.http)({ method: "POST",
      url: `${ELEVEN_BASE}${path}`,
      headers: { "content-type": "application/json",
        "xi-api-key": c.key }, body: JSON.stringify(body) });
  } catch (e) {
    const unsent = notSent("elevenlabs", e) ?? (mayHaveBeenTaken(e) ? null
      : providerWords("elevenlabs: nothing was sent (no connection)"));
    return unsent ? { ...unsent, state: "unsent" }
      : unknownCharge("elevenlabs: the call went out and no answer "
        + "came; whether money was taken is not known");
  }
  if (res.status === 401 || res.status === 403) {
    return { ...keyRefused("elevenlabs", "the elevenlabs key"),
      state: "unsent" };
  }
  // out of credit, or too many at once: the account's, not the request's
  if (res.status === 402 || res.status === 429) {
    return { ...providerWords(`elevenlabs ${errorWords(res, c.key)}`),
      state: "unsent" };
  }
  if (res.status < 200 || res.status > 299) {
    const words = `elevenlabs ${errorWords(res, c.key)}`;
    // a fault of theirs may have been billed: it is a lost answer
    return res.status >= 500 ? unknownCharge(words) : providerWords(words);
  }
  const type = res.headers["content-type"] ?? "";
  if (!type.startsWith("audio/") && !type.startsWith("application/octet")) {
    return unknownCharge("elevenlabs: the answer was not audio");
  }
  return { ok: true, bytes: res.body };
}
