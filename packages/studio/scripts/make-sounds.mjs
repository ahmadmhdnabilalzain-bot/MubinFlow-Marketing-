// Neutral test sounds made by FFmpeg itself: nothing is borrowed.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const FORMAT = { '.wav': 'wav', '.jpg': 'image2', '.webm': 'webm' };

function ff(dir, name, args) {
  const out = path.join(dir, name);
  if (fs.existsSync(out)) return;
  // Written under a temporary name, so a run that is stopped half way
  // never leaves a broken file that the next run would trust.
  const part = path.join(dir, `.part-${name}`);
  const tail = name.endsWith('.wav') ? ['-ar', '48000', '-ac', '2'] : [];
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...args, ...tail,
    '-f', FORMAT[path.extname(name)], part]);
  fs.renameSync(part, out);
}

export function makeSounds(dir) {
  // A soft pad: two detuned fifths under a slow swell, 9 seconds.
  ff(dir, 'bed.wav', ['-f', 'lavfi', '-i', 'sine=f=110:d=9',
    '-f', 'lavfi', '-i', 'sine=f=164.8:d=9', '-f', 'lavfi', '-i',
    'sine=f=220.7:d=9', '-filter_complex',
    '[0]volume=0.5[a];[1]volume=0.3[b];[2]volume=0.2[c];'
    + '[a][b][c]amix=inputs=3:normalize=0,tremolo=f=0.4:d=0.3,'
    + 'lowpass=f=900']);
  // A rising air sweep.
  ff(dir, 'whoosh.wav', ['-f', 'lavfi', '-i',
    'anoisesrc=d=0.9:c=pink:seed=7:a=0.8', '-af',
    'highpass=f=400,lowpass=f=6000,afade=t=in:d=0.6,afade=t=out:st=0.6:d=0.3']);
  // A low, short hit.
  ff(dir, 'hit.wav', ['-f', 'lavfi', '-i', 'sine=f=70:d=0.7', '-af',
    'afade=t=out:st=0.05:d=0.65,volume=2']);
}

/** Neutral stand-in picture and footage, used only when no licensed
 * material could be fetched. The skyline is dark and the villa light, so
 * the rendered tests can tell the two by brightness. Abstract light,
 * not a real scene. */
export function makeStandIns(dir) {
  const grad = (d, size) => ['-f', 'lavfi', '-i',
    `gradients=s=${size}:d=${d}:speed=0.015:nb_colors=4:seed=11:`
    + 'c0=0x1d2b4a:c1=0xd98c4a:c2=0x3a6f8f:c3=0xf2d9b0'];
  ff(dir, 'scene.jpg', [...grad(1, '2400x1600'), '-vf', 'noise=alls=6,'
    + 'gblur=sigma=2,vignette=PI/5', '-frames:v', '1', '-q:v', '2']);
  // The gradient is drawn small and scaled up (drawing it at 1080p
  // takes minutes), and encoded in real-time mode.
  ff(dir, 'scene.webm', [...grad(8, '480x270'), '-vf', 'scale=1920:1080:'
    + 'flags=bicubic,noise=alls=6:allf=t,vignette=PI/5', '-c:v',
  'libvpx-vp9', '-deadline', 'realtime', '-cpu-used', '8', '-row-mt', '1',
  '-b:v', '2M', '-r', '30', '-an']);
  ff(dir, 'skyline.jpg', [...grad(1, '2400x1600'), '-vf', 'hue=h=-30,'
    + 'eq=brightness=-0.18,noise=alls=6,'
    + 'vignette=PI/5', '-frames:v', '1', '-q:v', '2']);
  ff(dir, 'busy.jpg', [...grad(1, '2400x1600'), '-vf', 'hue=h=90,'
    + 'noise=alls=6,vignette=PI/5', '-frames:v', '1', '-q:v', '2']);
  ff(dir, 'villa.jpg', [...grad(1, '2400x1600'), '-vf', 'hue=h=40,'
    + 'eq=brightness=0.14,noise=alls=6,'
    + 'vignette=PI/5', '-frames:v', '1', '-q:v', '2']);
}
