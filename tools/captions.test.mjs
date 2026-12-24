// Timed captions (W-CAPTIONS): the numbers keep their sources, the
// words are grouped to reading speed, the files are written with
// pysubs2 (Arabic right to left, Encoding 178, the safe zone of each
// frame) and the sound is brought to the platform level in two passes.
// Needs ffmpeg and python3 with tools/py/requirements.txt installed
// (CAPTIONS_PYTHON names another python); a missing module fails the
// test with the command to install it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { LOUDNESS_TARGET, RATIOS, READING, captionsRefusal, fontOf,
  ratioOf } from './lib/captions-spec.mjs';
import { breakLines, groupWords, readingFaults }
  from './lib/captions-cues.mjs';
import { gainPlan, normalise, parseLoudnorm, secondPassFilter }
  from './lib/captions-loudness.mjs';
import { pythonOf, writeSubtitles } from './lib/captions-run.mjs';

const root = new URL('..', import.meta.url).pathname;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'captions-test-'));

test('the numbers equal the delivery profiles they are taken from', () => {
  const r = spawnSync(process.execPath, ['--import', 'tsx', '-e', `
    const a = await import('./packages/delivery-profiles/src/common.ts');
    const b = await import(
      './packages/delivery-profiles/src/captions-limits.ts');
    console.log(JSON.stringify({ loud: a.LOUD, zone: a.META_ZONE,
      tall: b.LIMITS_TALL }));`], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const got = JSON.parse(r.stdout.trim().split('\n').at(-1));
  assert.equal(LOUDNESS_TARGET.integratedLufs, got.loud.targetLufs);
  assert.equal(LOUDNESS_TARGET.truePeakDb, got.loud.maxTruePeakDb);
  assert.match(LOUDNESS_TARGET.source, /no platform states a target/);
  assert.deepEqual(RATIOS['9:16'].safe, { top: got.zone.top,
    bottom: got.zone.bottom, left: got.zone.left, right: got.zone.right });
  // phone-first social film reads at 17 at most
  assert.equal(READING.maxCharsPerSecond, 17);
  for (const l of ['en', 'ar']) {
    const t = got.tall[l];
    assert.deepEqual([READING.charsPerLine, READING.maxLines,
      READING.maxCharsPerSecond, READING.minSeconds, READING.maxSeconds,
      READING.gapSeconds, READING.pauseSeconds], [t.charsPerLine,
      t.maxLines, t.maxCharsPerSecond, t.minSeconds, t.maxSeconds,
      t.gapSeconds, t.pauseSeconds]);
  }
});

test('every bad captions ask is refused in words', () => {
  const ok = { lang: 'en', audio: 'voice.wav' };
  assert.deepEqual(captionsRefusal(ok, RATIOS['9:16']), []);
  assert.match(captionsRefusal(undefined)[0], /captions is \{ lang/);
  assert.match(captionsRefusal({ ...ok, audio: '../voice.wav' })[0],
    /plain file name/);
  assert.match(captionsRefusal({ ...ok, audio: 'voice.txt' })[0],
    /plain file name/);
  assert.match(captionsRefusal({ ...ok, ratio: '16:9' })[0],
    /ratio is one of 9:16, 4:5, 1:1/);
  assert.match(captionsRefusal({ ...ok, model: 'large-v3' })[0],
    /model is one of/);
  assert.match(captionsRefusal({ lang: 'ar', audio: 'v.wav',
    model: 'small.en' })[0], /English only/);
  assert.match(captionsRefusal({ ...ok, sparkle: 1 })[0],
    /no key "sparkle"/);
  assert.match(captionsRefusal({ ...ok, burn: 'yes' })[0],
    /true or false/);
  const wrong = captionsRefusal({ ...ok, ratio: '4:5' }, RATIOS['9:16']);
  assert.match(wrong[0], /ratio 4:5 does not fit this film \(1080x1920/);
  assert.deepEqual(captionsRefusal({ ...ok, ratio: '4:5', burn: false },
    RATIOS['9:16']), []);
  assert.equal(ratioOf(1080, 1350), '4:5');
});

test('5bf: any language the client chose is captioned or refused by '
  + 'what is missing', () => {
  const ok = { audio: 'voice.wav' };
  for (const lang of ['fr', 'ru', 'ur', 'fa']) {
    assert.deepEqual(captionsRefusal({ ...ok, lang }), [], lang);
  }
  assert.match(captionsRefusal({ ...ok, lang: 'hi' })[0],
    /no caption font for the Deva script .*packages\/brand-kit\/fonts/);
  assert.match(captionsRefusal({ ...ok, lang: 'zh' })[0], /Hans script/);
  assert.match(captionsRefusal({ ...ok, lang: 'french' })[0],
    /two-letter language code/);
  assert.match(captionsRefusal({ ...ok, lang: 'fr',
    model: 'small.en' })[0], /English only/);
  assert.equal(fontOf('fr').family, 'Inter');
  assert.equal(fontOf('ur').family, 'Noto Sans Arabic');
});

const talk = (n, per, gap = 0) => Array.from({ length: n }, (_, i) => ({
  text: `word${i % 7}${'x'.repeat(i % 4)}`, start: i * per + gap * i,
  end: i * per + gap * i + per * 0.85 }));

test('words are grouped to reading speed, lines and time', () => {
  const cues = groupWords(talk(60, 0.45));
  assert.ok(cues.length > 4);
  assert.deepEqual(readingFaults(cues), []);
  for (const [i, c] of cues.entries()) {
    assert.ok(c.lines.length <= 2);
    assert.ok(c.lines.every((l) => l.length <= READING.charsPerLine));
    assert.ok(c.end - c.start <= READING.maxSeconds);
    if (i) assert.ok(c.start >= cues[i - 1].end + READING.gapSeconds
      - 1e-9);
  }
});

test('a sentence end and a pause each end a caption', () => {
  const w = [{ text: 'Hello', start: 0, end: 0.4 },
    { text: 'there.', start: 0.4, end: 0.9 },
    { text: 'Now', start: 1.0, end: 1.3 },
    { text: 'wait', start: 3.0, end: 3.4 }];
  assert.deepEqual(groupWords(w).map((c) => c.text),
    ['Hello there.', 'Now', 'wait']);
});

test('a caption too fast to read is reported, not hidden', () => {
  const fast = [{ start: 0, end: 0.9, lines: ['a'.repeat(30)], text: '' }];
  assert.match(readingFaults(fast)[0], /33\.\d characters a second/);
  assert.equal(breakLines('a'.repeat(10)).length, 1);
  assert.deepEqual(breakLines('alpha beta gamma delta epsilon zeta eta',
    24).map((l) => l.length <= 24), [true, true]);
});

const arabic = ['مرحبا', 'بكم', 'في', 'دبي.', 'تخفيضات', 'الصيف',
  'تبدأ', 'اليوم'].map((text, i) => ({ text, start: i * 0.45,
  end: i * 0.45 + 0.4 }));

function written(lang, ratio, words) {
  const cues = groupWords(words);
  const o = { srt: path.join(tmp, `${lang}-${ratio[0]}.srt`),
    ass: path.join(tmp, `${lang}-${ratio[0]}.ass`) };
  let sub;
  try { sub = writeSubtitles({ cues, lang, ratio, tmp, ...o }); } catch (e) {
    assert.fail(`${e.message}; install: ${pythonOf()} -m pip install `
      + '-r tools/py/requirements.txt');
  }
  return { cues, sub, srt: fs.readFileSync(o.srt, 'utf8'),
    ass: fs.readFileSync(o.ass, 'utf8') };
}
const styleOf = (ass) => ass.split('\n').find((l) =>
  l.startsWith('Style: Caption,')).slice(7).split(',');

test('Arabic is written right to left, Encoding 178, safe zone kept',
  () => {
    const w = written('ar', '9:16', arabic);
    const st = styleOf(w.ass);
    assert.equal(st[1], 'Noto Sans Arabic');
    assert.equal(st.at(-1), '178');
    assert.deepEqual(st.slice(-5, -1), ['2', '70', '70', '677']);
    assert.match(w.ass, /PlayResX: 1080\nPlayResY: 1920/);
    assert.match(w.ass, /Dialogue: 0,0:00:00\.00,.*مرحبا بكم/);
    assert.match(w.srt, /^1\n00:00:00,000 --> /);
    assert.equal(w.sub.pysubs2, '1.9.1');
  });

test('the writer refuses an Arabic job that is not Encoding 178', () => {
  const job = { cues: [{ start: 0, end: 1, lines: ['مرحبا'] }],
    lang: 'ar', width: 1080, height: 1920, fontFamily: 'Noto Sans Arabic',
    fontPx: 80, encoding: 1, safe: RATIOS['9:16'].safe,
    srt: path.join(tmp, 'b.srt'), ass: path.join(tmp, 'b.ass') };
  const file = path.join(tmp, 'bad-job.json');
  fs.writeFileSync(file, JSON.stringify(job));
  const writer = path.join(root, 'tools/py/captions_write.py');
  const r = spawnSync(pythonOf(), [writer, file], { encoding: 'utf8' });
  assert.equal(r.status, 2);
  assert.match(JSON.parse(r.stdout).error, /Arabic captions are Encoding 178/);
  fs.writeFileSync(file, JSON.stringify({ ...job, encoding: 178,
    cues: [] }));
  const e = spawnSync(pythonOf(), [writer, file], { encoding: 'utf8' });
  assert.match(JSON.parse(e.stdout).error, /no captions to write/);
});

test('each ratio has its own frame and margin in the ASS', () => {
  const eng = talk(20, 0.4);
  for (const ratio of Object.keys(RATIOS)) {
    const r = RATIOS[ratio];
    const st = styleOf(written('en', ratio, eng).ass);
    assert.equal(st[1], 'Inter');
    assert.equal(st.at(-1), '1');
    assert.equal(Number(st.at(-2)), Math.round(r.safe.bottom * r.height)
      + 5);
    assert.equal(Number(st.at(-4)), Math.round(r.safe.left * r.width) + 5);
  }
});

const make = (file, expr, secs) => {
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi',
    '-i', `aevalsrc='${expr}':s=48000:d=${secs}`, file]);
  assert.equal(r.status, 0, String(r.stderr));
};
// a voice-like level that drifts (so it has a loudness range)
const drift = (a) => `sin(2*PI*220*t)*(${a}*(0.6+0.4*sin(2*PI*0.2*t)))`;
// the same, with a loud click each second: little room to the peak
const clicks = `${drift(0.03)}+0.8*lt(mod(t,1),0.002)*sin(2*PI*1000*t)`;

test('loudnorm parsing and the second-pass filter use the numbers', () => {
  const m = parseLoudnorm('noise\n{\n"input_i" : "-20.04",\n'
    + '"input_tp" : "-1.97",\n"input_lra" : "0.90",\n'
    + '"input_thresh" : "-30.1",\n"output_i" : "-14.2",\n'
    + '"output_tp" : "-1.0",\n"output_lra" : "0.5",\n'
    + '"output_thresh" : "-24.0",\n"normalization_type" : "linear",\n'
    + '"target_offset" : "0.20"\n}\n');
  assert.equal(m.inputLufs, -20.04);
  const f = secondPassFilter(m);
  assert.match(f, /I=-14:TP=-1:LRA=11:measured_I=-20.04:measured_TP=-1.97/);
  assert.match(f, /measured_thresh=-30.1:offset=0.2:linear=true/);
  assert.equal(gainPlan(m).linear, false);
  assert.equal(gainPlan({ inputLufs: -20, inputTruePeakDb: -9 }).linear,
    true);
  assert.throws(() => parseLoudnorm('no json here'), /no measurement/);
});

test('quiet sound with sharp peaks reaches the target by gain and a '
  + 'limiter', () => {
  const src = path.join(tmp, 'quiet.wav');
  const out = path.join(tmp, 'quiet-n.wav');
  make(src, clicks, 20);
  const r = normalise(src, out);
  assert.ok(r.before.lufs < -30 && r.before.truePeakDb > -4,
    JSON.stringify(r.before));
  assert.equal(r.pass2.type, 'gain-limiter');
  assert.ok(Math.abs(r.after.lufs - LOUDNESS_TARGET.integratedLufs)
    <= LOUDNESS_TARGET.toleranceLu, JSON.stringify(r));
  assert.ok(r.after.truePeakDb <= LOUDNESS_TARGET.truePeakDb + 0.1);
  assert.equal(r.withinTarget, true);
});

test('sound with room takes a straight loudnorm gain in pass 2', () => {
  const src = path.join(tmp, 'room.wav');
  const out = path.join(tmp, 'room-n.m4a');
  make(src, drift(0.2), 20);
  const r = normalise(src, out);
  assert.equal(r.pass2.type, 'loudnorm-linear');
  assert.equal(r.withinTarget, true, JSON.stringify(r));
  assert.ok(r.after.lufs > r.before.lufs + 3);
  assert.equal(r.pass2.offset !== undefined, true);
});

test('silence and unreadable files are refused in words', () => {
  const sil = path.join(tmp, 'silence.wav');
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
    'anullsrc=r=48000:cl=mono', '-t', '3', sil]);
  assert.throws(() => normalise(sil, path.join(tmp, 's.wav')),
    /silent/);
  assert.throws(() => normalise(path.join(tmp, 'nope.wav'),
    path.join(tmp, 'n.wav')), /could not read the sound/);
});

