// W-REVIEW film (captions): the burned film keeps the film's whole
// length when the voice-over is shorter than it. Real ffmpeg, no model.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { burn } from './lib/captions-run.mjs';

const sh = (c, a) => spawnSync(c, a, { encoding: 'utf8' });
const secs = (f) => Number(sh('ffprobe', ['-v', 'error', '-show_entries',
  'format=duration', '-of', 'csv=p=0', f]).stdout.trim());

test('a voice-over shorter than the film does not cut the film short',
  () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'rvc-'));
    const film = path.join(d, 'film.mp4');
    const voice = path.join(d, 'voice.m4a');
    const ass = path.join(d, 'c.ass');
    sh('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
      'color=c=blue:s=270x480:r=30:d=6', '-pix_fmt', 'yuv420p', film]);
    sh('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
      'sine=f=440:d=2', '-c:a', 'aac', voice]);
    fs.writeFileSync(ass, '[Script Info]\nPlayResX: 270\nPlayResY: 480\n'
      + '\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour,'
      + ' Alignment\nStyle: Caption,Arial,20,&H00FFFFFF,2\n\n[Events]\n'
      + 'Format: Layer, Start, End, Style, Text\nDialogue: 0,0:00:00.50,'
      + '0:00:01.50,Caption,Hello\n');
    const out = path.join(d, 'out.mp4');
    burn({ film, audio: voice, ass, out, png: path.join(d, 'g.png'),
      at: 1 });
    assert.ok(secs(out) >= 5.8, `the film is ${secs(out)} s, not 6`);
  });
