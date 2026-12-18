// LEDGER 4or, 4os: the rules of a motion note, the figures measured by
// code, and the judge input that carries notes in the place of frames.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { contentOf } from './lib/claude-ask.mjs';
import { assemble, describeVideo, REDOS } from './lib/motion-gemini.mjs';
import { planSegments } from './lib/motion-segments.mjs';
import { measureVideo, missingFrames } from './lib/motion-measure.mjs';
import {
  hashOf, judgeText, longestGap, MotionNoteGap, noteFor, noteProblems,
  SECTIONS, wordFloor, wordsOf, writeNote,
} from './lib/motion-notes.mjs';
import { parseArgs } from './motion-notes.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-notes-'));
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...a]);
const clip = (name, src, extra = []) => {
  const f = path.join(tmp, name);
  ff('-f', 'lavfi', '-i', src, '-t', '2', '-pix_fmt', 'yuv420p', ...extra, f);
  return f;
};
const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');
const measured = (durationS) => ({ durationS, fpsStated: 10,
  fpsAverage: 10, width: 160, height: 120, aspectRatio: '4:3',
  frames: durationS * 10, duplicateFrames: 0, droppedFrames: 0,
  cutCount: 2, cutTimes: [1, 1.5], hasAudio: false, sampleRateHz: null,
  loudnessLufs: null });

/** A note that meets the floor for a video `d` seconds long. */
function goodNote(d, sha256 = 'a'.repeat(64)) {
  const rows = Math.ceil(d / 2);
  const per = Math.ceil(wordFloor(d) / (rows * 4 + SECTIONS.length)) + 1;
  const timeline = Array.from({ length: rows }, (_, i) => ({
    start: i * 2, end: Math.min(d, (i + 1) * 2), what: words(per),
    direction: words(per), speed: words(per), easing: words(per),
    smooth: true }));
  const sections = Object.fromEntries(SECTIONS.map((k) => [k,
    words(per)]));
  const sheet = Object.fromEntries(['continuity', 'performance',
    'cinematography', 'realism'].map((k) => [k, words(per)]));
  const note = { sha256, measured: measured(d), timeline, sections,
    archetypes: [{ kind: 'commercial', from: 0, to: d }], sheet,
    model: 'gemini-test', date: '2026-12-18' };
  return { ...note, words: wordsOf(note) };
}

test('4os: the floor is 300 words, plus 150 per started 10 s', () => {
  assert.equal(wordFloor(5), 300);
  assert.equal(wordFloor(20), 300);
  assert.equal(wordFloor(20.1), 450); // a started block counts whole
  assert.equal(wordFloor(28.5), 450);
  assert.equal(wordFloor(30), 450);
  assert.equal(wordFloor(30.1), 600);
  assert.equal(wordFloor(55.1), 900);
  assert.equal(wordFloor(129.5), 1950);
  assert.equal(wordFloor(60), 900);
});

test('4os: a note that meets every rule has no problem', () => {
  assert.deepEqual(noteProblems(goodNote(8)), []);
  assert.deepEqual(noteProblems(goodNote(45)), []);
});

test('4os: a note below the floor is refused', () => {
  const n = goodNote(8);
  n.sections.pacing = 'short';
  n.timeline = n.timeline.map((e) => ({ ...e, what: 'x', direction: 'x',
    speed: 'x', easing: 'x' }));
  const bad = noteProblems(n);
  assert.match(bad.join(), /words; a video of 8 s needs 300/);
});

test('4os: a longer video needs more words than a short one', () => {
  const n = goodNote(45);
  const short = { ...n, measured: measured(45) };
  short.timeline = short.timeline.map((e) => ({ ...e,
    what: words(3), direction: words(3), speed: words(3),
    easing: words(3) }));
  assert.match(noteProblems(short).join(), /needs 750/);
});

