// The cases of tools/social-genfilm-assemble.test.mjs, run under tsx:
// the real tools on real clips (ffmpeg, the beat grid, the cut finder,
// faster-whisper, pysubs2) with the paid calls stood in (see
// genfilm-assemble-run.mjs). Prints one JSON line.
import path from 'node:path';
import { made } from './genfilm-assemble-run.mjs';
import { probeOf, run } from './genfilm-proof-doors.mjs';

const out = {};
const frameHash = (f, at) => run('ffmpeg', ['-v', 'error', '-ss', String(
  at), '-i', f, '-frames:v', '1', '-f', 'md5', '-']).trim();
const audioOf = (f) => run('ffprobe', ['-v', 'error', '-select_streams',
  'a:0', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0', f])
  .trim();

const a = await made();
out.error = a.r.error;
const fin = a.r.finish ?? {};
out.beat = fin.beat;
out.captions = fin.captions;
out.loud = fin.loudness;
const file = path.join(a.dir, 'p1.mp4');
out.probe = probeOf(file);
out.lengthMs = out.probe.lengthMs;
const rows = fin.beat?.cuts ?? [];
out.expectS = (rows.at(-1)?.to ?? 0) + 4;
if (fin.captions?.verdict === 'burned') {
  const plain = path.join(a.dir, 'p1-plain.mp4');
  out.burned = { audio: audioOf(file),
    diff: frameHash(file, 1) === frameHash(plain, 1) ? 0 : 1 };
}

console.log(JSON.stringify(out));
