// The live run of unit w-ui-motion (LEDGER 4pb, 4kg): our own pages
// captured today, turned into walkthroughs by the real template, the
// real runtime, HyperFrames and ffmpeg, with our own sound library.
//   node --import tsx lab/w-ui-motion/live.mjs [--work dir]
// MP4s go to lab/w-ui-motion/out (git-ignored); their hashes are filed
// in mp4.sha256 and they go to the private repository through
// tools/references.mjs. No model is called anywhere.
import { execFileSync } from 'node:child_process';
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync,
  writeFileSync,
} from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { laptopEn, phoneAr, phoneEn } from './specs.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const pkg = path.join(root, 'packages', 'motion-html');
const { marketingDeriveCues, marketingRenderWalkthrough, marketingWalkthrough,
  brandTokens, probe, saveFrame } = await import(
  path.join(pkg, 'src', 'index.ts'));
const { allNotes } = await import(path.join(root, 'tools/lib/note-overlap.mjs'));
const { SECTIONS } = await import(path.join(root, 'tools/lib/motion-notes.mjs'));
const notes = { notes: allNotes(), sections: SECTIONS };
const { seeker } = await import(path.join(pkg, 'tests', 'seek.ts'));

const wi = process.argv.indexOf('--work');
const work = wi > 0 ? process.argv[wi + 1]
  : mkdtempSync(path.join(tmpdir(), 'w-ui-motion-'));
mkdirSync(work, { recursive: true });
const out = path.join(here, 'out');
mkdirSync(out, { recursive: true });
const log = [];
const say = (s) => { console.log(s); log.push(s); };
const sha = (f) => createHash('sha256').update(readFileSync(f))
  .digest('hex');
const sh = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'pipe'] });

function capture(url, dir, lang) {
  const a = ['tools/capture.mjs', url, '--out', dir, '--phone-only'];
  if (lang) a.push('--lang', lang);
  sh('node', a.map((x) => x));
  return JSON.parse(readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
}

function contactCrop(dir, manifest, to) {
  const v = manifest.views[0];
  const s = v.sections.find((x) => x.buttons.some((b) =>
    /send request|إرسال الطلب/i.test(b)));
  const b = s.box;
  sh('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, 'phone-full.png'),
    '-vf', `crop=${b.w}:${b.h}:${b.x}:${b.y}`, to]);
  return b;
}

const stamp = new Date().toISOString();
say(`live run ${stamp}; work folder ${work}`);
process.chdir(root);
const en = path.join(work, 'cap-en');
const ar = path.join(work, 'cap-ar');
const mEn = capture('https://mubinflow.ae/', en);
const mAr = capture('https://mubinflow.ae/ar/', ar, 'ar');
say(`captured mubinflow.ae and /ar/ (${mEn.capturedAt}, ${mAr.capturedAt})`);
const enContact = path.join(work, 'contact-en.png');
const arContact = path.join(work, 'contact-ar.png');
say(`contact section en ${JSON.stringify(contactCrop(en, mEn, enContact))}`);
say(`contact section ar ${JSON.stringify(contactCrop(ar, mAr, arContact))}`);
const product = (n) => {
  const f = path.join(work, `${n}-en-1280.webp`);
  sh('curl', ['-sf', '-o', f, `https://mubinflow.ae/product/${n}-en-1280.webp`]);
  return f;
};
const shots = { home: product('home'), people: product('people'),
  documents: product('documents') };
const fonts = path.join(root, 'packages', 'brand-kit', 'fonts');
const mark = (family, file) => brandTokens.parse({
  name: 'MubinFlow',
  colours: { ground: '#10151c', ink: '#ffffff', accent: '#f7c948',
    accentInk: '#10151c' },
  fonts: { display: family, body: family,
    files: [{ family, file: path.join(fonts, file), weight: 700 }] } });
const brandEn = mark('Inter', 'Inter-Bold.otf');
const brandAr = mark('Noto Sans Arabic', 'NotoSansArabic-Bold.ttf');

const runs = [
  ['phone-en-9x16', brandEn, phoneEn({ home: path.join(en, 'phone-first.png'),
    contact: enContact })],
  ['phone-ar-9x16', brandAr, phoneAr({ home: path.join(ar, 'phone-first.png'),
    contact: arContact })],
  ['laptop-en-16x9', brandEn, laptopEn(shots)],
];
const sounds = path.join(root, 'lab', 'w-sound-library', 'audio');
if (!existsSync(sounds)) {
  throw new Error('run `node tools/sound-library.mjs build` first');
}
const hashes = [];
for (const [name, brand, spec] of runs) {
  spec.audio.cues = marketingDeriveCues(spec);
  const file = path.join(out, `${name}.mp4`);
  say(`\n== ${name}: ${spec.audio.cues.length} cues`);
  const piece = marketingWalkthrough(brand, spec, undefined, notes);
  const at = seeker(piece.anims);
  for (const b of spec.choreography.beats) {
    if (b.verb !== 'tap' && b.verb !== 'point') continue;
    const tip = at(b.at)('#cur');
    say(`  ${b.verb} at ${b.at}s: cursor ${tip.x.toFixed(1)},`
      + `${tip.y.toFixed(1)} in world px`);
  }
  await marketingRenderWalkthrough(brand, spec, { out: file, sounds, notes,
    quality: 'looks', work: path.join(work, `${name}.work`) });
  const p = probe(file);
  const aud = JSON.parse(sh('ffprobe', ['-v', 'error', '-select_streams',
    'a:0', '-show_entries', 'stream=codec_name,duration', '-of', 'json',
    file])).streams[0];
  say(`  ${p.width}x${p.height}, ${p.frames} frames, ${p.duration.toFixed(2)}`
    + ` s, audio ${aud.codec_name} ${Number(aud.duration).toFixed(2)} s`);
  for (const t of [1.2, 3.0, 5.0, 9.0, 11.0]) {
    const full = saveFrame(file, t, path.join(work, 'stills'), `${name}-${t}.png`);
    mkdirSync(path.join(here, 'stills'), { recursive: true });
    sh('ffmpeg', ['-v', 'error', '-y', '-i', full, '-vf', 'scale=iw/2:-1',
      path.join(here, 'stills', `${name}-${t}.png`)]);
  }
  hashes.push(`${sha(file)}  lab/w-ui-motion/out/${name}.mp4`);
  say(`  sha256 ${hashes.at(-1).slice(0, 64)}`);
}
writeFileSync(path.join(here, 'mp4.sha256'), `${hashes.join('\n')}\n`);
writeFileSync(path.join(here, 'run.txt'), `${log.join('\n')}\n`);