test('4os: a 2-second-plus gap in the timeline is refused', () => {
  const n = goodNote(8);
  n.timeline = n.timeline.filter((_, i) => i !== 1 && i !== 2);
  assert.ok(longestGap(n.timeline, 8) > 2);
  assert.match(noteProblems(n).join(), /with no entry/);
  const edge = goodNote(8);
  edge.timeline = edge.timeline.slice(0, 2); // ends at 4 s of 8
  assert.match(noteProblems(edge).join(), /with no entry/);
  const start = goodNote(8);
  start.timeline.shift(); // 0-2 s gone
  start.timeline[0].start = 3; // nothing for the first 3 s
  assert.match(noteProblems(start).join(), /with no entry/);
});

test('4os: a gap of exactly 2 s is allowed', () => {
  const n = goodNote(8);
  n.timeline[1].start = 4; // leaves 2 s between entry 0 and 1
  n.timeline[1].end = 6;
  assert.equal(longestGap(n.timeline, 8), 2);
  assert.doesNotMatch(noteProblems(n).join(), /with no entry/);
});

test('4os: an empty section is refused, whichever it is', () => {
  for (const k of SECTIONS) {
    const n = goodNote(8);
    n.sections[k] = '  ';
    assert.match(noteProblems(n).join(), new RegExp(`section ${k}`));
  }
});

test('4os: an empty timeline field or a missing smooth is refused', () => {
  const n = goodNote(8);
  n.timeline[0].easing = '';
  assert.match(noteProblems(n).join(), /easing is empty/);
  const m = goodNote(8);
  delete m.timeline[0].smooth;
  assert.match(noteProblems(m).join(), /smooth/);
});

test('4na: a note holding Arabic script is refused', () => {
  const n = goodNote(8);
  n.timeline[0].what = `${words(5)} \u0645\u0631\u062D\u0628\u0627`;
  assert.match(noteProblems(n).join(), /Arabic script/);
});

test('the words are counted by code, not read from the note', () => {
  const n = goodNote(8);
  n.words = 99999;
  assert.equal(wordsOf(n), assemble({ answer: n, measured: n.measured,
    sha256: n.sha256, model: 'm', date: 'd' }).words);
});

test('4or: the figures are read by ffprobe and ffmpeg', () => {
  const f = clip('ten.mp4', 'testsrc=size=160x120:rate=10');
  const m = measureVideo(f);
  assert.deepEqual([m.fpsStated, m.fpsAverage, m.width, m.height,
    m.frames, m.durationS], [10, 10, 160, 120, 20, 2]);
  assert.equal(m.droppedFrames, 0);
});

test('4or: repeated frames are counted (a still picture repeats)', () => {
  const m = measureVideo(clip('still.mp4', 'color=c=red:size=160x120:'
    + 'rate=10'));
  assert.ok(m.duplicateFrames >= 18, `repeated ${m.duplicateFrames}`);
});

test('4or: dropped frames are counted from the times', () => {
  assert.equal(missingFrames([0, 0.1, 0.2, 0.3]), 0);
  assert.equal(missingFrames([0, 0.1, 0.2, 0.6, 0.7]), 3);
  const f = clip('gap.mkv', 'testsrc=size=160x120:rate=10', ['-vf',
    "select='not(between(n,5,9))'", '-fps_mode', 'passthrough']);
  assert.equal(measureVideo(f).droppedFrames, 5);
});

test('4or: the stored figures are ffprobe\'s, never the model\'s', async () => {
  const f = clip('real.mp4', 'testsrc=size=160x120:rate=10');
  const lie = { ...goodNote(2), measured: { durationS: 999, fpsStated: 1,
    fpsAverage: 1, width: 1, height: 1, frames: 1, duplicateFrames: 99,
    droppedFrames: 99 } };
  const asked = [];
  const askFn = async (_b, _m, prompt) => {
    asked.push(prompt);
    return { answer: { ...lie, fps: 1, measured: lie.measured },
      model: 'gemini-test' };
  };
  // the video is 2 s; make the model's note meet the floor of 2 s
  const root = path.join(tmp, 'store-a');
  lie.timeline = goodNote(2).timeline;
  const r = await describeVideo(f, { usage: {}, date: 'today', root, askFn });
  assert.ok(r.note, r.problems.join());
  assert.deepEqual(r.note.measured, measureVideo(f));
  const saved = JSON.parse(fs.readFileSync(path.join(root,
    'org/motion-notes', `${hashOf(new Uint8Array(fs.readFileSync(f)))}.json`)));
  assert.deepEqual(saved.measured, measureVideo(f));
  assert.doesNotMatch(asked[0], /frame rate|fps|dropped/i);
});

