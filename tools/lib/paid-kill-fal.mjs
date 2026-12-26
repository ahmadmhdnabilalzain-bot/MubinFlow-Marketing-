// A fal that lives in one log file, so it outlives the run that is killed:
// every submit is written there, and a job asked for later is still there.
import { real } from './paid-kill-fs.mjs';
import { standInPng } from './social-pictures.mjs';

export const submits = (log) => (real.existsSync(log)
  ? real.readFileSync(log, 'utf8').split('\n').filter(Boolean).length : 0);

export const madeBytes = (n) => Buffer.concat([standInPng(),
  Buffer.from(`made-${n}`)]);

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
  const file = { url: `https://files.fal.media/r-${id}` };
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
    if (url.host === 'api.elevenlabs.io') {
      return bytes('audio/mpeg', madeBytes(submits(log)));
    }
    const id = `r-${submits(log)}`;
    const at = `https://queue.fal.run${url.pathname}/requests/${id}`;
    return json({ request_id: id, status_url: `${at}/status`,
      response_url: at, cancel_url: `${at}/cancel` });
  }
  const id = url.pathname.match(/r-(\d+)/)?.[1];
  if (url.host === 'files.fal.media') {
    return bytes('application/octet-stream', madeBytes(id));
  }
  if (url.pathname.endsWith('/status')) {
    return json({ status: 'COMPLETED' });
  }
  return answer(url.pathname, id);
};
