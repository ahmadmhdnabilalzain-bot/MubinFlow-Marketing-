// What the sound engine is, for the catalogue to be generated from.
// Every worked call is run by tests/sound/doc.test.ts and must give
// the stated result.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { peakFrame, renderCue } from './cues';
import { findBeatsInFile } from './finder';
import { beatGrid, snapToBeat } from './grid';
import { joinWindows, planMix } from './mix';
import { placeCues } from './place';
import { renderClickTrack } from './signals';
import { dualMono, writeWav } from './wav';

export interface DocParam { name: string; limits: string; default: string }
export interface DocEntry {
  name: string;
  purpose: string;
  notFor: string;
  params: DocParam[];
  numbers: string[];
  worked: { call: string; run: () => unknown | Promise<unknown>;
    result: unknown };
}

const FPS = 30;

async function findClicks() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'doc-'));
  const file = path.join(dir, 'clicks.wav');
  writeWav(file, dualMono(renderClickTrack(120, 8, 0.2)));
  const r = await findBeatsInFile(file, FPS);
  fs.rmSync(dir, { recursive: true, force: true });
  return { bpm: Math.round(r.bpm), first: r.frames[0],
    count: r.frames.length };
}

export const DOC: DocEntry[] = [
  { name: 'renderCue',
    purpose: 'Synthesise one cue (whoosh, hit, tick, pop, riser, sub, '
      + 'click) to 48 kHz stereo float samples. Same seed, same samples.',
    notFor: 'A recorded sound, a voice, music, or a cue longer than 60 '
      + 'frames (the length is clamped to the limits of its type).',
    params: [
      { name: 'type', limits: 'whoosh hit tick pop riser sub click',
        default: 'none' },
      { name: 'frames', limits: 'whoosh 8-60, hit 6-30, tick 4-8, pop '
        + '4-12, riser 12-60, sub 15-60, click 4-6', default: 'none' },
      { name: 'fps', limits: 'above 0', default: '30' },
      { name: 'seed', limits: 'any integer', default: '1' },
      { name: 'width', limits: '0 to 1 (pan sweep and short reverb)',
        default: '0' },
      { name: 'gainDb', limits: '0 or below', default: '0' }],
    numbers: ['Peak -3 dBFS before gainDb, so always under -1 dBFS.',
      'Peak frame from the cue start: whoosh and sub 0.5 of the length, '
      + 'riser 1, the rest 0.',
      'Reverb tail 0.22 s, added only when width is above 0.'],
    worked: { call: "renderCue({ type: 'whoosh', frames: 30, seed: 1 })",
      run: () => {
        const c = renderCue({ type: 'whoosh', frames: 30, seed: 1 });
        return { samples: c.left.length, rate: c.sampleRate };
      },
      result: { samples: 48000, rate: 48000 } } },
  { name: 'peakFrame',
    purpose: 'Frames from the start of a cue to its designed peak.',
    notFor: 'Measuring a rendered file; measure the waveform instead.',
    params: [{ name: 'type', limits: 'a cue type', default: 'none' },
      { name: 'frames', limits: 'the cue length', default: 'none' }],
    numbers: ['whoosh and sub 0.5, riser 1, others 0 (share of length).'],
    worked: { call: "peakFrame('whoosh', 30)",
      run: () => peakFrame('whoosh', 30), result: 15 } },
  { name: 'placeCues',
    purpose: 'Turn events (join, hit, counter, reveal, badge, tap, '
      + 'logo) into cues with start frames, levels and warnings.',
    notFor: 'Deciding which moves deserve a sound: a whoosh on every '
      + 'move is the misuse; it warns on accents under 3 s apart.',
    params: [{ name: 'events', limits: 'frames of 0 or more', default:
      'none' }, { name: 'fps', limits: 'above 0', default: 'none' },
    { name: 'seed', limits: 'any integer', default: '1' }],
    numbers: ['Whoosh peaks at the middle of its join.',
      'A hit starts 1 to 2 frames before the picture (default 1.5).',
      'A riser ends on the reveal frame.',
      'Levels under the voice: whoosh -18, hit -8, tick -20, pop -12, '
      + 'riser -16, sub -14, click -18 dB.'],
    worked: { call: "placeCues([{ kind: 'join', from: 40, to: 52 }], 30)",
      run: () => {
        const c = placeCues([{ kind: 'join', from: 40, to: 52 }], FPS)
          .cues[0]!;
        return { type: c.type, peak: c.peak, frames: c.frames,
          start: c.frame };
      },
      result: { type: 'whoosh', peak: 46, frames: 18, start: 37 } } },
  { name: 'planMix',
    purpose: 'Plan the mix as an FFmpeg filter graph: music ducked '
      + 'under speech, low cut under speech, effects under the voice, '
      + 'fades, limiter. Inputs in order: voice, music, fx.',
    notFor: 'Loudness: run the two passes of renderMix (target and '
      + 'true-peak ceiling are those of src/audio.ts).',
    params: [{ name: 'speech', limits: 'frame windows', default: 'none' },
      { name: 'stems', limits: 'LUFS of voice, music, fx', default:
        'none' },
      { name: 'duckDb', limits: '6 to 12', default: '8' },
      { name: 'attackFrames', limits: '3 to 6', default: '4' },
      { name: 'releaseFrames', limits: '12 to 24', default: '18' },
      { name: 'lowCutHz', limits: '100 to 200', default: '150' },
      { name: 'bedGapDb', limits: 'unducked music under voice',
        default: '8' },
      { name: 'fadeOutFrames', limits: '15 to 45', default: '30' }],
    numbers: ['Voice over ducked music in speech: bedGap + duck, at '
      + 'least 12 dB (a warning if not).',
      'Gaps in speech under 0.6 s are joined into one duck.'],
    worked: { call: 'planMix({ fps: 30, frames: 300, speech: [{ from: 30,'
      + ' to: 120 }], stems: { voice: -16, music: -22 } })',
    run: () => {
      const p = planMix({ fps: FPS, frames: 300,
        speech: [{ from: 30, to: 120 }],
        stems: { voice: -16, music: -22 } });
      return { duckDb: p.duckDb, musicGainDb: p.musicGainDb,
        inputs: p.inputs, warnings: p.warnings };
    },
    result: { duckDb: 8, musicGainDb: -2, inputs: ['voice', 'music'],
      warnings: [] } } },
  { name: 'joinWindows',
    purpose: 'Join speech windows whose gap is under 0.6 s.',
    notFor: 'Detecting speech; use detectSpeech on a voice stem.',
    params: [{ name: 'windows', limits: 'frames', default: 'none' },
      { name: 'fps', limits: 'above 0', default: 'none' }],
    numbers: ['0.6 s gap (video-editing pack, mixing-and-loudness.md).'],
    worked: { call: 'joinWindows([{ from: 0, to: 30 }, { from: 40, to: '
      + '70 }], 30)',
    run: () => joinWindows([{ from: 0, to: 30 }, { from: 40, to: 70 }],
      FPS),
    result: [{ from: 0, to: 70 }] } },
  { name: 'beatGrid',
    purpose: 'Beat frames from a tempo, rounded per beat from the exact '
      + 'time, with bars, swing, subdivisions and accents.',
    notFor: 'Cutting on every beat: under 8 frames apart flickers.',
    params: [{ name: 'bpm', limits: '60 to 180', default: 'none' },
      { name: 'fps', limits: 'above 0', default: 'none' },
      { name: 'frames', limits: 'length of the piece', default: 'none' },
      { name: 'offsetFrames', limits: 'any', default: '0' },
      { name: 'beatsPerBar', limits: '1 or more', default: '4' },
      { name: 'subdivisions', limits: '1 or more', default: '1' },
      { name: 'swing', limits: '0 to 30 per cent of a subdivision',
        default: '0' }],
    numbers: ['frame = round(n x 60 x fps / bpm); 128 bpm at 30 fps is '
      + '14.0625 frames a beat; no drift over 60 s.'],
    worked: { call: 'beatGrid({ bpm: 120, fps: 30, frames: 61 })',
      run: () => beatGrid({ bpm: 120, fps: 30, frames: 61 })
        .map((b) => b.frame),
      result: [0, 15, 30, 45, 60] } },
  { name: 'snapToBeat',
    purpose: 'The nearest beat frame within a tolerance, or null.',
    notFor: 'Moving a cut that is tied to speech by more than 2 frames.',
    params: [{ name: 'frame', limits: 'any', default: 'none' },
      { name: 'beats', limits: 'from beatGrid', default: 'none' },
      { name: 'tol', limits: 'frames', default: '2' }],
    numbers: ['Within 2 frames.'],
    worked: { call: 'snapToBeat(17, beatGrid({ bpm: 120, fps: 30, '
      + 'frames: 120 }))',
    run: () => snapToBeat(17, beatGrid({ bpm: 120, fps: 30,
      frames: 120 })),
    result: 15 } },
  { name: 'findBeatsInFile',
    purpose: 'Tempo and beat frames of a music file: FFmpeg decodes, '
      + 'spectral flux, autocorrelation, dynamic programming.',
    notFor: 'Rubato or tempo changes (one tempo is assumed), and music '
      + 'whose strong subdivisions are mistaken for the beat (the '
      + 'faster octave can win).',
    params: [{ name: 'file', limits: 'anything FFmpeg reads',
      default: 'none' }, { name: 'fps', limits: 'above 0', default:
        'none' }],
    numbers: ['Tempo 60 to 180 bpm; tested within 1 bpm and 1 frame on '
      + 'click tracks.'],
    worked: { call: 'findBeatsInFile(clickTrack120bpmFrom0.2s, 30)',
      run: findClicks, result: { bpm: 120, first: 6, count: 16 } } },
];