test('4os: a short answer is asked again, three times, then not used',
  async () => {
    const f = clip('short.mp4', 'testsrc=size=160x120:rate=10');
    const root = path.join(tmp, 'store-b');
    let n = 0;
    const askFn = async (_b, _m, prompt) => {
      n++;
      if (n > 1) assert.match(prompt, /refused/);
      const e = { start: 0, end: 2, what: 'a box', direction: 'left',
        speed: 'slow', easing: 'linear', smooth: true };
      return { answer: { timeline: [e], sections: goodNote(2).sections },
        model: 'gemini-test' };
    };
    const r = await describeVideo(f, { usage: {}, date: 'd', root, askFn });
    assert.equal(r.note, null);
    assert.equal(r.asks, REDOS + 1);
    assert.equal(n, 4);
    assert.ok(r.problems.length > 0);
    assert.equal(fs.existsSync(path.join(root, 'org/motion-notes')), false);
  });

test('4os: a second ask that meets the floor is the one stored', async () => {
  const f = clip('redo.mp4', 'testsrc=size=160x120:rate=10');
  const root = path.join(tmp, 'store-c');
  const answers = [{ timeline: [], sections: {} }, goodNote(2)];
  const askFn = async () => ({ answer: answers.shift(), model: 'm' });
  const r = await describeVideo(f, { usage: {}, date: 'd', root, askFn });
  assert.equal(r.asks, 2);
  assert.ok(r.note);
});

const filmBytes = () => new Uint8Array(fs.readFileSync(clip('judge.mp4',
  'testsrc=size=160x120:rate=10')));

test('4or: a judge input with a film carries notes and figures, '
  + 'and no frames', () => {
  const bytes = filmBytes();
  const root = path.join(tmp, 'store-d');
  writeNote(goodNote(2, hashOf(bytes)), root);
  const blocks = contentOf('judge it', [{ name: 'film.mp4', bytes }], root);
  assert.equal(blocks.some((b) => b.type === 'image'), false);
  const text = blocks.map((b) => b.text ?? '').join('\n');
  assert.match(text, /Measured by code \(true\): 2\.0 s, 160x120/);
  assert.match(text, /frame rate 10 stated and 10 average/);
  assert.match(text, /hook: w0/);
  assert.match(text, /judge it$/);
  assert.equal(blocks.at(-1).text, 'judge it');
});

test('4or: a video with no note is a gap, not frames', () => {
  const bytes = filmBytes();
  const root = path.join(tmp, 'store-empty');
  assert.throws(() => contentOf('t', [{ name: 'film.webm', bytes }], root),
    MotionNoteGap);
  assert.throws(() => contentOf('t', [{ name: 'film.webm', bytes }], root),
    /film\.webm has no note/);
});

test('4os: a stored note that breaks the rules is a gap, not used', () => {
  const bytes = filmBytes();
  const root = path.join(tmp, 'store-e');
  const note = goodNote(2, hashOf(bytes));
  writeNote(note, root);
  const f = path.join(root, 'org/motion-notes', `${note.sha256}.json`);
  const bad = { ...note, sections: { ...note.sections, shots: '' } };
  fs.writeFileSync(f, JSON.stringify(bad));
  assert.throws(() => noteFor(bytes, 'v.mp4', root), /section shots/);
  fs.writeFileSync(f, JSON.stringify({ ...note, sha256: 'b'.repeat(64) }));
  assert.throws(() => noteFor(bytes, 'v.mp4', root), /another video/);
});

test('a note below the rules is not written', () => {
  const n = goodNote(8);
  n.sections.endingLoop = '';
  assert.throws(() => writeNote(n, path.join(tmp, 'store-f')), /not stored/);
});

test('the judge text puts the entries in time order', () => {
  const n = goodNote(8);
  n.timeline.reverse();
  const t = judgeText('v.mp4', n);
  assert.ok(t.indexOf('0.0-2.0 s') < t.indexOf('2.0-4.0 s'));
});

