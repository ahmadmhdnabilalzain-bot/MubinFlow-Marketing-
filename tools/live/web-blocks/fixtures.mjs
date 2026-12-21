// Test files for the live proof: made models, a poster, short clips, a
// film in HLS and model-viewer from the npm cache. Nothing here is a
// client's file and nothing is paid for.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const S = '../../../packages/site-runtime/scripts';
const POSTER = '<svg xmlns="http://www.w3.org/2000/svg" width="480" '
  + 'height="320"><rect width="480" height="320" fill="#10151c"/>'
  + '<circle cx="240" cy="160" r="80" fill="#c9a27a"/></svg>';

function viewer(dir) {
  const cache = path.join(os.tmpdir(), 'mf-model-viewer-4.4.0');
  const f = path.join(cache, 'package/dist/model-viewer.min.js');
  try {
    if (!fs.existsSync(f)) {
      fs.mkdirSync(cache, { recursive: true });
      execFileSync('npm', ['pack', '@google/model-viewer@4.4.0',
        '--pack-destination', cache], { cwd: cache, stdio: 'pipe' });
      execFileSync('tar', ['xzf', path.join(cache,
        'google-model-viewer-4.4.0.tgz'), '-C', cache,
      'package/dist/model-viewer.min.js']);
    }
    fs.copyFileSync(f, path.join(dir, 'model-viewer.min.js'));
    return true;
  } catch { return false; }
}

export async function buildFixtures() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-webblocks-'));
  const w = (n, b) => fs.writeFileSync(path.join(dir, n), b);
  w('box.glb', (await import(`${S}/make-glb.ts`)).makeGlb());
  w('clip.glb', (await import(`${S}/make-clip-glb.ts`)).makeClipGlb());
  w('explode.glb', (await import(`${S}/make-explode-glb.ts`))
    .makeExplodeGlb());
  w('phone.glb', (await import(`${S}/make-phone-glb.ts`)).makePhoneGlb());
  const sh = await (await import(`${S}/make-shatter-glb.ts`))
    .makeShatterGlb();
  w('shatter.glb', sh.glb);
  w('poster.svg', POSTER);
  const { formFromWord } = await import(
    '../../../packages/particle-form/src/index.ts');
  const shape = await formFromWord('دبي', { width: 480, height: 200,
    count: 1500, seed: 1 });
  w('shape.json', JSON.stringify({ ...shape, home: [...shape.home] }));
  fs.mkdirSync(path.join(dir, 'm'));
  w('m/a.bin', Buffer.alloc(40000, 1));
  w('m/b.bin', Buffer.alloc(40000, 2));
  const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
  const src = ['-f', 'lavfi', '-i', 'testsrc2=s=320x180:r=15:d=2'];
  ff(...src, '-pix_fmt', 'yuv420p', path.join(dir, 'loop.mp4'));
  ff(...src, '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p',
    path.join(dir, 'loop.webm'));
  const film = path.join(dir, 'film.mp4');
  ff('-f', 'lavfi', '-i', 'testsrc2=s=1280x720:r=30:d=6', '-f', 'lavfi',
    '-i', 'sine=f=330:d=6', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-shortest', film);
  const { packHls } = await import('../../../packages/edit/src/hls-pack.ts');
  const r = await packHls(film, path.join(dir, 'film'));
  const hls = r.ok ? 'ok' : r.reason;
  return { dir, viewer: viewer(dir), hls };
}
