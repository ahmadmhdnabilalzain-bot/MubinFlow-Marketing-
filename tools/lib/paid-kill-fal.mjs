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

/** `http(r)` of the queue: submit, status, result, file. */
export const fakeFal = (log) => async (r) => {
  const url = new URL(r.url);
  if (r.method === 'POST') {
    real.appendFileSync(log, `${url.pathname}\n`);
    // the run dies after the provider took it, before the id is known
    if (process.env.DIE_ON_SUBMIT) process.kill(process.pid, 'SIGKILL');
    const id = `r-${submits(log)}`;
    const at = `https://queue.fal.run/x/requests/${id}`;
    return json({ request_id: id, status_url: `${at}/status`,
      response_url: at, cancel_url: `${at}/cancel` });
  }
  const id = url.pathname.match(/r-(\d+)/)?.[1];
  if (url.host === 'files.fal.media') {
    return { status: 200, headers: {}, body: madeBytes(id) };
  }
  if (url.pathname.endsWith('/status')) {
    return json({ status: 'COMPLETED' });
  }
  const file = { url: `https://files.fal.media/r-${id}` };
  return json({ images: [file], video: file });
};
