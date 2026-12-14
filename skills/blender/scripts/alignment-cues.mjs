// Turn ElevenLabs character timings into Rhubarb-style mouth cues, for
// lines where Rhubarb's recogniser is weak (Arabic hero lines).
//
//   node alignment-cues.mjs --in alignment.json [--out cues.json]
//     [--gap 0.12]
//
// Input, either of (field names are from memory of the API and the docs
// page hides them behind "Show 3 properties", so [unverified]):
//   forced alignment:  {"characters":[{"text":"م","start":0,"end":0.1}]}
//   speech with timestamps: {"alignment":{"characters":["م"],
//     "character_start_times_seconds":[0],
//     "character_end_times_seconds":[0.1]}}
// Output: {"mouthCues":[{"start","end","value"}]} for viseme-keys.mjs.
// The letter table is a judgment, not a measurement: check every line.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const SETS = {
  A: 'بم',            // lips close: baa, meem
  G: 'ف',             // teeth on lip: faa
  H: 'ل',             // tongue raised: laam
  F: 'وؤُ',      // pucker: waw, damma
  D: 'اآأإىع',        // wide open: alif, ayn
  C: 'هحءًَ', // open: haa, fatha
  B: 'تثدذرزسشصضطظكقنجخغيئٍِ', // teeth together
};
const LATIN = { A: 'pbm', G: 'fv', H: 'l', F: 'wuq', D: 'a', C: 'e',
  E: 'o', B: 'tdkgsznrjchxyi' };
const SKIP = 'ّْـ'; // shadda, sukun, tatweel

const table = new Map();
for (const set of [SETS, LATIN]) {
  for (const [shape, letters] of Object.entries(set)) {
    for (const ch of letters) table.set(ch, shape);
  }
}

export function shapeOf(ch) {
  if (SKIP.includes(ch)) return null;
  return table.get(ch.toLowerCase()) ?? 'X';
}

export function readCharacters(data) {
  const a = data.alignment ?? data;
  if (Array.isArray(a.character_start_times_seconds)) {
    return a.characters.map((text, i) => ({ text,
      start: a.character_start_times_seconds[i],
      end: a.character_end_times_seconds[i] }));
  }
  if (!Array.isArray(a.characters)) throw new Error('no characters found');
  return a.characters.map((c) => ({ text: c.text, start: c.start,
    end: c.end }));
}

function check(chars) {
  for (const c of chars) {
    const ok = typeof c.text === 'string' && c.text.length > 0
      && Number.isFinite(c.start) && Number.isFinite(c.end)
      && c.end >= c.start;
    if (!ok) throw new Error(`bad character timing: ${JSON.stringify(c)}`);
  }
  return chars;
}

export function toCues(data, gap = 0.12) {
  const chars = check(readCharacters(data));
  const cues = [];
  const push = (start, end, value) => {
    const last = cues[cues.length - 1];
    if (last && last.value === value) last.end = end;
    else cues.push({ start, end, value });
  };
  let t = 0;
  for (const c of chars) {
    const shape = shapeOf(c.text[0]);
    if (shape === null) continue;
    if (c.start - t > gap) push(t, c.start, 'X');
    else if (c.start > t) push(t, c.start, cues.at(-1)?.value ?? 'X');
    push(c.start, c.end, shape);
    t = c.end;
  }
  push(t, t + gap, 'X');
  if (cues[0].start > 0) cues.unshift({ start: 0, end: cues[0].start,
    value: 'X' });
  return { mouthCues: cues };
}

export function run(argv) {
  const o = { gap: 0.12 };
  for (let i = 0; i < argv.length; i += 2) {
    const k = { '--in': 'in', '--out': 'out', '--gap': 'gap' }[argv[i]];
    if (!k || i + 1 >= argv.length) {
      throw new Error(`bad argument: ${argv[i]}`);
    }
    o[k] = k === 'gap' ? Number(argv[i + 1]) : argv[i + 1];
  }
  if (!o.in) throw new Error('--in is required');
  if (!(o.gap >= 0)) throw new Error('--gap must be 0 or more');
  const out = toCues(JSON.parse(fs.readFileSync(o.in, 'utf8')), o.gap);
  const text = JSON.stringify(out, null, 1);
  if (o.out) fs.writeFileSync(o.out, text);
  return o.out ? `wrote ${o.out}: ${out.mouthCues.length} cues` : text;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log(run(process.argv.slice(2)));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