// where the ink lands: a caption burned on mid-grey, its outline and
// type found as the pixels that are not grey
function inkBox(ass, width, height) {
  const fonts = new URL('../packages/brand-kit/fonts', import.meta.url)
    .pathname;
  const r = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
    `color=c=0x808080:s=${width}x${height}:d=2,format=yuv420p`, '-vf',
    `ass=filename=${ass}:fontsdir=${fonts}`, '-ss', '1', '-frames:v',
    '1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { maxBuffer:
    1 << 26 });
  assert.equal(r.status, 0, String(r.stderr));
  const box = { x0: width, y0: height, x1: -1, y1: -1 };
  r.stdout.forEach((v, i) => {
    if (Math.abs(v - 128) < 12) return;
    const [x, y] = [i % width, Math.floor(i / width)];
    box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x);
    box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y);
  });
  return box;
}

const worst = {
  en: ['MARINA DISCOUNT WEEK STARTS NOW', 'Everything is half price at',
    'our new store in Dubai Marina,', 'WWWWWWWWW WWWWWWWWW WWWWWWWWW'],
  ar: ['تخفيضات الصيف تبدأ اليوم في مرسى دبي', 'كل شيء بنصف السعر في '
    + 'متجرنا الجديد في مرسى دبي هذا الأسبوع فقط'],
};

test('the ink stays inside the safe zone of every ratio, worst lines',
  () => {
    for (const lang of ['en', 'ar']) {
      for (const ratio of Object.keys(RATIOS)) {
        const r = RATIOS[ratio];
        for (const line of worst[lang]) {
          const words = line.split(' ').map((text, i) => ({ text,
            start: 0.1 + i * 0.01, end: 1.9 }));
          const w = written(lang, ratio, words);
          const file = path.join(tmp, `${lang}-${ratio[0]}.ass`);
          // one caption, the whole line, shown for the grab at 1 s
          const box = inkBox(file, r.width, r.height);
          const at = `${lang} ${ratio} "${line.slice(0, 12)}"`;
          assert.ok(box.x1 >= 0, `${at}: nothing was drawn`);
          assert.ok(box.x0 >= r.safe.left * r.width, `${at}: ${box.x0}`);
          assert.ok(box.x1 <= r.width - r.safe.right * r.width,
            `${at}: ${box.x1}`);
          assert.ok(box.y1 <= r.height - r.safe.bottom * r.height,
            `${at}: bottom ${box.y1}`);
          assert.ok(box.y0 >= r.safe.top * r.height, `${at}: top`);
          assert.ok(w.cues.length >= 1);
        }
      }
    }
  });
