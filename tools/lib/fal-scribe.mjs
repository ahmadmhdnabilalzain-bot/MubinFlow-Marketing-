// Speech-to-text through fal: ElevenLabs Scribe v2, hosted by fal.ai at
// fal-ai/elevenlabs/speech-to-text/scribe-v2 (read 2026-12-18). The
// direct ElevenLabs call needs a permission this key lacks (401); fal's
// queue is open to the proxy. Input and output are checked against a
// snapshot of fal's own schema (fal-scribe-v2.schema.json), so a change
// on either side fails here, loudly, and not in a note.
//
// One request: submit to queue.fal.run, poll the status address, read
// the response address. The sound goes in the request as a data URI
// (fal accepts them as file input); fal's CDN upload needs a key the
// proxy does not hold for rest.fal.ai. Metered through the usage gateway.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { jobKey, paidJobsDir } from './paid-jobs.mjs';
import { atPlace, placeNow } from './paid-place.mjs';
import { marked } from './paid-mark.mjs';
import { queuedOnce, resultOf } from './paid-queue-door.mjs';
import { gatedFetch } from './usage.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SCRIBE_SCHEMA = JSON.parse(fs.readFileSync(
  path.join(HERE, 'fal-scribe-v2.schema.json'), 'utf8'));
export const SCRIBE_ENDPOINT = SCRIBE_SCHEMA.endpoint;
const BASE = `https://queue.fal.run/${SCRIBE_ENDPOINT}`;
/** The proxy replaces this header; the value is never a real key. */
const AUTH = { authorization: 'Key x', 'content-type': 'application/json' };
/** A request body above this is refused: the queue takes a few MB. */
export const MAX_AUDIO_BYTES = 6_000_000;
export const POLL_MS = 2000;
export const WAIT_MS = 300_000;

/** The problems of a value against the snapshot's schema (a small
 * reader: type, anyOf, required, properties, items, $ref, maxItems). */
export function schemaProblems(v, s, at = 'value') {
  if (s.$ref) return schemaProblems(v, SCRIBE_SCHEMA.word, at);
  if (s.anyOf) {
    const all = s.anyOf.map((x) => schemaProblems(v, x, at));
    return all.some((p) => p.length === 0) ? [] : all[0];
  }
  const kind = v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
  const ok = s.type === 'number' ? kind === 'number' : kind === s.type;
  if (!ok) return [`${at} is ${kind}, not ${s.type}`];
  if (s.type === 'array') {
    const own = s.maxItems !== undefined && v.length > s.maxItems
      ? [`${at} has ${v.length} items, over ${s.maxItems}`] : [];
    return own.concat(v.flatMap((x, i) => schemaProblems(x, s.items,
      `${at}[${i}]`)));
  }
  if (s.type !== 'object') return [];
  const out = (s.required ?? []).filter((k) => !(k in v))
    .map((k) => `${at}.${k} is missing`);
  for (const [k, x] of Object.entries(v)) {
    if (s.properties?.[k]) {
      out.push(...schemaProblems(x, s.properties[k], `${at}.${k}`));
    } else if (at.startsWith('input')) {
      out.push(`${at}.${k} is not in fal's schema`);
    }
  }
  return out;
}

export const inputProblems = (i) => schemaProblems(i,
  SCRIBE_SCHEMA.input, 'input');

/** The request body: the sound as a data URI, nothing else unless
 * asked. Throws when it does not match fal's schema. */
export function scribeInput(bytes, { language, keyterms } = {}) {
  if (!(bytes?.length > 0)) throw new Error('fal scribe: no sound');
  if (bytes.length > MAX_AUDIO_BYTES) {
    throw new Error(`fal scribe: the sound is ${bytes.length} bytes; the `
      + `most one request takes is ${MAX_AUDIO_BYTES}`);
  }
  const input = {
    audio_url: `data:audio/mpeg;base64,${Buffer.from(bytes)
      .toString('base64')}`,
    diarize: false, tag_audio_events: false,
    ...(language ? { language_code: language } : {}),
    ...(keyterms?.length ? { keyterms } : {}) };
  const bad = inputProblems(input);
  if (bad.length) throw new Error(`fal scribe input: ${bad.join('; ')}`);
  return input;
}

/** The answer, checked against fal's schema. Throws when it differs. */
export function scribeOutput(j) {
  const bad = schemaProblems(j, SCRIBE_SCHEMA.output, 'output');
  if (bad.length) throw new Error(`fal scribe output: ${bad.join('; ')}`);
  return j;
}

const words = (s) => String(s);

async function json(res, what) {
  const text = await res.text();
  if (!res.ok) throw new Error(`fal scribe ${what} ${res.status}: `
    + words(text));
  try { return JSON.parse(text); } catch {
    throw new Error(`fal scribe ${what}: the answer was not JSON`);
  }
}

/** Runs Scribe v2 on sound bytes; returns fal's output. `send` and
 * `sleep` are seams for tests; one paid POST, the rest are reads. The job
 * and its answer are kept in `jobs` until the caller lets go of what
 * `onRecord` names. */
export async function scribeRun(bytes, opts = {}) {
  const { send = gatedFetch, sleep = (ms) => new Promise(
    (r) => setTimeout(r, ms)), waitMs = WAIT_MS,
  jobs = paidJobsDir(), onRecord } = opts;
  const body = JSON.stringify(scribeInput(bytes, opts));
  const wait = async (q) => {
    for (let t = 0; ; t += POLL_MS) {
      const s = await json(await send(q.status_url, { headers: AUTH }),
        'status');
      if (s.status === 'COMPLETED') break;
      if (t >= waitMs) throw new Error(`fal scribe: not done in ${waitMs} `
        + `ms (request ${q.request_id})`);
      await sleep(POLL_MS);
    }
    return resultOf(await send(q.response_url, { headers: AUTH }),
      (res) => json(res, 'response'));
  };
  // the piece of a transcript is its sound, where no caller names one
  const own = placeNow() ? (run) => run()
    : (run) => atPlace(`transcript/${jobKey(body)}`, run);
  const got = await own(() => queuedOnce({ jobs, url: BASE, body, wait,
    send: () => marked(send)(BASE, { method: 'POST', headers: AUTH, body }),
    read: (res) => json(res, 'submit'),
    job: (q) => {
      if (!q.status_url || !q.response_url) {
        throw new Error('fal scribe submit: no status or response address');
      }
      const { request_id, status_url, response_url } = q;
      return { request_id, status_url, response_url };
    } }));
  if (got.record) onRecord?.(got.record);
  return scribeOutput(got.answer);
}

/** A read answer (readScribe's) as the take-check's transcript: no
 * cost of its own, the call was metered through the gateway. */
export const scribeTranscript = (j) => ({ ok: true, cost: 0,
  costBasis: 'usage', transcript: { service: 'scribe',
    model: 'scribe-v2', language: j.language, words: j.words,
    durationSeconds: j.seconds ?? 0 } });
