// What each mode promises, on one-second scenes.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { renderScene } from '../../src/scenes';
import { BAR, page, scene, skipReason, tmp } from './helpers';

const reason = skipReason();
const d = describe.skipIf(reason !== null);

const probeJson = (f: string): Record<string, string | number> =>
  (JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams',
    'v:0', '-show_entries', 'stream=width,height,r_frame_rate,nb_frames,'
    + 'color_space,color_transfer,color_primaries,color_range,pix_fmt',
    '-of', 'json', f]).toString()) as { streams: Record<string, string
    | number>[] }).streams[0] as Record<string, string | number>;

d('stills: the frames at a list of times, full size, one sheet', () => {
  it('writes one PNG per time and a contact sheet', async () => {
    const out = tmp();
    const r = await renderScene({ folder: scene({ 'index.html': BAR }),
      mode: 'stills', out, times: [0, 0.25, 0.5, 0.75], workers: 2 });
    expect(r.ok).toBe(true);
    expect(r.files).toHaveLength(5);
    expect(r.files.at(-1)).toBe('contact.jpg');
    const first = probeJson(path.join(out, r.files[0] as string));
    expect([first.width, first.height]).toEqual([320, 180]);
    expect(fs.existsSync(path.join(out, 'contact.jpg'))).toBe(true);
    expect(r.measures?.frames).toBe(4);
    expect(r.measures?.bytes).toBeNull();
    expect(r.measures?.jumps).toBeNull();
  }, 90000);
});

d('draft: half size, 30 frames a second, no blur', () => {
  it('writes a half-size 30 fps film with measures', async () => {
    const out = tmp();
    const r = await renderScene({ folder: scene({ 'index.html': BAR }),
      mode: 'draft', out, workers: 2 });
    expect(r.ok).toBe(true);
    const p = probeJson(path.join(out, 'draft.mp4'));
    expect([p.width, p.height]).toEqual([160, 90]);
    expect(p.r_frame_rate).toBe('30/1');
    expect(Number(p.nb_frames)).toBe(30);
    expect(r.measures).toMatchObject({ frames: 30, fps: 30, width: 160,
      height: 90, seconds: 1, jumps: [] });
    expect(r.measures?.bytes).toBeGreaterThan(500);
    expect(r.measures?.loudness).toBeNull();
    expect(r.measures?.timings.perFrame).toBeGreaterThan(0);
  }, 90000);
});

d('final: the canvas size, the asked rate, blur, BT.709 tags', () => {
  it('writes 60 fps at canvas size with the colour tags set', async () => {
    const out = tmp();
    const r = await renderScene({ folder: scene({ 'index.html': BAR }),
      mode: 'final', out, fps: 60, samples: 2, workers: 2,
      chunkFrames: 25 });
    expect(r.ok).toBe(true);
    const p = probeJson(path.join(out, 'final.mp4'));
    expect([p.width, p.height]).toEqual([320, 180]);
    expect(p.r_frame_rate).toBe('60/1');
    expect(Number(p.nb_frames)).toBe(60);
    expect([p.color_space, p.color_transfer, p.color_primaries,
      p.color_range, p.pix_fmt]).toEqual(['bt709', 'bt709', 'bt709', 'tv',
      'yuv420p']);
    expect(r.measures?.frames).toBe(60);
    expect(fs.readdirSync(out)).toEqual(['final.mp4']);
  }, 120000);

  it('keeps the page\'s own 30 fps when none is asked', async () => {
    const out = tmp();
    const html = page('window.seek=t=>{};window.VIDEO.fps=30;');
    const r = await renderScene({ folder: scene({ 'index.html': html }),
      mode: 'final', out, workers: 1, samples: 1 });
    expect(r.measures?.fps).toBe(30);
  }, 90000);
});

d('sound a scene brings is mixed and measured', () => {
  const tone = (): Buffer => execFileSync('ffmpeg', ['-v', 'error', '-f',
    'lavfi', '-i', 'sine=frequency=440:duration=1', '-ar', '48000', '-ac',
    '2', '-f', 'wav', '-']);

  it('audio.wav gives loudness; cues name files and events', async () => {
    const out = tmp();
    const r = await renderScene({ folder: scene({ 'index.html': BAR,
      'audio.wav': tone(), 'tick.wav': tone(), 'cues.json': JSON.stringify({
        cues: [{ file: 'tick.wav', at: 0.2, gainDb: -6 },
          { event: 'whoosh', at: 0.4 }] }) }),
    mode: 'draft', out, workers: 2 });
    expect(r.ok).toBe(true);
    expect(r.measures?.loudness?.integrated).toBeLessThan(-5);
    expect(r.unsounded).toEqual(['whoosh@0.4']);
    const a = execFileSync('ffprobe', ['-v', 'error', '-select_streams',
      'a:0', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0',
      path.join(out, 'draft.mp4')]).toString().trim();
    expect(a).toBe('aac');
  }, 90000);

  it('window.buildAudio(ctx) is rendered once and mixed', async () => {
    const html = page('window.seek=t=>{};window.buildAudio=async c=>{'
      + 'const o=c.createOscillator();o.frequency.value=330;'
      + 'const g=c.createGain();g.gain.value=0.3;o.connect(g);'
      + 'g.connect(c.destination);o.start(0);o.stop(1)}');
    const out = tmp();
    const r = await renderScene({ folder: scene({ 'index.html': html }),
      mode: 'draft', out, workers: 1 });
    expect(r.refusals).toEqual([]);
    expect(r.measures?.loudness?.integrated).toBeLessThan(-5);
    const a = execFileSync('ffprobe', ['-v', 'error', '-select_streams',
      'a:0', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0',
      path.join(out, 'draft.mp4')]).toString().trim();
    expect(a).toBe('aac');
  }, 90000);

  it('a cue file outside the folder is refused', async () => {
    const r = await renderScene({ folder: scene({ 'index.html': BAR,
      'cues.json': JSON.stringify({ cues: [{ file: '../x.wav', at: 0 }] }) }),
    mode: 'draft', out: tmp(), workers: 1 });
    expect(r.refusals.map((x) => x.code)).toEqual(['bad-sound']);
  }, 90000);
});
