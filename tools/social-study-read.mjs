// The two readers of the profile study (LEDGER 4um, 4ud, 4ui): Claude
// Sonnet through the Claude command line (pictures as image blocks;
// a film only as sampled frames) and Gemini Flash through fal (4ud:
// pictures and native video). Each call returns the answer, seconds
// and the cost the service reports; no cap stops a call (4ui).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const FAL = 'https://queue.fal.run';
const LEAN = ['--tools', '', '--system-prompt', 'You write exact reports.',
  '--disable-slash-commands', '--strict-mcp-config', '--mcp-config',
  '{"mcpServers":{}}', '--setting-sources', ''];

export const mime = (f) => ({ '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.mp4': 'video/mp4' })[path.extname(f)
  .toLowerCase()];

export const dataUri = (f) => `data:${mime(f)};base64,`
  + fs.readFileSync(f).toString('base64');

/** Frames of a film, one every `every` seconds, as png files. */
export function sampleFrames(film, dir, every = 2, max = 16) {
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, 'f%02d.jpg');
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', film, '-vf',
    `fps=1/${every},scale=360:-1`, '-frames:v', String(max), out]);
  return fs.readdirSync(dir).filter((x) => x.startsWith('f')).sort()
    .map((x) => path.join(dir, x));
}

/** One Claude call with pictures. Cost is the figure the command
 * reports. `model` is sonnet or haiku, never opus (LEDGER 4ge). */
export function claudeRead({ task, images = [], model = 'sonnet' }) {
  const content = [{ type: 'text', text: task }];
  for (const f of images) {
    content.push({ type: 'text', text: `[${path.basename(f)}]` },
      { type: 'image', source: { type: 'base64', media_type: mime(f),
        data: fs.readFileSync(f).toString('base64') } });
  }
  const line = JSON.stringify({ type: 'user', message: { role: 'user',
    content } });
  const t0 = Date.now();
  const r = spawnSync('claude', ['-p', '--model', model, '--verbose',
    '--input-format', 'stream-json', '--output-format', 'stream-json',
    ...LEAN], { input: `${line}\n`, cwd: fs.mkdtempSync(path.join(
    os.tmpdir(), 'study-')), encoding: 'utf8', maxBuffer: 1 << 28 });
  const last = r.stdout.trim().split('\n').map((l) => JSON.parse(l))
    .filter((e) => e.type === 'result').pop();
  return { text: last?.result ?? '', costUsd: last?.total_cost_usd ?? null,
    seconds: (Date.now() - t0) / 1000, usage: last?.usage ?? null };
}

// Node's own fetch ignores the session proxy that holds the fal
// credential, so every fal call goes through curl.
function curl(url, body) {
  const f = path.join(os.tmpdir(), `fal-${process.pid}-${Date.now()}.json`);
  const args = ['-s', '-m', '120', url];
  if (body) {
    fs.writeFileSync(f, JSON.stringify(body));
    args.push('-X', 'POST', '-H', 'Content-Type: application/json',
      '--data-binary', `@${f}`);
  }
  const r = spawnSync('curl', args, { encoding: 'utf8',
    maxBuffer: 1 << 28 });
  if (body) fs.unlinkSync(f);
  try { return JSON.parse(r.stdout); } catch { return { raw: r.stdout }; }
}

async function falRun(endpoint, body) {
  const t0 = Date.now();
  const s = curl(`${FAL}/${endpoint}`, body);
  if (!s.status_url) return { error: JSON.stringify(s).slice(0, 400) };
  for (let i = 0; i < 90; i++) {
    await new Promise((ok) => setTimeout(ok, 4000));
    const st = curl(s.status_url);
    if (st.status === 'COMPLETED') {
      return { out: curl(s.response_url), seconds: (Date.now() - t0) / 1000 };
    }
    if (st.error || st.status === 'FAILED') return { error: JSON.stringify(
      st).slice(0, 400) };
  }
  return { error: 'timed out' };
}

/** Gemini Flash on pictures, through fal. */
export async function geminiImages({ task, images,
  model = 'google/gemini-2.5-flash' }) {
  const r = await falRun('fal-ai/any-llm/vision', { model, prompt: task,
    image_urls: images.map(dataUri) });
  return { text: r.out?.output ?? '', usage: r.out?.usage ?? null,
    seconds: r.seconds, error: r.error };
}

/** Gemini Flash watching a film natively, through fal. */
export async function geminiVideo({ task, film }) {
  const r = await falRun('fal-ai/video-understanding', {
    video_url: dataUri(film), prompt: task, detailed_analysis: true });
  return { text: r.out?.output ?? '', usage: r.out?.usage ?? null,
    seconds: r.seconds, error: r.error };
}
