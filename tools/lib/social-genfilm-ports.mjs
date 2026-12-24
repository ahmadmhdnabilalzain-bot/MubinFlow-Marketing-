// The real doors of the generated film (social-genfilm.mjs): Nano Banana
// 3 for the speaker's picture, fal speech for the voice, Happy Wan for
// the shots, ffmpeg for the join, video-tools for the animatic, the
// last frame and the mouth and face measures, the dub route for `dub`.
// Every paid call is metered by the usage gateway under the order's job
// and names a plan call that carried the pool (the order's own writer
// call, LEDGER 4tz). `via: 'loop'` runs each shot through the
// generation loop (4ty; held while the review is held, 4ts); `'direct'`
// is the sanctioned proof path (tools/fal-proof.mjs) and sends the
// shot's own prompt. Run under tsx.
import { keptThenLetGo, paidJobsDir }
  from './paid-jobs.mjs';
import { END_709 } from './rec709.mjs';
import { FPS } from './social-genfilm-rules.mjs';
import { partsPorts } from './social-genfilm-parts-ports.mjs';
import { ffmpeg } from './social-genfilm-ffmpeg.mjs';
import { judgedPortrait } from './social-genfilm-portrait.mjs';
import { filmJudges, looksRealDoor } from './social-genfilm-people.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ONE_FACE } from './social-genfilm-plan.mjs';
import { planRestyleOp } from './social-genfilm-restyle.mjs';
import { measureLibsProblem } from './genfilm-needs.mjs';
import { finishPorts } from './social-genfilm-finish-ports.mjs';
import { readUsage, jobDir, withUsage, gatedHttp } from './usage.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['film-shot', 'talking-person', 'voice-over', 'music-sound'];

const here = new URL('../../', import.meta.url);
const mod = (rel) => import(new URL(rel, here).href);
export const CHECKLIST = ['docs/standards/ui-bans.md',
  'docs/standards/ui-bans-2.md', 'docs/standards/ui-bans-3.md'];
const NB3 = 'google/nano-banana-3';

/** The id of the order's latest answered plan call that carried the
 * pool: what a render names (LEDGER 4tz). Undefined when none. */
export function planIdOf(jobsRoot, job) {
  const lines = readUsage(jobDir(jobsRoot, job));
  const hit = lines.filter((l) => l.outcome === 'ok'
    && l.delivered === true && l.pool?.segments?.length
    && /^social-/.test(l.step ?? '')).pop();
  return hit?.callId;
}

const probe = (file) => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-count_frames',
    '-select_streams', 'v:0', '-show_entries', 'stream=width,height,'
    + 'nb_read_frames:format=duration', '-of', 'json', file],
  { encoding: 'utf8' });
  const j = JSON.parse(r.stdout);
  const s = j.streams[0];
  return { lengthMs: Math.round(Number(j.format.duration) * 1000),
    width: s.width, height: s.height, frames: Number(s.nb_read_frames) };
};

const rateOf = (file) => {
  const [num, den] = spawnSync('ffprobe', ['-v', 'error', '-select_streams',
    'v:0', '-show_entries', 'stream=avg_frame_rate', '-of', 'csv=p=0',
    file], { encoding: 'utf8' }).stdout.trim().split('/').map(Number);
  return Math.round((num / den) * 1000) / 1000;
};

/** The last frame shown before `at` seconds, as a picture. */
const frameAt = (file, at, out) => ffmpeg(['-ss', String(at - 1 / FPS),
  '-i', file, '-frames:v', '1', out]);

/** The ffmpeg door: shots joined on the vertical canvas, a silent shot
 * given a silent track, every shot scaled to 1080 x 1920 at 24 fps. A
 * shot under 24 is refused: no frame is repeated to reach the rate. */
export function joinShots(files, out) {
  for (const f of files) {
    const rate = rateOf(f);
    if (!(rate >= FPS - 0.05)) throw new Error(`${path.basename(f)} has `
      + `${rate} frames a second, under ${FPS}: a frame is never repeated `
      + 'to reach the rate; make the shot again');
  }
  const inputs = files.flatMap((f) => ['-i', f]);
  const parts = files.map((_f, i) => `[${i}:v]scale=1080:1920:force_`
    + `original_aspect_ratio=increase,crop=1080:1920,fps=${FPS},setsar=1[v${i}]`
    + `;[${i}:a]aresample=44100,aformat=channel_layouts=stereo[a${i}]`);
  const cat = files.map((_f, i) => `[v${i}][a${i}]`).join('')
    + `concat=n=${files.length}:v=1:a=1[v][a]`;
  ffmpeg([...inputs, '-filter_complex',
    `${parts.join(';')};${cat};[v]${END_709}[film]`,
    '-map', '[film]', '-map', '[a]', '-c:v', 'libx264', '-pix_fmt',
    'yuv420p', '-c:a', 'aac', out]);
}

