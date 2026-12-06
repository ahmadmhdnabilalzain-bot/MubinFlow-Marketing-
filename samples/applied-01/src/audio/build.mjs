// Writes the two stems (music, spot effects) as 32-bit float WAV, 48 kHz.
import fs from 'node:fs';
import {SR} from './dsp.mjs';
import {musicTrack} from './music.mjs';
import {sfxTrack} from './sfx.mjs';

function wav(buf, file) {
  const n = buf.n;
  const data = Buffer.alloc(n * 8);
  for (let i = 0; i < n; i++) {
    data.writeFloatLE(buf.l[i], i * 8);
    data.writeFloatLE(buf.r[i], i * 8 + 4);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 8, 28);
  h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

const dir = process.argv[2] ?? 'out/work';
fs.mkdirSync(dir, {recursive: true});
wav(musicTrack(15), `${dir}/music.wav`);
wav(sfxTrack(15), `${dir}/sfx.wav`);
console.log('stems written to', dir);