test('the tool needs a video and knows its options', () => {
  assert.throws(() => parseArgs([]), /at least one video/);
  assert.throws(() => parseArgs(['a.mp4', '--frames']), /unknown option/);
  assert.equal(parseArgs(['a.mp4', '--cap', '2']).cap, '2');
  assert.equal(parseArgs(['a.mp4', '--jobs-root', 'j']).jobsRoot, 'j');
});

test('no judge sends frames: filmFrames is gone', async () => {
  const mod = await import('./lib/claude-ask.mjs');
  assert.equal('filmFrames' in mod, false);
  assert.equal('FILM_FRAMES' in mod, false);
});

test('a stored note keeps every line within 80 characters', () => {
  const bytes = filmBytes();
  const root = path.join(tmp, 'store-g');
  const n = goodNote(2, hashOf(bytes));
  n.timeline[0].what = words(120);
  writeNote(n, root);
  const f = path.join(root, 'org/motion-notes', `${n.sha256}.json`);
  const text = fs.readFileSync(f, 'utf8');
  assert.ok(text.split('\n').every((l) => l.length <= 80));
  assert.equal(noteFor(bytes, 'v.mp4', root).timeline[0].what,
    n.timeline[0].what);
});

test('4ou: a missing section is refused, whichever it is', () => {
  for (const k of SECTIONS) {
    const n = goodNote(8);
    delete n.sections[k];
    assert.match(noteProblems(n).join(), new RegExp(`section ${k}`));
  }
  assert.equal(SECTIONS.length, 14);
});

test('4ou: "none" needs code to confirm it', () => {
  const n = goodNote(8);
  n.measured.hasAudio = true;
  for (const k of ['sfx', 'music', 'voiceover']) {
    n.sections[k] = 'None.';
    assert.match(noteProblems(n).join(), new RegExp(`section ${k} says none`),
      `${k} with sound`);
    assert.doesNotMatch(noteProblems({ ...n, measured: { ...n.measured,
      hasAudio: false } }).join(), new RegExp(`section ${k} says none`));
    n.sections[k] = words(5);
  }
  n.sections.captions = 'none';
  assert.match(noteProblems({ ...n, measured: { ...n.measured,
    hasAudio: false } }).join(), /section captions says none/);
  n.sections.captions = words(5);
  n.sections.transitions = 'n/a';
  assert.match(noteProblems(n).join(), /transitions says none/); // 2 cuts
  assert.doesNotMatch(noteProblems({ ...n, measured: { ...n.measured,
    cutCount: 0, cutTimes: [] } }).join(), /transitions says none/);
});

test('4ou: sound present, a sound section cannot be bare none', () => {
  const n = goodNote(8);
  n.measured.hasAudio = true;
  n.sections.music = 'none';
  assert.match(noteProblems(n).join(), /music says none/);
});

test('4na: the Arabic captions are time and region, never letters', () => {
  const n = goodNote(8);
  n.arabicCaptions = [{ at: 3, box: { x: 0.1, y: 0.8, w: 0.5, h: 0.1 } }];
  assert.deepEqual(noteProblems(n), []);
  n.arabicCaptions = [{ at: 30, box: { x: 0.1, y: 0.8, w: 0.5, h: 0.1 } }];
  assert.match(noteProblems(n).join(), /arabicCaptions\[0\]/);
  n.arabicCaptions = [{ at: 1, box: { x: 0.9, y: 0.8, w: 0.5, h: 0.1 } }];
  assert.match(noteProblems(n).join(), /arabicCaptions\[0\]/);
});

const arabicNote = (bytes, root, n) => {
  const note = { ...goodNote(2, hashOf(bytes)), measured: {
    ...measured(2), width: 160, height: 120 }, arabicCaptions:
    Array.from({ length: n }, (_, i) => ({ at: 0.5 + i * 0.4,
      box: { x: 0.1, y: 0.7, w: 0.6, h: 0.2 } })) };
  writeNote(note, root);
};
const imagesOf = (blocks) => blocks.filter((b) => b.type === 'image');

