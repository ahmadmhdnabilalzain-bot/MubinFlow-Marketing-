// The free proof of one whole prepared film, script to mixed file:
// `node --import tsx tools/genfilm-sound-proof.mjs [model] [--bed]`.
// Without `--bed`: the client route, the real prepared-list gate, a
// bed from the licensed library (the seat stood in). With `--bed`: the
// generated-music route, the gate stood in. Real: the beat grid and
// cut finder, ffmpeg, faster-whisper, pysubs2, the effects, loudness.
// Stood in
// (each is paid): the list writer, pictures, judges, test take, shots
// (1080 x 1920 lavfi clips), voice (espeak-ng) and music (our CC0
// bed). Prints what each hand-over holds and the file as measured.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import './lib/ts-load.mjs';
import { voice } from './lib/genfilm-assemble-run.mjs';
import { clip, proofPorts, run, tmpdir } from './lib/genfilm-proof-doors.mjs';
import { partsDoors, textList } from './lib/genfilm-parts-kit.mjs';
import { finishPorts } from './lib/social-genfilm-finish-ports.mjs';
import { RECORD } from './lib/social-genfilm-models.mjs';
import { checkText, filesOf } from './lib/social-film.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { madeFile, readMade } from './lib/social-genfilm-prepared.mjs';

const at = (f) => new URL(f, import.meta.url).pathname;
const LINE = 'Fresh bread is out at seven. Come by and bring a friend.';
const FILM = { speaker: { look: 'A baker in a plain apron at a counter',
  voice: { language: 'en' } }, shots: [
  { scene: 'The baker greets the camera', seconds: 5, line: LINE },
  { scene: 'A slow push in on the loaves', seconds: 4 },
  { scene: 'The shop door opens at dawn', seconds: 4 },
  { scene: 'The offer card is revealed on the counter', seconds: 4 }],
captions: true };
const BED = { score: { prompt: 'Calm pulse, instrumental only, 96 BPM' },
  beat: true };

function listOf(film, dir) {
  const list = textList(dir);
  list.shotList = film.shots.map((_s, i) => ({ ...list.shotList[i ? 1 : 0],
    shot: `s${i + 1}`, hardest: i === 1 }));
  return list;
}

function shotsOf(speech) {
  const looks = ['', 'hue=h=90', 'hue=h=200', 'negate'];
  let n = 0;
  return (a) => {
    const v = clip({ secs: a.seconds, tone: 0, filter: looks[n++ % 4],
      size: '1080x1920', rate: 24 });
    if (!a.audio) return v;
    const w = tmpdir('shot-');
    const [vf, af, of] = ['v.mp4', 'a.mp3', 'o.mp4']
      .map((x) => path.join(w, x));
    fs.writeFileSync(vf, v);
    fs.writeFileSync(af, speech);
    run('ffmpeg', ['-y', '-v', 'error', '-i', vf, '-i', af, '-map', '0:v',
      '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-t',
      String(a.seconds), of]);
    return fs.readFileSync(of);
  };
}

export async function proof({ model = 'tiny', bed = false,
  dir = tmpdir('sound-') } = {}) {
  const film = bed ? { ...FILM, ...BED } : FILM;
  const log = []; const speech = voice(LINE);
  const modelRecord = path.join(dir, 'record.json');
  fs.copyFileSync(RECORD, modelRecord);
  const music = async ({ seconds }) => {
    const out = path.join(dir, 'bed-stand-in.mp3');
    run('ffmpeg', ['-y', '-v', 'error', '-stream_loop', '-1', '-i',
      at('assets/beds/pulse-96.mp3'), '-t', String(seconds), out]);
    return { bytes: fs.readFileSync(out), costUsd: 0.0025 };
  };
  const d = { ...proofPorts(log, { shot: shotsOf(speech), voiceSeconds: 5 }),
    ...await finishPorts({ music, musicPlanInPlace: true,
      assemble: { model } }),
    modelRecord, ...(bed ? {} : { prepared: undefined,
      parts: partsDoors(log, { list: listOf(film, dir) }) }),
    speech: async () => ({ bytes: speech, costUsd: 0.0016 }),
    ...(bed ? {} : { castBed: async () => ({ id:
      process.env.BED_ID ?? 'komiku-fetch-dance',
      reason: 'stand-in seat' }) }) };
  const r = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p1', dir, d, approved: true });
  return { r, dir, log, made: readMade(madeFile(dir, 'p1')) };
}

function measured(file) {
  const v = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames',
    '-show_entries', 'stream=codec_name,width,height,r_frame_rate,'
    + 'nb_read_frames:format=duration', '-of', 'json', file]));
  const loud = run('sh', ['-c', 'ffmpeg -hide_banner -nostats -i "$0" -vn '
    + '-af ebur128=peak=true -f null - 2>&1 | tail -12', file])
    .match(/^\s+(I|Peak):.*$/gm).map((x) => x.trim().replace(/\s+/g, ' '));
  return { ...v.format, streams: v.streams, loud };
}

if (process.argv[1] === at('genfilm-sound-proof.mjs')) {
  const model = process.argv[2] ?? 'small';
  const bed = process.argv.includes('--bed');
  const { r, dir, log, made } = await proof({ model, bed });
  const say = (k, v) => console.log(`${k}: ${JSON.stringify(v)}`);
  say('dir', dir);
  say('error', r.error ?? null);
  if (r.error) process.exit(1);
  say('asked', [...new Set(log.map((l) => l.name))]);
  say('prepared', Object.keys(made));
  say('shot clocks', r.shots.map((s) => [s.id, s.seconds, s.start]));
  say('soundPlan cues', r.soundPlan.cues.map((c) => [c.kind, c.at]));
  say('finish', r.finish);
  say('checks', r.checks);
  say('files of the piece', filesOf('p1', r));
  console.log(`seat text: ${checkText(r)}`);
  console.log(run('cat', [path.join(dir, 'p1-captions.srt')]));
  say('file', measured(path.join(dir, r.file)));
}
