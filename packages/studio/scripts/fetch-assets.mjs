#!/usr/bin/env node
// Fetches the fonts and the test media into packages/studio/assets
// (git-ignored), and makes the test sounds with FFmpeg. Sources and
// licences are recorded in THIRD-PARTY.md. Safe to run again.
// `--fonts` fetches the fonts alone.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeSounds, makeStandIns } from './make-sounds.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');
const tmp = path.join(assets, '.tmp');

const NPM = [
  ['@ibm/plex-sans-arabic', '1.1.0', 'sha512-u8wIS6szLAOFvlBjCFZmtpKIqbhuIuni'
    + 'G2N0J+sio8vV6INH58hP0t0QNYrSl9SZtCv2Fwb4oQGuZJY3kJ4+QA==',
  ['IBMPlexSansArabic-Regular', 'IBMPlexSansArabic-Bold']],
  ['@ibm/plex-sans', '2.0.0', 'sha512-iGvuyYd1nBw5ojlspC+uMKvQNd1rlbPR4LX9bzn6'
    + 'KsnXULPemANYmHyZPlrDGDBWaJb84crU/A4rNoH5dl3/Wg==',
  ['IBMPlexSans-Regular', 'IBMPlexSans-Bold']],
];

const COMMONS = 'https://commons.wikimedia.org/wiki/Special:FilePath/';
const MEDIA = [
  ['scene.webm', 'Scud clouds 22 Aug 2021 Galley Common.webm', ''],
  ['skyline.jpg', 'Dubai skyline unsplash.jpg', '?width=2400'],
  ['busy.jpg', 'Downtown, Dubai (36714617205).jpg', '?width=2400'],
  ['villa.jpg', 'Villa-goth-exterior-huvudfasad-b60628.jpg', '?width=2400'],
];

const sh = (cmd, args) => execFileSync(cmd, args, { stdio: 'pipe' });

function fetchTo(url, file) {
  sh('curl', ['-sSfL', '--connect-timeout', '8', '-m', '120', '--retry', '2',
    '-A', 'studio-asset-fetch/1.0',
    '-o', file, url]);
}

function fonts() {
  const dir = path.join(assets, 'fonts');
  fs.mkdirSync(dir, { recursive: true });
  for (const [pkg, ver, integrity, names] of NPM) {
    const have = (n) => fs.existsSync(path.join(dir, `${n}.woff2`));
    if (names.every(have)) continue;
    const tgz = path.join(tmp, `${pkg.replace('/', '-')}.tgz`);
    const leaf = pkg.split('/')[1];
    fetchTo(`https://registry.npmjs.org/${pkg}/-/${leaf}-${ver}.tgz`, tgz);
    const got = `sha512-${crypto.createHash('sha512')
      .update(fs.readFileSync(tgz)).digest('base64')}`;
    if (got !== integrity) throw new Error(`${pkg}@${ver}: integrity differs`);
    sh('tar', ['xzf', tgz, '-C', tmp]);
    for (const n of names) {
      fs.copyFileSync(path.join(tmp, 'package/fonts/complete/woff2',
        `${n}.woff2`), path.join(dir, `${n}.woff2`));
    }
    fs.copyFileSync(path.join(tmp, 'package/LICENSE.txt'),
      path.join(dir, `LICENSE-${pkg.split('/')[1]}.txt`));
    fs.rmSync(path.join(tmp, 'package'), { recursive: true });
  }
}

/** True when FFmpeg can read the file as a picture or film. */
function decodes(file) {
  try {
    sh('ffprobe', ['-v', 'error', '-show_entries', 'stream=width',
      '-of', 'csv=p=0', file]);
    return true;
  } catch { return false; }
}

const STAMP = 'GENERATOR';

/** Names the stand-ins by the generator that made them: a stand-in
 * made by an older generator can be brighter or darker, which moves
 * the contrast the rendered tests measure. */
function generatorStamp() {
  const src = path.join(path.dirname(fileURLToPath(import.meta.url)),
    'make-sounds.mjs');
  return crypto.createHash('sha256').update(fs.readFileSync(src))
    .digest('hex');
}

/** Removes stand-ins (and their copies in media/) that an older
 * generator made, so they are made again. Real files stay. */
function dropStaleStandIns(standin, media, real) {
  const stamp = path.join(standin, STAMP);
  const now = generatorStamp();
  if (fs.existsSync(stamp) && fs.readFileSync(stamp, 'utf8') === now) return;
  if (!fs.existsSync(standin)) return;
  for (const f of fs.readdirSync(standin)) {
    if (!real.includes(f)) fs.rmSync(path.join(media, f), { force: true });
  }
  fs.rmSync(standin, { recursive: true, force: true });
  console.warn('stand-ins were made by an older generator: made again');
}

/** Tries at one media file: CI must have the real one, so it asks again,
 * after a pause; anywhere else one polite attempt is enough. */
const TRIES = process.env.CI ? 3 : 1;
const PAUSE = Number(process.env.STUDIO_ASSETS_PAUSE ?? 20);

function mediaFile(url, file) {
  for (let t = 1; ; t += 1) {
    try {
      sh('curl', ['-sSfL', '--connect-timeout', '8', '-m', '120', '-A',
        'studio-asset-fetch/1.0', '-o', file, url]);
      if (!decodes(file)) throw new Error('not a picture or film');
      return;
    } catch (e) {
      fs.rmSync(file, { force: true });
      if (t >= TRIES) throw e;
      console.warn(`media download: try ${t} of ${TRIES} failed`);
      sh('sleep', [String(PAUSE * t)]);
    }
  }
}

// With an honest agent name. A host that still refuses (rate limit, no
// route) is not argued with: stand-ins follow.
function media() {
  const dir = path.join(assets, 'media');
  fs.mkdirSync(dir, { recursive: true });
  const real = [];
  let offline = Boolean(process.env.STUDIO_ASSETS_OFFLINE);
  for (const [out, name, query] of MEDIA) {
    const file = path.join(dir, out);
    if (fs.existsSync(file)) { real.push(out); continue; }
    try {
      if (offline) throw new Error('offline');
      mediaFile(`${COMMONS}${encodeURIComponent(name)}${query}`, file);
      real.push(out);
    } catch {
      // Out of tries means the host is out of reach: no more waiting.
      offline = true;
      fs.rmSync(file, { force: true });
      console.warn(`${out}: not fetched; a neutral stand-in is made`);
    }
  }
  const standin = path.join(assets, 'standin');
  dropStaleStandIns(standin, dir, real);
  fs.mkdirSync(standin, { recursive: true });
  makeSounds(standin);
  makeStandIns(standin);
  fs.writeFileSync(path.join(standin, STAMP), generatorStamp());
  for (const f of fs.readdirSync(standin)) {
    if (f === STAMP) continue;
    const to = path.join(dir, f);
    if (!fs.existsSync(to)) fs.copyFileSync(path.join(standin, f), to);
  }
  fs.writeFileSync(path.join(dir, 'SOURCES.txt'),
    `licensed: ${real.join(', ') || 'none'}\n`
    + 'all other files here are neutral stand-ins made by FFmpeg\n');
  // CI must test the real media, never a quiet stand-in
  if (process.env.CI && real.length < MEDIA.length) {
    const lost = MEDIA.map((m) => m[0]).filter((o) => !real.includes(o));
    throw new Error(`CI: media download failed: ${lost.join(', ')}`);
  }
}

fs.mkdirSync(tmp, { recursive: true });
fonts();
if (!process.argv.includes('--fonts')) media();
fs.rmSync(tmp, { recursive: true, force: true });
console.log('assets ready in', assets);