test('4ox: a film gives Claude no image but the Arabic caption crops',
  () => {
    const bytes = filmBytes();
    for (const n of [0, 1, 3]) {
      const root = path.join(tmp, `store-crops-${n}`);
      arabicNote(bytes, root, n);
      const blocks = contentOf('t', [{ name: 'film.mp4', bytes }], root);
      assert.equal(imagesOf(blocks).length, n, `${n} captions`);
      const named = blocks.filter((b) => /Arabic caption/.test(b.text ?? ''));
      assert.equal(named.length, n);
    }
  });

test('4ox: a crop is a region, not a whole frame', () => {
  const bytes = filmBytes();
  const root = path.join(tmp, 'store-crop-size');
  arabicNote(bytes, root, 1);
  const blocks = contentOf('t', [{ name: 'film.mp4', bytes }], root);
  const jpg = path.join(tmp, 'crop.jpg');
  fs.writeFileSync(jpg, Buffer.from(imagesOf(blocks)[0].source.data,
    'base64'));
  const dim = execFileSync('ffprobe', ['-v', 'error', '-show_entries',
    'stream=width,height', '-of', 'csv=p=0', jpg], { encoding: 'utf8' });
  assert.equal(dim.trim(), '96,24'); // 0.6 x 160, 0.2 x 120
});

test('4os: a long video is described in parts, each meeting its floor',
  async () => {
    const f = path.join(tmp, 'long.mp4');
    ff('-f', 'lavfi', '-i', 'testsrc=size=160x120:rate=5', '-t', '100',
      '-pix_fmt', 'yuv420p', f);
    const root = path.join(tmp, 'store-long');
    const asked = [];
    const askFn = async (_b, _m, prompt) => {
      const len = Number(/lasts ([\d.]+) s/.exec(prompt)[1]);
      asked.push(len);
      assert.match(prompt, /part \d of 3/);
      const g = goodNote(len);
      return { answer: { timeline: g.timeline, sections: g.sections,
        archetypes: g.archetypes, sheet: g.sheet }, model: 'm' };
    };
    const r = await describeVideo(f, { usage: {}, date: 'd', root, askFn });
    assert.deepEqual(asked.map(Math.round), [33, 33, 33]);
    assert.ok(r.note, r.problems.join());
    assert.equal(noteProblems(r.note).length, 0);
    assert.ok(r.note.words >= wordFloor(100));
    assert.equal(r.note.timeline.at(-1).end > 99, true);
    assert.match(r.note.sections.hook, /^\[0\.0-33\.3 s\] w0/);
    assert.equal(planSegments(60).length, 1);
    assert.equal(planSegments(129.5).length, 3);
  });

const withSound = (n) => ({ ...n, measured: { ...n.measured,
  hasAudio: true } });

test('4oz: a note names its archetype, and each stretch is covered', () => {
  const n = goodNote(8);
  n.archetypes = [];
  assert.match(noteProblems(n).join(), /no archetype named/);
  n.archetypes = [{ kind: 'sitcom', from: 0, to: 8 }];
  assert.match(noteProblems(n).join(), /archetype is unknown/);
  n.archetypes = [{ kind: 'ugc', from: 0, to: 3 }];
  assert.match(noteProblems(n).join(), /archetypes leave 5\.0 s/);
});

test('4oz: sheet B needs each of its parts, and "none seen" is ok', () => {
  for (const k of ['continuity', 'performance', 'cinematography',
    'realism']) {
    const n = goodNote(8);
    n.sheet[k] = '';
    assert.match(noteProblems(n).join(), new RegExp(`sheet part ${k}`));
  }
  const n = goodNote(8);
  n.sheet.realism = 'none seen';
  assert.deepEqual(noteProblems(n), []);
  n.sheet.continuity = 'none';
  assert.match(noteProblems(n).join(), /sheet continuity none/);
});

