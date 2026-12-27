// The readers of the profile study (LEDGER 4um, 4ox, 4ou, 4oy, 4ui).
// Claude reads still pictures and the Gemini sheet, never frames cut
// from a film (4ox). Gemini Flash watches each reel and writes the
// 4ou/4oy sheet (tools/lib/motion-gemini.mjs: describeVideo). Every
// call goes through the usage gateway under a job, the service
// social-content and the pool door; Claude through claudeAsk, which
// starts the command with spawnClaude. No cap stops a call (4ui).
import 'tsx';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
export { askClaude } from './lib/study-claude.mjs';
import { describeVideo } from './lib/motion-gemini.mjs';
import { writeAtomic } from './lib/atomic-write.mjs';
import { answeredMedia } from './lib/paid-answers.mjs';
import { assertStudyWatch } from './lib/film-watch-hold.mjs';
import { UnseenPiece } from './lib/seen-piece.mjs';
import { gatedFetch, jobDir, withUsage, writeCap } from './lib/usage.mjs';
import { parseAnswer } from './lib/motion-gemini.mjs';

export const JOB = 'INT-social-study';
export const SERVICE = 'social-content';
const FAL = 'https://queue.fal.run/openrouter/router/video';
export const WATCH_MODEL = 'google/gemini-3-flash-preview';
/** The proxy replaces this header; the value is never a real key. */
const AUTH = { authorization: 'Key x', 'content-type': 'application/json' };

export const usageOf = (role, root) => ({ job: JOB, step: 'social-study',
  role, service: SERVICE, ...(root ? { root } : {}) });

/** The seam for a session that holds no Google key: Gemini Flash is
 * reached through fal's video-understanding (LEDGER 4ud names Gemini;
 * fal holds the credential here). Answers like motion-gemini's `ask`:
 * { answer, model }. The film goes as a data URI. */
/** What fal reported each Gemini pass cost, in dollars (4ui: logged). */
export const FAL_COSTS = [];

export const falAsk = (bytes, mime, prompt, usage, reading,
  send = falRun) => withUsage(usage, () => answeredMedia({ via: 'fal',
  model: WATCH_MODEL, mime, prompt, film: bytes },
() => send(bytes, mime, prompt), reading));
falAsk.paidStudy = true;

async function falRun(bytes, mime, prompt) {
  assertStudyWatch();
  const film = `data:${mime};base64,${Buffer.from(bytes)
    .toString('base64')}`;
  const body = JSON.stringify({ model: WATCH_MODEL, prompt,
    video_urls: [film] });
  const q = await (await gatedFetch(FAL, { method: 'POST', headers: AUTH,
    body })).json();
  if (!q.status_url) throw new Error(`fal: ${JSON.stringify(q).slice(0, 200)}`);
  for (let t = 0; t < 300000; t += 3000) {
    await new Promise((ok) => setTimeout(ok, 3000));
    const s = await (await gatedFetch(q.status_url, { headers: AUTH })).json();
    if (s.status === 'COMPLETED') break;
  }
  const out = await (await gatedFetch(q.response_url,
    { headers: AUTH })).json();
  FAL_COSTS.push(out.usage?.cost ?? null);
  const tokensIn = out.usage?.prompt_tokens;
  if (tokensIn === undefined) {
    throw new UnseenPiece('fal states no input token count');
  }
  return { answer: parseAnswer(out.output ?? ''), model: WATCH_MODEL,
    tokensIn };
}

/** One film's sheet by Gemini: { note, problems }. A sheet once made is
 * filed in the study job's folder under the film, the pass and what was
 * asked, so a run again buys nothing; never in the repository's store.
 * `pass` tells the independent watches of one film apart. */
export async function watchReel(film, { askFn, root, date, why,
  pass = 1 } = {}) {
  const store = path.join(jobDir(process.env.MF_JOBS_ROOT ?? root, JOB),
    'watches');
  const file = path.join(store, `${crypto.createHash('sha256')
    .update(fs.readFileSync(film)).update(JSON.stringify([why ?? '', pass]))
    .digest('hex').slice(0, 32)}.json`);
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const r = await describeVideo(film, { usage: usageOf('film-editor',
    root), date: date ?? new Date().toISOString().slice(0, 10),
  root: store, askFn, withVoice: false, analystAsks: why });
  const out = { note: r.note, problems: r.problems ?? [] };
  // a sheet that was refused is asked again
  if (out.note) {
    fs.mkdirSync(store, { recursive: true });
    writeAtomic(file, `${JSON.stringify(out)}\n`);
  }
  return out;
}

/** Opens the internal job folder under `root` (the order flow's own
 * root when it sets MF_JOBS_ROOT). The file holds a ceiling no study
 * comes near; no cap stops a call (LEDGER 4ui), the cost is logged. */
export function openJob(root) {
  process.env.MF_JOBS_ROOT ??= root;
  writeCap(jobDir(process.env.MF_JOBS_ROOT, JOB), 1000);
}