/** A shot with no sound track is given a silent one, so a join holds
 * a track from every shot. */
export function withSound(file) {
  const has = spawnSync('ffprobe', ['-v', 'error', '-select_streams',
    'a:0', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0',
    file], { encoding: 'utf8' }).stdout.trim() === 'audio';
  if (has) return file;
  const out = file.replace(/\.mp4$/, '-snd.mp4');
  ffmpeg(['-i', file, '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo',
    '-shortest', '-c:v', 'copy', '-c:a', 'aac', out]);
  fs.renameSync(out, file);
  return file;
}

const seconds = (file) => spawnSync('ffprobe', ['-v', 'error',
  '-show_entries', 'format=duration', '-of', 'csv=p=0', file],
{ encoding: 'utf8' }).stdout.trim() * 1;

/** The fal operation of one shot, planned and priced, nothing sent:
 * the start frame, the end frame, the tagged pictures and the voice go
 * in as uploads and are checked against the endpoint's schema (`m` is
 * the media-gen module, `check` the reference-note check). */
export function planShotOp(m, check, { fn, prompt, seconds: secs, start,
  end, refs, audio, source, sourceSeconds, size = '720p',
  model = 'happy_wan', video }) {
  const muse = model === 'muse_video_2_0';
  const ups = [];
  const add = (field, label, bytes) => {
    const u = m.makeUpload(field, label, bytes);
    if (u.ok === false) throw new Error(u.message);
    ups.push(u);
  };
  if (start) add(muse ? 'image_url' : 'start_image_url', 'start', start);
  if (end) add('end_image_url', 'end', end);
  for (const [i, r] of (refs ?? []).entries()) add(
    'reference_image_urls', `reference-${i + 1}`, r);
  if (audio) add('reference_audio_urls', 'voice', audio);
  if (source) add('video_url', 'source', source);
  // the blocking clip: Muse's video-to-video, Happy Wan's video reference
  if (video) add(muse ? 'video_urls' : 'reference_video_urls', 'blocking',
    video);
  // an extension takes the source film and the new seconds; fal bills
  // the source's seconds too and takes no ratio (it keeps the source's)
  const ext = fn === 'extend-video';
  // Muse makes 720p only (a 1080p film enlarges it by a plain resize), has
  // no sound switch and calls an extension continue-video
  return m.planFalOp(model, muse && ext ? 'continue-video' : fn, { prompt,
    duration: secs, resolution: muse ? '720p' : size,
    ...(ext ? {} : { aspect_ratio: '9:16' }),
    ...(muse ? {} : { audio: true }) }, { check, uploads: ups,
    ...(ext ? { facts: { inputSeconds: sourceSeconds ?? 0 } } : video
      ? { facts: { inputSeconds: secs } } : {}) });
}

/** The real ports. `o`: { job, jobsRoot, dir, brief ({ business,
 * order }), via ('direct' | 'loop'), ask (the loop's seat call),
 * python / faceModel (the mouth and face measures), config (the
 * loop's own) }. */
