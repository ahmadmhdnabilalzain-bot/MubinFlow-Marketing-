// What a bake order's build folder holds, checked with ffprobe and
// ffmpeg (W-CAP-BUILD): each baked clip's codec, size, frame count and
// length, whether its frames move, and each hand-off file's size. No
// picture is called good here (4tr): the files made, counted.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const run = (cmd, a) => spawnSync(cmd, a, { maxBuffer: 1 << 28 });
const probe = (f) => {
  const j = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames',
    '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,'
    + 'width,height,nb_read_frames:format=duration', '-of', 'json', f])
    .stdout);
  const s = j.streams[0];
  return `${s.codec_name} ${s.width}x${s.height}, ${s.nb_read_frames} `
    + `frames, ${Number(j.format.duration).toFixed(2)} s`;
};
const seconds = (f) => Number(JSON.parse(run('ffprobe', ['-v', 'error',
  '-show_entries', 'format=duration', '-of', 'json', f]).stdout).format
  .duration);
const frameAt = (f, t) => crypto.createHash('sha256').update(run(
  'ffmpeg', ['-v', 'error', '-ss', String(t), '-i', f, '-frames:v', '1',
    '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', '64x36', '-']).stdout)
  .digest('hex').slice(0, 10);

/** One export of the hand-off folder: codec, size, frame rate, frame
 * count (counted by ffprobe), length, and whether its frames move. */
function exportLine(dir, f, say) {
  const p = path.join(dir, f);
  const j = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames',
    '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,width,'
    + 'height,r_frame_rate,nb_read_frames:format=duration', '-of', 'json',
    p]).stdout);
  const s = j.streams[0];
  const at = [0.1, 0.5, 0.9].map((k) => frameAt(p, k * seconds(p)));
  say(`${f} (${fs.statSync(p).size} bytes): ${s.codec_name} ${s.width}x`
    + `${s.height}, ${s.r_frame_rate} fps, ${s.nb_read_frames} frames, `
    + `${Number(j.format.duration).toFixed(2)} s; frames at 10, 50, `
    + `90 % differ: ${new Set(at).size === 3} (${at.join(' ')})`);
}

export function proof(dir, say) {
  const all = fs.readdirSync(dir, { recursive: true }).map(String);
  for (const f of all.filter((x) => /^baked\/.*\.mp4$/.test(x))) {
    const p = path.join(dir, f);
    const at = [0.1, 0.5, 0.9].map((k) => frameAt(p, k * seconds(p)));
    say(`${f} (${fs.statSync(p).size} bytes): ${probe(p)}; frames at `
      + `10, 50, 90 % differ: ${new Set(at).size === 3} (${at.join(
        ' ')})`);
  }
  for (const f of all.filter((x) => /^baked\/.*\.frag$/.test(x))) {
    say(`${f}: ${fs.statSync(path.join(dir, f)).size} bytes of GLSL`);
  }
  for (const f of all.filter((x) => /^handoff\/exports\/.+\.\w+$/
    .test(x))) exportLine(dir, f, say);
  for (const f of all.filter((x) => /^handoff\/(?!exports\/).+\.\w+$/
    .test(x))) say(`${f}: ${fs.statSync(path.join(dir, f)).size} bytes`);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const tag = (re) => (html.match(re) ?? []).length;
  say(`index.html: ${tag(/<video\b/g)} video, ${tag(/data-mf-baked=/g)} `
    + `baked mounts, ${tag(/handoff\//g)} hand-off links, `
    + `${tag(/<script\b/g)} script tag(s)`);
}
