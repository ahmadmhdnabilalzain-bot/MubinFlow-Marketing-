// A fal that lives in one log file, so it outlives the run that is killed:
// every submit is written there, and a job asked for later is still there.
import { real } from './paid-kill-fs.mjs';
import { standInPng } from './social-pictures.mjs';

export function submits(log) {
  try {
    return real.readFileSync(log, 'utf8').split('\n').filter(Boolean).length;
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    return 0;
  }
}

const box = (type, body) => {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(8 + body.length);
  head.write(type, 4, 'latin1');
  return Buffer.concat([head, body]);
};

/** Whole small files, each ending in `made-<n>`: a cut one is not filed. */
export function madeBytes(n, kind = 'png') {
  const tag = Buffer.from(`made-${n}`);
  // long enough that a cut answer is a cut one
  const pad = Buffer.alloc(16);
  if (kind === 'mp4') {
    const times = Buffer.alloc(20);
    times.writeUInt32BE(1000, 12);
    times.writeUInt32BE(1000, 16);
    return Buffer.concat([box('ftyp', Buffer.from('isom0000')),
      box('moov', box('mvhd', times)), box('free', tag)]);
  }
  if (kind === 'glb') {
    const head = Buffer.alloc(12);
    head.write('glTF');
    head.writeUInt32LE(12 + pad.length + tag.length, 8);
    return Buffer.concat([head, pad, tag]);
  }
  const start = kind === 'mp3'
    ? Buffer.from([73, 68, 51, 3, 0, 0, 0, 0, 0, 0, 255, 251])
    : standInPng();
  return Buffer.concat([start, tag]);
}

const kindOf = (endpoint) => (endpoint.includes('hunyuan') ? 'glb'
  : /video|happy-wan/.test(endpoint) ? 'mp4' : 'png');

const json = (body) => ({ status: 200,
  headers: { 'content-type': 'application/json' },
  body: new TextEncoder().encode(JSON.stringify(body)) });

const bytes = (type, body) => ({ status: 200,
  headers: { 'content-type': type }, body });

/** What a finished job answers, by the endpoint it was sent to. */
function answer(endpoint, id) {
  if (endpoint.includes('speech-to-text')) {
    return json({ language_code: 'eng', language_probability: 0.9,
      text: `made-${id}`, words: [
      { text: `made-${id}`, start: 0, end: 1, type: 'word' }] });
  }
  const file = { url: `https://files.fal.media/r-${id}.${
    kindOf(endpoint)}` };
  return json({ images: [file], video: file, model_glb: file });
}

/** `http(r)` of the queue (submit, status, result, file) and of
 * ElevenLabs, whose one call answers with the sound itself. */
export const fakeFal = (log) => async (r) => {
  const url = new URL(r.url);
  if (r.method === 'POST') {
    real.appendFileSync(log, `${url.pathname}\n`);
    // the run dies after the provider took it, before anything is known
    if (process.env.DIE_ON_SUBMIT) process.kill(process.pid, 'SIGKILL');
    if (process.env.REFUSE_SUBMIT) {
      return { ...json({ detail: 'not taken' }), status: 422 };
    }
    if (url.host === 'api.elevenlabs.io') {
      return bytes('audio/mpeg', madeBytes(submits(log), 'mp3'));
    }
    const id = `r-${submits(log)}`;
    const at = `https://queue.fal.run${url.pathname}/requests/${id}`;
    return json({ request_id: id, status_url: `${at}/status`,
      response_url: at, cancel_url: `${at}/cancel` });
  }
  const id = url.pathname.match(/r-(\d+)/)?.[1];
  if (url.host === 'files.fal.media') {
    return bytes('application/octet-stream',
      madeBytes(id, url.pathname.split('.').pop()));
  }
  if (url.pathname.endsWith('/status')) {
    return json({ status: 'COMPLETED' });
  }
  return answer(url.pathname, id);
};
