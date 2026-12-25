// Speech to text as the host calls it: the Scribe key is opened from
// the Secrets port for one call (keys.ts) and the Gemini call goes
// through the relay when one is set. Each call is bounded in time and
// never repeated; a timeout is "money may have been taken".
import { paidJobsDir } from "../../../tools/lib/paid-jobs.mjs";
import {
  hasArabicScript, isArabicCode, NO_ARABIC_TRANSCRIBER,
} from "./arabic-guard";
import { openKey } from "./keys";
import { fetchHttp, withTimeout } from "./http";
import { crossCheck, type Agreement } from "./stt-compare";
import { geminiTranscribe } from "./stt-gemini";
import { scribeTranscribe } from "./stt-scribe";
import type { SttAudio, SttOptions, SttResult } from "./stt-types";
import type { FirstShotGate } from "./first-shot";
import type { Http, KeyConfig } from "./types";

export type SttRun = {
  /** The gate before a paid call (LEDGER 4eb) and the client it is
   * for: a reading with no ticket is refused before a key opens. */
  firstShot: FirstShotGate; client: string;
  keys: KeyConfig; http?: Http; timeoutMs?: number;
  /** The Gemini relay base (relay.ts); unset: the google key is used. */
  geminiRelay?: string;
};

/** Where a real call's asks are counted (ask-limit.ts). */
const counted = (r: SttRun) => ({ client: r.client,
  ...(r.http ? {} : { jobs: paidJobsDir() }) });

/** The main reading: Scribe. */
export async function speechToText(r: SttRun, audio: SttAudio,
  o: SttOptions = {}): Promise<SttResult> {
  const pass = r.firstShot.consume(r.client, { provider: "elevenlabs" });
  if (!pass.ok) return { ok: false, code: "invalid-input",
    message: pass.message } as SttResult;
  const k = await openKey(r.keys, "elevenlabs");
  if (!k.ok) return { ok: false, code: "not-connected",
    message: k.message };
  return scribeTranscribe({ key: k.key, ...counted(r),
    http: withTimeout(r.http ?? fetchHttp, r.timeoutMs ?? 600_000) },
  audio, o);
}

/** Scribe's reading and a Gemini reading, with how far they agree.
 * Both are paid; Gemini's failure leaves Scribe's words in place. */
export async function speechToTextChecked(r: SttRun, audio: SttAudio,
  o: SttOptions = {}): Promise<SttResult & { check?: Agreement;
  checkFailed?: string }> {
  const main = await speechToText(r, audio, o);
  if (!main.ok) return main;
  // LEDGER 4mn: Arabic speech is never sent to Gemini for a check.
  if (isArabicCode(o.language) || isArabicCode(main.transcript.language)
    || (o.terms ?? []).some(hasArabicScript)) {
    return { ...main, checkFailed: NO_ARABIC_TRANSCRIBER };
  }
  let key = "";
  const pass = r.firstShot.consume(r.client, { provider: "google" });
  if (!pass.ok) return { ...main, checkFailed: pass.message };
  if (r.geminiRelay === undefined) {
    const k = await openKey(r.keys, "google");
    if (!k.ok) return { ...main, checkFailed: k.message };
    key = k.key;
  }
  const second = await geminiTranscribe({ key, ...counted(r),
    http: withTimeout(r.http ?? fetchHttp, r.timeoutMs ?? 600_000),
    ...(r.geminiRelay === undefined ? {} : { relay: r.geminiRelay }) },
  audio, o);
  if (!second.ok) return { ...main, checkFailed: second.message };
  return { ...main, cost: main.cost + second.cost,
    check: crossCheck(main.transcript, second.transcript) };
}
