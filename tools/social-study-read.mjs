// The readers of the profile study (LEDGER 4um, 4ox, 4ou, 4oy, 4ui).
// Claude reads still pictures and the Gemini sheet, never frames cut
// from a film (4ox). Gemini Flash watches each reel and writes the
// 4ou/4oy sheet (tools/lib/motion-gemini.mjs: describeVideo). Every
// call goes through the usage gateway under a job, the service
// social-content and the pool door; Claude through claudeAsk, which
// starts the command with spawnClaude. No cap stops a call (4ui).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { describeVideo } from './lib/motion-gemini.mjs';
import { gatedFetch, withUsage } from './lib/usage.mjs';
import { parseAnswer } from './lib/motion-gemini.mjs';

export const JOB = 'INT-social-study';
export const SERVICE = 'social-content';
const FAL = 'https://queue.fal.run/fal-ai/video-understanding';
/** The proxy replaces this header; the value is never a real key. */
const AUTH = { authorization: 'Key x', 'content-type': 'application/json' };

export const usageOf = (role, root) => ({ job: JOB, step: 'social-study',
  role, service: SERVICE, ...(root ? { root } : {}) });

/** One Claude call on still pictures and text: { text, costUsd }. */
export function askClaude({ task, stills = [], system = '', root,
  model = 'claude-sonnet-5-5' }) {
  const files = stills.map((f) => ({ name: path.basename(f),
    bytes: new Uint8Array(fs.readFileSync(f)) }));
  return withUsage(usageOf('social-study', root), () => claudeAsk({
    model, system, task, files }));
}

/** The seam for a session that holds no Google key: Gemini Flash is
 * reached through fal's video-understanding (LEDGER 4ud names Gemini;
 * fal holds the credential here). Answers like motion-gemini's `ask`:
 * { answer, model }. The film goes as a data URI. */
export async function falAsk(bytes, mime, prompt) {
  const body = JSON.stringify({ prompt, video_url: `data:${mime};base64,`
    + Buffer.from(bytes).toString('base64'), detailed_analysis: true });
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
  return { answer: parseAnswer(out.output ?? ''), model: 'gemini-flash-fal' };
}

/** One film's sheet by Gemini: { note, problems }. The note is kept in
 * a temporary folder, never in the repository's store. */
export async function watchReel(film, { askFn, root, date } = {}) {
  const store = fs.mkdtempSync(path.join(os.tmpdir(), 'study-notes-'));
  const r = await describeVideo(film, { usage: usageOf('motion-notes',
    root), date: date ?? new Date().toISOString().slice(0, 10),
  root: store, askFn, withVoice: false });
  return { note: r.note, problems: r.problems ?? [] };
}