test('4oy: sheet A needs each of its parts, hex colours included', () => {
  const a = (n) => ({ ...n, archetypes: [{ kind: 'motion-graphics',
    from: 0, to: 8 }], sheet: { anchors: words(9), canvas: words(9),
    artDirection: `${words(9)} #0a0a0a #ffffff #ff6600`,
    choreography: words(9), camera: words(9) } });
  const n = a(goodNote(8));
  n.sections.typography = `${words(9)} baked`;
  assert.deepEqual(noteProblems(n), []);
  for (const k of ['anchors', 'canvas', 'artDirection', 'choreography',
    'camera']) {
    const m = a(goodNote(8));
    m.sections.typography = `${words(9)} baked`;
    delete m.sheet[k];
    assert.match(noteProblems(m).join(), new RegExp(`sheet part ${k}`));
  }
  const nohex = a(goodNote(8));
  nohex.sections.typography = 'baked';
  nohex.sheet.artDirection = words(9);
  assert.match(noteProblems(nohex).join(), /needs hex colours/);
  const over = a(goodNote(8));
  assert.match(noteProblems(over).join(), /needs baked or overlay/);
});

test('4oy: the music bed must say measured or estimated', () => {
  const n = withSound(goodNote(8));
  assert.match(noteProblems(n).join(), /music: needs measured or est/);
  n.sections.music = `${words(9)} tempo 96 BPM estimated`;
  assert.doesNotMatch(noteProblems(n).join(), /music: needs/);
});

test('4oz: a mixed film gets both sheets, split by time range', () => {
  const n = goodNote(8);
  n.archetypes = [{ kind: 'motion-graphics', from: 0, to: 4 },
    { kind: 'ugc', from: 4, to: 8 }];
  n.sections.typography = `${words(9)} overlay`;
  n.sheet.anchors = words(9);
  const bad = noteProblems(n).join();
  assert.match(bad, /sheet part canvas/); // sheet A part missing
  assert.doesNotMatch(bad, /sheet part continuity/); // sheet B present
  Object.assign(n.sheet, { canvas: words(9), choreography: words(9),
    camera: words(9), artDirection: `${words(9)} #0a0a0a` });
  assert.deepEqual(noteProblems(n), []); // both sheets written
  delete n.sheet.continuity; // the ugc stretch needs sheet B too
  assert.match(noteProblems(n).join(), /sheet part continuity/);
});

test('4oy: the template is one file, read by the prompt and judge text',
  async () => {
    const { sheetPrompt } = await import('./lib/motion-gemini.mjs');
    const t = sheetPrompt();
    for (const title of ['Visual anchors', 'Locked art direction',
      'Virtual camera', 'Continuity anchors', 'Realism faults']) {
      assert.match(t, new RegExp(title));
    }
    const n = goodNote(8);
    assert.match(judgeText('v.mp4', n), /Archetype: commercial 0\.0-8\.0 s/);
    assert.match(judgeText('v.mp4', n), /Continuity anchors \(sheet B\)/);
  });

const ARABIC_WORDS = [{ type: 'word', text: '\u0645\u0631\u062D\u0628\u0627',
  start: 0.2, end: 0.7 }, { type: 'word', text: '\u0628\u0643\u0645',
  start: 0.8, end: 1.2 }];

async function voiceFilm(name) {
  const f = path.join(tmp, name);
  ff('-f', 'lavfi', '-i', 'testsrc=size=160x120:rate=10', '-f', 'lavfi',
    '-i', 'sine=frequency=440:duration=2', '-t', '2', '-pix_fmt',
    'yuv420p', '-shortest', f);
  return f;
}
const soundAnswer = () => {
  const g = goodNote(2);
  g.sections.music = `${g.sections.music} estimated`;
  g.sections.typography = `${g.sections.typography} baked`;
  return { timeline: g.timeline, sections: g.sections,
    archetypes: g.archetypes, sheet: g.sheet };
};

