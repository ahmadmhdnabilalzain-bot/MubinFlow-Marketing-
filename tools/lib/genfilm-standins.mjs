// `--requests` of the free live run: free stand-ins for every paid door
// up to the first real shot, so that the request a real shot would send
// can be read with its files. The writer and the film producer are real.
// Nothing is bought; the pictures are grey and are judged by nobody.
import fs from 'node:fs';
import path from 'node:path';
import { RECORD } from './social-genfilm-models.mjs';
import { ffmpeg } from './social-genfilm-ffmpeg.mjs';

function made(work, name, args) {
  const file = path.join(work, name);
  if (!fs.existsSync(file)) ffmpeg([...args, file]);
  return fs.readFileSync(file);
}

const shown = ({ shot, fn, model = 'happy_wan', seconds, names = [], refs
  = [], video, audio, prompt }) => [`shot ${shot}: ${fn} on ${model}, ${
  seconds} s`, ...names.map((n, i) => (i < refs.length
  ? `  reference ${i + 1}: ${n} (${refs[i].length} bytes)`
  : `  video: ${n} (${video?.length} bytes)`)),
...(refs.length > names.length ? ['  and the end frame'] : []),
...(audio ? [`  voice: ${audio.length} bytes`] : []), `  prompt: ${prompt}`]
  .join('\n');

/** `ports` with stand-ins; every shot asked for is pushed to `asked`. */
export function standIns(ports, { work, asked, reached }) {
  const record = path.join(work, 'model-record.json');
  fs.copyFileSync(RECORD, record);
  const grey = () => made(work, 'grey.png', ['-f', 'lavfi', '-i',
    'color=gray:s=1080x1920', '-frames:v', '1']);
  const clip = () => made(work, 'grey.mp4', ['-f', 'lavfi', '-i',
    'color=gray:s=360x640:d=4:r=24', '-pix_fmt', 'yuv420p']);
  const free = (bytes) => ({ bytes, costUsd: 0 });
  return { ...ports, modelRecord: record, faces: async () => 1,
    speech: async () => free(made(work, 'quiet.mp3', ['-f', 'lavfi', '-i',
      'anullsrc', '-t', '3'])),
    castVoice: async () => ({ voiceId: 'v-en-1', name: 'Stand-in',
      reason: 'a stand-in run casts no real voice' }),
    voiceCheck: async () => ({ verdict: 'not run', reason: 'stand-in' }),
    async shot(a) {
      asked.push(shown(a));
      if (String(a.shot).startsWith('test')) return free(clip());
      reached.push('shot');
      throw new Error('paid door shot: its request is printed');
    },
    parts: { ...ports.parts, picture: async () => free(grey()),
      judge: async () => ({ believed: true, change: '' }),
      choose: async () => 0,
      verdict: async ({ takes }) => ({ pass: true, judged: 'stand-in',
        moreReal: takes[0].model }) } };
}
