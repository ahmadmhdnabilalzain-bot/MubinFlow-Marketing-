// The notes of the live proof (tools/captions-live.mjs): what was run,
// what was heard, the caption files, the loudness numbers and the
// frame grabs, written to docs/verification/captions.txt. Run under tsx.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { LOUDNESS_TARGET, READING } from './captions-spec.mjs';
import { pythonOf } from './captions-run.mjs';

const textOf = (srt) => srt.trim().split(/\n\n+/).map((b) => b.split('\n')
  .slice(2).join(' ')).join(' ');
const fold = (l, n = 76) => {
  if (l.length <= n) return [l];
  const cut = l.lastIndexOf(' ', n);
  const at = cut > 20 ? cut : n;
  return [l.slice(0, at), ...fold('  ' + l.slice(at).trimStart(), n)];
};
const num = (n) => Number(n).toFixed(2);

async function wer(ref, hyp, lang) {
  const pkg = await import(new URL('../../packages/captions/src/index.ts',
    import.meta.url).href);
  return pkg.wordErrorRate(ref, hyp, lang, { python: pythonOf() });
}

function block(title, lines) {
  return ['', title, ...lines.flatMap((l) => fold(l))];
}

export async function say({ out, results, EN, AR, root, versions }) {
  const tts = spawnSync('espeak-ng', ['--version'], { encoding: 'utf8' })
    .stdout.trim().split('\n')[0];
  const head = ['W-CAPTIONS live proof: timed captions, SRT and ASS, level '
    + 'sound, burn-in', `Run on ${new Date().toISOString().slice(0, 10)}`
    + ' by tools/captions-live.mjs. Free and local: no paid call, no real '
    + 'order.', '',
  'Test clip: spoken by a local text-to-speech, NOT a person and NOT a CC0 '
    + `sample: ${tts.split('  ')[0]}. The voice is synthetic and flat; real `
    + 'voices differ (see "What this does not show").',
  'Heard by: faster-whisper, model "small" (weights downloaded from the '
    + 'model hub for this run). Versions (faster-whisper pysubs2 av): '
    + versions,
  'Arabic is run twice: "ar-9x16" is the engine\'s own answer; '
    + '"ar-stub-9x16" replaces that answer by the saved word list '
    + 'tools/fixtures/captions-words-ar.json (a STUB transcript), because '
    + 'the synthetic Arabic voice is not one the engine understands. The '
    + 'stub run proves the Arabic layout, not the engine.',
  `Loudness target (named constant LOUDNESS_TARGET): ${
    LOUDNESS_TARGET.integratedLufs} LUFS integrated, ${
    LOUDNESS_TARGET.truePeakDb} dBTP. Source: ${LOUDNESS_TARGET.source}.`,
  `Reading limits: ${READING.charsPerLine} characters a line, ${
    READING.maxLines} lines, ${READING.maxCharsPerSecond} characters a `
    + 'second.'];
  const L = head.flatMap((l) => fold(l));
  for (const r of results) {
    const srt = fs.readFileSync(path.join(out, `${r.id}-captions.srt`),
      'utf8');
    const ass = fs.readFileSync(path.join(out, `${r.id}-captions.ass`),
      'utf8');
    const k = r.record;
    const ref = r.lang === 'en' ? EN : AR;
    const w = await wer(ref, textOf(srt), r.lang);
    const lines = [r.stub ? 'STUB TRANSCRIPT (saved word list, not the '
      + 'engine)' : 'transcript from the engine', `ratio ${k.ratio}, ${
      k.lang}, engine ${k.engine}, `
      + `model ${k.model}, ${k.words} words, ${k.captions} captions, `
      + `writer ${k.subtitleWriter}`,
    `word error rate against the spoken text: ${num(w.rate * 100)} percent`
      + ` (${w.errors} of ${w.words} words)`,
    `reading faults: ${k.readingFaults.length ? k.readingFaults.join('; ')
      : 'none'}`,
    `loudness before: ${num(k.loudness.before.lufs)} LUFS, true peak ${
      num(k.loudness.before.truePeakDb)} dBTP, LRA ${num(
      k.loudness.before.lra)}`,
    `loudness method: ${k.loudness.pass2.type}`
      + (k.loudness.pass2.gainDb ? `, gain ${k.loudness.pass2.gainDb} dB`
        : ''),
    `loudness after (measured again): ${num(k.loudness.after.lufs)} LUFS, `
      + `true peak ${num(k.loudness.after.truePeakDb)} dBTP, LRA ${num(
        k.loudness.after.lra)}; within target: ${k.loudness.withinTarget}`,
    `frame grab: ${r.id}-captions-frame.png (burned in; the thin white `
      + 'box is a guide drawn on the test film at the safe margins)',
    `transcript: ${textOf(srt)}`];
    const style = ass.split('\n').find((x) => x.startsWith('Style: Capt'));
    L.push(...block(`== ${r.id} ==`, lines), '', `--- ${r.id}-captions.srt`,
      ...srt.trim().split('\n').flatMap((x) => fold(x)), '',
      `--- ${r.id}-captions.ass (style and events)`, ...fold(style),
      ...ass.split('\n').filter((x) => x.startsWith('Dialogue:'))
        .flatMap((x) => fold(x)));
  }
  L.push('', 'What this does not show:',
    '- the look of any frame: no worker calls a visual good; the frame',
    '  grabs are filed for the lead and the Arabic editor to judge;',
    '- a real voice: the speech is a synthetic voice, so word error and',
    '  loudness figures are for this clip only; Arabic accuracy on UAE',
    '  voices is not measured by this run;',
    '- 4:5 and 1:1 safe margins are the product\'s judgement, not a',
    '  platform\'s published figure.', '', `Files are in ${path.relative(
      root, out)}/.`);
  fs.writeFileSync(path.join(out, '..', 'captions.txt'), L.join('\n')
    + '\n');
}