test('4ou: Arabic voice-over words come from speech-to-text, not Gemini',
  async () => {
    const f = await voiceFilm('arabic-voice.mp4');
    const root = path.join(tmp, 'store-voice');
    const asked = [];
    const r = await describeVideo(f, { usage: {}, date: 'd', root,
      withVoice: true,
      askFn: async () => ({ answer: soundAnswer(), model: 'm' }),
      voiceAsk: async (audio) => {
        asked.push(audio.length);
        return { words: ARABIC_WORDS, language_code: 'ara',
          language_probability: 0.98, audio_duration_secs: 2 };
      } });
    assert.ok(r.note, r.problems.join());
    assert.equal(asked.length, 1);
    assert.deepEqual(r.note.arabicVoice.map((w) => w.text),
      ['\u0645\u0631\u062D\u0628\u0627', '\u0628\u0643\u0645']);
    assert.equal(r.note.voiceLanguage, 'ara');
    assert.deepEqual(noteProblems(r.note), []); // code's Arabic is allowed
    assert.match(judgeText('v.mp4', r.note),
      /read by speech-to-text \(not by Gemini\)/);
    // the same Arabic in a Gemini field is still refused
    const bad = { ...r.note, sections: { ...r.note.sections,
      voiceover: '\u0645\u0631\u062D\u0628\u0627 words here' } };
    assert.match(noteProblems(bad).join(), /Arabic script/);
  });

test('4ou: speech that is not Arabic is not kept; no sound, no call',
  async () => {
    const root = path.join(tmp, 'store-voice-en');
    const en = await describeVideo(await voiceFilm('en-voice.mp4'),
      { usage: {}, date: 'd', root, withVoice: true,
        askFn: async () => ({ answer: soundAnswer(), model: 'm' }),
        voiceAsk: async () => ({ words: [{ type: 'word', text: 'hello',
          start: 0, end: 1 }], language_code: 'eng',
        language_probability: 0.99 }) });
    assert.equal(en.note.arabicVoice, undefined);
    assert.equal(en.note.voiceLanguage, 'eng');
    let called = 0;
    const f = clip('quiet.mp4', 'testsrc=size=160x120:rate=10');
    const quiet = await describeVideo(f, { usage: {}, date: 'd',
      withVoice: true,
      root: path.join(tmp, 'store-voice-q'),
      askFn: async () => ({ answer: goodNote(2), model: 'm' }),
      voiceAsk: async () => { called++; return null; } });
    assert.ok(quiet.note);
    assert.equal(called, 0);
  });

test('4ml: speech-to-text is priced by the second of audio', async () => {
  const { estimateCall, readAnswer, readRequest, priceRow } = await import(
    './lib/usage-meter.mjs');
  const r = readRequest('https://api.elevenlabs.io/v1/speech-to-text',
    'POST', new Uint8Array(32000));
  const e = estimateCall(r);
  assert.equal(e.model, 'scribe_v3');
  const rate = priceRow('elevenlabs/scribe_v3').micros;
  assert.equal(Math.round(e.micros), Math.round(rate * 2));
  assert.equal(Math.round(e.worstMicros), Math.round(rate * 8));
  const a = readAnswer(r, e, 200, { 'content-type': 'application/json' },
    Buffer.from(JSON.stringify({ audio_duration_secs: 10 })));
  assert.equal(Math.round(a.micros), Math.round(rate * 10));
});

test('4ou: speech-to-text is on by default, through fal, off when asked',
  async () => {
    const f = await voiceFilm('voice-on.mp4');
    let called = 0;
    const ask = async () => {
      called++;
      return { words: [{ type: 'word', text: 'hello', start: 0, end: 1 }],
        language_code: 'eng', language_probability: 0.99 };
    };
    const base = { usage: {}, date: 'd', askFn: async () => ({
      answer: soundAnswer(), model: 'm' }), voiceAsk: ask };
    const on = await describeVideo(f, { ...base,
      root: path.join(tmp, 'store-voice-on') });
    assert.ok(on.note);
    assert.equal(called, 1);
    assert.equal(on.note.voiceLanguage, 'eng');
    const off = await describeVideo(f, { ...base, withVoice: false,
      root: path.join(tmp, 'store-voice-off') });
    assert.equal(called, 1);
    assert.equal(off.note.voiceLanguage, undefined);
    // the direct ElevenLabs call is gone: the key lacks the permission
    const src = fs.readFileSync('tools/lib/motion-voice.mjs', 'utf8');
    assert.doesNotMatch(src, /api\.elevenlabs\.io|xi-api-key/);
    assert.match(src, /scribeRun/);
  });
