// What the two ElevenLabs adapters share: one POST that answers with
// audio, and the reading of its refusals. Written from
// https://elevenlabs.io/docs/api-reference/text-to-speech/convert,
// /music/compose and /docs/eleven-api/resources/errors, read on
// 2026-12-06. The key goes in the `xi-api-key` header alone. The
// pages state no billed figure in an answer, so cost is by table.
import { limited } from "./ask-limit";
import {
  noPlan, errorWords, keyRefused, providerWords, notSent, unknownCharge,
} from "./answer";
import type { CallContext, Failure } from "./types";

export const ELEVEN_BASE = "https://api.elevenlabs.io";

/** Makes the one paid call and returns the audio bytes. */
export async function postAudio(c: CallContext, path: string, body: object):
Promise<{ ok: true; bytes: Uint8Array } | Failure> {
  const unplanned = noPlan(c.planId);
  if (unplanned) return unplanned;
  return limited({ jobs: c.jobs, client: c.client, work: c.work, url: path,
    body }, () => audioOf(c, path, body), (why): Failure => ({ ok: false,
    code: "render-refused", message: `elevenlabs: ${why}` }));
}

async function audioOf(c: CallContext, path: string, body: object):
Promise<{ ok: true; bytes: Uint8Array } | Failure> {
  let res;
  try {
    res = await c.http({ method: "POST", url: `${ELEVEN_BASE}${path}`,
      headers: { "content-type": "application/json",
        "xi-api-key": c.key }, body: JSON.stringify(body) });
  } catch (e) {
    return notSent("elevenlabs", e)
      ?? unknownCharge("elevenlabs: the call went out and no answer "
      + "came; whether money was taken is not known");
  }
  if (res.status === 401 || res.status === 403) {
    return keyRefused("elevenlabs", "the elevenlabs key");
  }
  if (res.status < 200 || res.status > 299) {
    return providerWords(`elevenlabs ${errorWords(res, c.key)}`);
  }
  const type = res.headers["content-type"] ?? "";
  if (!type.startsWith("audio/") && !type.startsWith("application/octet")) {
    return providerWords("elevenlabs: the answer was not audio");
  }
  return { ok: true, bytes: res.body };
}
