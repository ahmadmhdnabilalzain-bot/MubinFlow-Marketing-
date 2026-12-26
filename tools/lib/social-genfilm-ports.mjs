// The real doors of the generated film (social-genfilm.mjs): Nano Banana
// 3 for the speaker's picture, fal speech for the voice, Happy Wan for
// the shots, ffmpeg for the join, video-tools for the animatic, the
// last frame and the mouth and face measures.
// Every paid call is metered by the usage gateway under the order's job
// and names a plan call that carried the pool (the order's own writer
// call, LEDGER 4tz). `via: 'loop'` runs each shot through the
// generation loop (4ty; held while the review is held, 4ts); `'direct'`
// is the sanctioned proof path (tools/fal-proof.mjs) and sends the
// shot's own prompt. Run under tsx.
import { directDoor } from './social-genfilm-mend.mjs';
import { barSayDoor, compareBarDoor } from './film-bar-door.mjs';
import { titlePorts } from './social-genfilm-title-ports.mjs';
import { REEL } from './social-genfilm-shape.mjs';
import { distinctFrames, measureRate } from './frame-measure.mjs';
import { jobKey, paidJobsDir } from './paid-jobs.mjs';
import { atPlace } from './paid-place.mjs';
import { END_709 } from './rec709.mjs';
import { FPS } from './social-genfilm-rules.mjs';
import { partsPorts } from './social-genfilm-parts-ports.mjs';
import { ffmpeg } from './social-genfilm-ffmpeg.mjs';
import { judgedPortrait } from './social-genfilm-portrait.mjs';
import { filmJudges, looksRealDoor } from './social-genfilm-people.mjs';
import { peopleTalks } from './people-talk.mjs';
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
export function joinShots(files, out, { width: w, height: h } = REEL) {
  for (const f of files) {
    const rate = rateOf(f);
    if (!(rate >= FPS - 0.05)) throw new Error(`${path.basename(f)} has `
      + `${rate} frames a second, under ${FPS}: a frame is never repeated `
      + 'to reach the rate; make the shot again');
  }
  const inputs = files.flatMap((f) => ['-i', f]);
  const parts = files.map((_f, i) => `[${i}:v]scale=${w}:${h}:force_`
    + `original_aspect_ratio=increase,crop=${w}:${h},fps=${FPS},setsar=1[v${i}]`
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

/** The words every plate prompt holds (given to its writer). */
const PLATE = 'Editorial photograph, natural light, no text, no letters, '
  + 'no logos, no people\'s faces.';

/** The fal operation of one shot, planned and priced, nothing sent:
 * the start frame, the end frame, the tagged pictures and the voice go
 * in as uploads and are checked against the endpoint's schema (`m` is
 * the media-gen module, `check` the reference-note check). */
export function planShotOp(m, check, { fn, prompt, seconds: secs, start,
  end, refs, audio, source, sourceSeconds, size = '720p',
  model = 'happy_wan', video, ratio = '9:16' }) {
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
    ...(ext ? {} : { aspect_ratio: ratio }),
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
  // `o.http` stands in for the providers in a run that must send nothing
  const ctx = () => ({ client: 'agency', key: 'x',
    http: o.http ?? gatedHttp,
    timeoutMs: 900_000, filmDelivery: 'inline', ceilings: {},
    checklist: CHECKLIST, references: [], planId: planIdOf(o.jobsRoot,
      o.job), sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    jobs: paidJobsDir() });
  const metered = (step, fn) => withUsage({ job: o.job, step,
    role: 'generation-specialist', service: 'social-content',
    root: o.jobsRoot, checklist: CHECKLIST, planId: ctx().planId }, fn);
  // `work`: a released take's own name. The job is let go by whoever files
  // the bytes: the loop (`paidRecords`), or the caller (`got.stored`)
  const send = async (step, op, run = m.runFalOp, { work } = {}) => {
    const got = await metered(step, () => run({ ...ctx(),
      ...(work && { work }) }, op));
    if (got.ok === false) {
      throw Object.assign(new Error(got.message), { state: got.state });
    }
    return { ...got, paidRecords: got.record ? [got.record] : [] };
  };
  const planned = (op) => { if (op.ok === false) throw new Error(
    `plan refused: ${op.message}`); return op; };
  const loop = async (kind, prompt, build, more = {}) => {
    if (o.via !== 'loop') return build(prompt);
    const { generateWith } = await import('./gen-loop-ports.mjs');
    const { claudeAsk } = await import('./claude-ask.mjs');
    const ask = o.ask ?? ((c) => withUsage({ job: o.job,
      step: `social-film-${c.step}`, role: 'generation-specialist',
      service: 'social-content', root: o.jobsRoot },
    () => claudeAsk(c)));
    const r = await generateWith({ actions: ACTIONS,
      id: `${o.job}:${kind}`, kind,
      service: 'social', madeBy: 'gateway', ...more,
      task: 'Write the full prompt '
        + `of one ${kind}. Answer with the prompt only.\n\n${prompt}` },
    ask, { config: o.config, render: ({ plan }) => build(plan),
      folder: { job: o.job, root: o.jobsRoot } });
    if (r.held) throw new Error('review held (4ts): the film is not made');
    return { bytes: r.content, costUsd: r.costUsd,
      paidRecords: r.paidRecords };
  };
  return {
    // each paid door here counts its own sends
    counted: true,
    parts: partsPorts(o),
    ...titlePorts(),
    brief: o.brief,
    animatic: (shots, out, s = REEL) => vt.animatic(shots, out,
      { width: s.width / 2, height: Math.round(s.height / 4) * 2 }),
    seconds: async (f) => seconds(f),
    lastFrame: (f, out) => vt.lastFrame(f, out),
    frameAt: async (f, at, out) => frameAt(f, at, out),
    join: async (files, out, s) => joinShots(files.map(withSound), out, s),
    probe: async (f) => probe(f),
    rate: (f, holds) => measureRate('cinematic', f, holds),
    distinct: (f, until) => distinctFrames(f, until),
    looksReal: looksRealDoor(filmJudges(o)),
    job: o.job,
    talk: peopleTalks({ job: o.job, dir: o.dir, ask: o.ask }),
    direct: directDoor(filmJudges(o)),
    compareBar: compareBarDoor(filmJudges(o)),
    barSay: barSayDoor({ job: o.job, root: o.jobsRoot, ask: o.ask }),
    /** One picture of the order (a plate): the sanctioned proof path
     * when the order's own picture step is held (4ts). */
    async picture({ prompt, ratio = '9:16' }) {
      const place = `plate/${jobKey(prompt, ratio)}`;
      const made = await atPlace(place, () => loop('picture', prompt, async (
        text) => {
        const op = planned(m.planFalEndpoint(NB3, { prompt: text,
          aspect_ratio: ratio, resolution: '2K', num_images: 1,
          output_format: 'png' }, { check, uploads: [] }));
        const got = await send('social-film-plate', op);
        const bytes = Buffer.from(got.files[0]);
        return { content: bytes, bytes, files: [{ name: 'plate.png',
          bytes }], note: 'the plate', costUsd: got.cost / 1e6,
          paidRecords: got.paidRecords };
      }, { model: 'nano_banana_3', fixed: [PLATE] }));
      return { bytes: made.bytes, standIn: false, costUsd: made.costUsd };
    },
    /** The speaker or the guest: a cast and judged person, on every
     * door (4zi). */
    portrait: ({ look, shape, piece }) => metered('social-film-speaker',
      () => judgedPortrait({ look, shape, piece, brief: o.brief, job: o.job,
        dir: o.dir, tail: ONE_FACE })),
    /** The voice seat casts one voice from the live list (free reads),
     * for the character in the prepared list, and says why. */
    async castVoice({ film, list }) {
      const { castVoice, voicePlan, wantOf } = await import(
        './voice-cast.mjs');
      await voicePlan({ read: o.account });
      const { pickVoice } = await import('./voice-cast-seat.mjs');
      return castVoice({ want: wantOf(film, list), list: o.voiceList,
        pick: (rows, want) => pickVoice({ o, rows, want }) });
    },
    /** The film-editor seat picks the bed from the licensed library. */
    async castBed({ film, rows }) {
      const { pickBed } = await import('./bed-cast-seat.mjs');
      return pickBed({ o, film, rows });
    },
    async speech(line) {
      const { voicePlan } = await import('./voice-cast.mjs');
      await voicePlan({ read: o.account });
      const { speakFilm } = await import('./social-genfilm-speech.mjs');
      return speakFilm(line, { o, ctx, metered, loop });
    },
    /** take-check of the made voice: its length against the words and
     * the words read back by Scribe on fal. A measure, not a verdict
     * on how it sounds. */
    async voiceCheck({ bytes, text, language, seconds: secs }) {
      const { scribeRun, scribeTranscript } = await import(
        './fal-scribe.mjs');
      const { readScribe } = await import('./motion-voice.mjs');
      const paidRecords = [];
      const transcribe = async (a) => scribeTranscript(readScribe(
        await metered('social-film-takecheck', () => scribeRun(a.bytes,
          { onRecord: (r) => paidRecords.push(r) }))));
      const words = text.split(/\s+/).length;
      const rep = await m.checkTake(bytes, { kind: 'voice',
        wantedSeconds: Math.max(1, words / 2.5), script: text,
        transcribe, language });
      return { paidRecords, verdict: rep.pass ? 'pass' : 'fail',
        seconds: secs,
        heard: rep.heard, reason: rep.measures.map((x) => `${x.name}=${
          x.value} (${x.limit}) ${x.pass ? 'ok' : 'OUT'}`).join('; ') };
    },
    async shot({ release, ...a }) {
      const filmModel = a.model ?? 'happy_wan';
      let stored;
      const made = await loop('film', a.prompt, async (text) => {
        const op = planned(planShotOp(m, check, { ...a, prompt: text }));
        const got = await send('social-film-shot', op, undefined,
          { work: release });
        stored = got.stored;
        return { content: Buffer.from(got.files[0]), files: [],
          note: 'the shot', costUsd: got.cost / 1e6,
          bytes: Buffer.from(got.files[0]), paidRecords: got.paidRecords };
      }, { model: filmModel });
      return { ...made, stored };
    },
    /** A client's clip made again (f-restyle): Muse video-to-video for
     * a new look, Happy Wan with the clip as motion reference. */
    async restyle(a) {
      return loop('film', a.prompt, async (text) => {
        const op = planned(planRestyleOp(m, check, { ...a, prompt: text }));
        const got = await send('social-film-restyle', op);
        return { content: Buffer.from(got.files[0]), files: [],
          note: 'the clip made again', costUsd: got.cost / 1e6,
          bytes: Buffer.from(got.files[0]), paidRecords: got.paidRecords };
      }, { model: a.mode === 'restyle' ? 'muse_video_2_0' : 'happy_wan' });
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
      brief: o.brief,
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
      // every take the loop renders is paid for, so all are counted
      let spent = 0;
      const made = async (text) => {
        const sheet = { sheet: 1, kind: 'music', instrumental: true,
          prompt: text };
        const got = await metered('social-film-score', () => elevenMusic
          .generate({ ...ctx(), key }, req, sheet));
        if (got.ok === false) {
          throw Object.assign(new Error(got.message), { state: got.state });
        }
        spent += got.made.cost / 1e6;
        const bytes = Buffer.from(got.made.bytes);
        return { content: bytes, bytes, files: [], note: 'the music bed',
          paidRecords: got.made.record ? [got.made.record] : [] };
      };
      // the music producer's seat writes the prompt, the maker's guide
      // before it and before its judge (5aw)
      const bed = await loop('sound', prompt, made, {
        model: MUSIC_MODELS[0], actions: ['music-sound'],
        fixed: ['Instrumental only, no voice.'] });
      return { bytes: bed.bytes, costUsd: spent,
        paidRecords: bed.paidRecords };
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
    faceCast: (sheets, file) => vt.faceHoldCast(sheets, file,
      { python: o.python }),
  };
}