export async function genFilmPorts(o) {
  const m = await mod('packages/media-gen/src/index.ts');
  const vt = await mod('packages/video-tools/src/index.ts');
  const { motionNoteCheck } = await mod(
    'packages/host-prod/src/note-source.ts');
  const check = await motionNoteCheck()('agency');
  if (!check) throw new Error('the reference notes are not on disk');
  const ctx = () => ({ client: 'agency', key: 'x', http: gatedHttp,
    timeoutMs: 900_000, filmDelivery: 'inline', ceilings: {},
    checklist: CHECKLIST, references: [], planId: planIdOf(o.jobsRoot,
      o.job), sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    jobs: paidJobsDir() });
  const metered = (step, fn) => withUsage({ job: o.job, step,
    role: 'media-generation', service: 'social-content',
    root: o.jobsRoot, checklist: CHECKLIST, planId: ctx().planId }, fn);
  const send = async (step, op, run = m.runFalOp) => {
    const got = await metered(step, () => run(ctx(), op));
    if (got.ok === false) throw new Error(got.message);
    return keptThenLetGo(o.jobsRoot && paidJobsDir(), got);
  };
  const planned = (op) => { if (op.ok === false) throw new Error(
    `plan refused: ${op.message}`); return op; };
  const loop = async (kind, prompt, build, more = {}) => {
    if (o.via !== 'loop') return build(prompt);
    const { generateWith } = await import('./gen-loop-ports.mjs');
    const { claudeAsk } = await import('./claude-ask.mjs');
    const ask = o.ask ?? ((c) => withUsage({ job: o.job,
      step: `social-film-${c.step}`, role: 'media-generation',
      service: 'social-content', root: o.jobsRoot },
    () => claudeAsk(c)));
    const r = await generateWith({ actions: ACTIONS,
      id: `${o.job}:${kind}`, kind,
      service: 'social', madeBy: 'gateway', ...more,
      task: 'Write the full prompt '
        + `of one ${kind}. Answer with the prompt only.\n\n${prompt}` },
    ask, { config: o.config, render: ({ plan }) => build(plan) });
    if (r.held) throw new Error('review held (4ts): the film is not made');
    return { bytes: r.content, costUsd: r.costUsd };
  };
  return {
    parts: partsPorts(o),
    /** A dub's price by seconds, for the film's recorded estimate. */
    budget: async () => ({
      dubMicros: (secs) => m.dubEstimate('dubbing_v2', secs, 1) }),
    animatic: (shots, out) => vt.animatic(shots, out,
      { width: 540, height: 960 }),
    seconds: async (f) => seconds(f),
    lastFrame: (f, out) => vt.lastFrame(f, out),
    frameAt: async (f, at, out) => frameAt(f, at, out),
    join: async (files, out) => joinShots(files.map(withSound), out),
    probe: async (f) => probe(f),
    looksReal: looksRealDoor(filmJudges(o)),
    /** One picture of the order (a plate): the sanctioned proof path
     * when the order's own picture step is held (4ts). */
    async picture({ prompt, ratio = '9:16' }) {
      const op = planned(m.planFalEndpoint(NB3, { prompt: `${prompt} `
        + 'Editorial photograph, natural light, no text, no letters, no '
        + 'logos, no people\'s faces.', aspect_ratio: ratio,
      resolution: '2K', num_images: 1, output_format: 'png' },
      { check, uploads: [] }));
      const got = await send('social-film-plate', op);
      return { bytes: Buffer.from(got.files[0]), standIn: false,
        costUsd: got.cost / 1e6 };
    },
    /** The speaker or the guest: a cast and judged person, on every
     * door (4zi). */
    portrait: ({ look }) => metered('social-film-speaker', () =>
      judgedPortrait({ look, brief: o.brief, job: o.job, dir: o.dir,
        tail: ONE_FACE })),
    async speech({ text, voice, language }) {
      const op = planned(m.planFalSpeech({ text, voice, language }));
      const got = await send('social-film-voice', op, m.runFalSpeech);
      return { bytes: Buffer.from(got.bytes), costUsd: got.cost / 1e6 };
    },
    /** take-check of the made voice: its length against the words and
     * the words read back by Scribe on fal. A measure, not a verdict
     * on how it sounds. */
    async voiceCheck({ bytes, text, language, seconds: secs }) {
      const { scribeRun, scribeTranscript } = await import(
        './fal-scribe.mjs');
      const { readScribe } = await import('./motion-voice.mjs');
      const transcribe = async (a) => scribeTranscript(readScribe(
        await metered('social-film-takecheck', () => scribeRun(a.bytes))));
      const words = text.split(/\s+/).length;
      const rep = await m.checkTake(bytes, { kind: 'voice',
        wantedSeconds: Math.max(1, words / 2.5), script: text,
        transcribe, language });
      return { verdict: rep.pass ? 'pass' : 'fail', seconds: secs,
        heard: rep.heard, reason: rep.measures.map((x) => `${x.name}=${
          x.value} (${x.limit}) ${x.pass ? 'ok' : 'OUT'}`).join('; ') };
    },
    async shot(a) {
      return loop('film', a.prompt, async (text) => {
        const op = planned(planShotOp(m, check, { ...a, prompt: text }));
        const got = await send('social-film-shot', op);
        return { content: Buffer.from(got.files[0]), files: [],
          note: 'the shot', costUsd: got.cost / 1e6,
          bytes: Buffer.from(got.files[0]) };
      });
    },
    /** A client's clip made again (f-restyle): Muse video-to-video for
     * a new look, Happy Wan with the clip as motion reference. */
    async restyle(a) {
      return loop('film', a.prompt, async (text) => {
        const op = planned(planRestyleOp(m, check, { ...a, prompt: text }));
        const got = await send('social-film-restyle', op);
        return { content: Buffer.from(got.files[0]), files: [],
          note: 'the clip made again', costUsd: got.cost / 1e6,
          bytes: Buffer.from(got.files[0]) };
      });
    },
    /** The retry ladder (takes-ladder): the next step for a shot's
     * takes; the ceiling per shot is one dollar of takes. */
    ladder: (takes) => m.nextStep(takes, { total: 1, unit: 'usd' }),
    madeRecord: (await mod('packages/media-gen/src/provenance.ts'))
      .madeRecord,
    readAt: (await mod('packages/media-gen/src/fal-ops.ts')).FAL_READ_ON,
    secrets: () => [process.env.FAL_KEY, process.env.FAL_API_KEY,
      process.env.ELEVENLABS_API_KEY, o.brief?.business].filter(Boolean),
    ...(await finishPorts({ musicPlanInPlace: o.musicPlanInPlace,
      async music({ prompt, seconds: secs }) {
      const { elevenMusic } = await mod(
        'packages/media-gen/src/eleven-music.ts');
      const { MUSIC_MODELS } = await mod(
        'packages/media-gen/src/eleven-models.ts');
      const key = process.env.ELEVENLABS_API_KEY;
      if (!key) throw new Error('no ElevenLabs key on this host');
      const req = { piece: o.job, step: 'generate', stepId: 'film-score',
        component: 'film', kind: 'music', provider: 'elevenlabs',
        model: MUSIC_MODELS[0], requestSheet: '', asked: { format: 'mp3',
          lengthSeconds: Math.max(3, Math.ceil(secs)) } };
      const sheet = { sheet: 1, kind: 'music', instrumental: true,
        prompt: `${prompt} Instrumental only, no voice.` };
      const got = await metered('social-film-score', () => elevenMusic
        .generate({ ...ctx(), key }, req, sheet));
      if (got.ok === false) throw new Error(got.message);
      return { bytes: Buffer.from(got.made.bytes),
        costUsd: got.made.cost / 1e6 };
    } })),
    /** The completed scene read through the media-gen film lint (free,
     * local): a refusal stops the film before any call is paid for;
     * the fault codes are recorded on the shot. */
    look: async (scene, { seconds: secs }) => {
      const r = m.lintFilm(scene, { seconds: secs });
      if (r.refusals.length) throw new Error('the scene is refused: '
        + r.refusals.map((x) => x.message).join('; '));
      return { faults: r.faults.map((x) => x.code) };
    },
    sync: async (f) => {
      const need = measureLibsProblem();
      if (need) throw new Error(need);
      return vt.syncCheck(f, { python: o.python, model: o.faceModel });
    },
    faces: (file) => vt.countFaces(file, { python: o.python }),
    face: async (ref, files) => {
      const png = path.join(o.dir, 'speaker-ref.png');
      fs.writeFileSync(png, ref);
      return vt.faceHold(png, files, { python: o.python });
    },
    async dubRelip({ film, seconds: secs, language, sourceLanguage }) {
      const c = () => ctx();
      // a film the re-timing model cannot take is refused before the dub
      // is paid for, not after (media-gen relipFilmCheck)
      const bad = m.relipFilmCheck(secs);
      if (bad) throw new Error(bad.message);
      let held;
      const r = await loop('film', m.RELIP_PROMPT, async () => {
        const dub = await metered('social-film-dub', () => m.dubAudio(c(),
          { film, seconds: secs, language, sourceLanguage, via: 'fal' }));
        if (dub.ok === false) throw new Error(dub.message);
        keptThenLetGo(o.jobsRoot && paidJobsDir(), dub);
        // the dub is paid for: if the re-timing call fails, keep it and
        // lay it under the shot (a free local join), said as such
        try {
          const op = planned(m.planRelip({ film, seconds: secs,
            dub: dub.audio, check }));
          const got = await send('social-film-relip', op);
          return { content: Buffer.from(got.files[0]), files: [],
            note: 'the dubbed shot', costUsd: (got.cost + dub.estimate)
              / 1e6, bytes: Buffer.from(got.files[0]) };
        } catch (e) {
          held = String(e?.message ?? e);
          const bytes = layDub(film, dub.audio, o.dir);
          return { content: bytes, files: [], bytes,
            note: 'the dubbed shot, mouth not re-timed',
            costUsd: dub.estimate / 1e6 };
        }
      });
      return held ? { ...r, retimed: false, reason: held } : r;
    },
  };
}

/** The dub laid under the shot's picture by ffmpeg (free, local): the
 * picture is copied, the sound is the dub's. The mouth is NOT re-timed
 * by this. Returns the file's bytes. */
export function layDub(film, dub, dir) {
  const tmp = fs.mkdtempSync(path.join(dir ?? '.', 'lay-'));
  try {
    const a = path.join(tmp, 'film.mp4');
    const b = path.join(tmp, 'dub.audio');
    const out = path.join(tmp, 'out.mp4');
    fs.writeFileSync(a, film);
    fs.writeFileSync(b, dub);
    ffmpeg(['-i', a, '-i', b, '-map', '0:v:0', '-map', '1:a:0',
      '-c:v', 'copy', '-c:a', 'aac', '-shortest', out]);
    return fs.readFileSync(out);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
