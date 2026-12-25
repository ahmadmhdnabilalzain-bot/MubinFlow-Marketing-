// The free live proof of the film's assembly (parity T23):
// `node --import tsx tools/genfilm-assemble-proof.mjs [model]`.
// Real: ffmpeg, the beat grid, the cut finder, faster-whisper, pysubs2.
// Stood in (paid): shots, voice, music bed.
// Prints the film's record and measures.
import 'tsx';
import path from 'node:path';
import { made } from './lib/genfilm-assemble-run.mjs';
import { probeOf, run } from './lib/genfilm-proof-doors.mjs';
import { finishText } from './lib/social-genfilm-finish.mjs';

const model = process.argv[2] ?? 'small';
const a = await made({ model });
const f = a.r.finish ?? {};
const file = path.join(a.dir, 'p1.mp4');
console.log('film:', JSON.stringify(probeOf(file)));
console.log('error:', a.r.error ?? 'none');
console.log('beat:', JSON.stringify(f.beat, null, 1));
console.log('captions:', JSON.stringify(f.captions));
console.log('loudness:', JSON.stringify(f.loudness));
console.log('score:', JSON.stringify(f.score), 'spend USD', a.r.spendUsd);
console.log('seat text:', finishText(f));
const srt = path.join(a.dir, 'p1-captions.srt');
console.log('srt:\n' + run('cat', [srt]));
console.log('audio codec:', run('ffprobe', ['-v', 'error', '-select_streams',
  'a:0', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0', file])
  .trim());
