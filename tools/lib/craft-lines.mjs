// The motion graphics craft lines (skills/motion-design/craft-lines.md)
// as data: the ids a plan may cite in `motion.craft`, and the words
// the writer is told. The file is the one source; nothing is copied
// here, so a line renamed in the pack is refused in a plan at once.
import fs from 'node:fs';

const FILE = new URL('../../skills/motion-design/craft-lines.md',
  import.meta.url);
/** Most lines a plan may cite: more is a list, not a choice. */
export const MAX_CRAFT = 8;
const LINE = /^- \*\*(MG-[A-Z]\d+) ([^*]+?)\.?\*\*/;

/** Every craft line, as [{ id, title }], in file order. */
export function craftLines() {
  return fs.readFileSync(FILE, 'utf8').split('\n').flatMap((l) => {
    const m = LINE.exec(l);
    return m ? [{ id: m[1], title: m[2] }] : [];
  });
}

const GROUPS = { K: 'type', L: 'marks', T: 'cards', D: 'data',
  U: 'interface', X: 'joins', E: 'easing', G: 'grids', P: 'plates',
  R: 'review' };

/** What the writer reads: the groups and their id ranges; the lines
 * themselves are in the pack file the pool carries. */
export function craftText() {
  const n = new Map();
  for (const { id } of craftLines()) {
    n.set(id[3], Math.max(n.get(id[3]) ?? 0, Number(id.slice(4))));
  }
  const parts = Object.entries(GROUPS).filter(([g]) => n.has(g))
    .map(([g, w]) => `MG-${g}1 to ${g}${n.get(g)} ${w}`);
  return [`- craft: ["MG-K1", ...] up to ${MAX_CRAFT}: the craft lines of `
    + 'skills/motion-design/craft-lines.md this plan used, each one '
    + `visible in its numbers (${parts.join('; ')}).`].join('\n');
}

/** The reasons a `craft` list cannot stand; [] when it can. */
export function craftRefusal(craft) {
  if (!Array.isArray(craft) || craft.length === 0
    || craft.some((c) => typeof c !== 'string')) {
    return ['craft is a list of craft line ids, such as ["MG-K1"]'];
  }
  const ids = new Set(craftLines().map((l) => l.id));
  const out = [];
  if (craft.length > MAX_CRAFT) {
    out.push(`craft names ${craft.length} lines; name the ${MAX_CRAFT} `
      + 'that decided the piece');
  }
  if (new Set(craft).size !== craft.length) {
    out.push('craft names a line twice');
  }
  for (const c of craft) {
    if (!ids.has(c)) out.push(`craft line "${c}" is not in `
      + 'skills/motion-design/craft-lines.md');
  }
  return out;
}

// Camera, light, colour and cut craft (CAM lines, generation-specialist
// pack): the ids a film plan names, and the places a plan breaks one.
export const INDEX = 'skills/generation-specialist/frameworks/'
  + 'craft-camera-colour-index.md';
export const LINE_ID = /CAM-(?:SZ|LN|MV|LT|CT|CR|CL)-\d+/g;
const ROOT = new URL('../../', import.meta.url);

/** The ids the index defines, each with its one-sentence rule. */
export function knownLines(root = ROOT) {
  const text = fs.readFileSync(new URL(INDEX, root), 'utf8');
  const out = new Map();
  for (const m of text.matchAll(/^- (CAM-[A-Z]{2}-\d+): (.+)$/gm)) {
    out.set(m[1], m[2]);
  }
  return out;
}

const SIZES = [['extreme close-up', /extreme close[- ]?up/i],
  ['medium close-up', /medium close[- ]?up/i],
  ['close-up', /close[- ]?up/i], ['extreme wide', /extreme wide/i],
  ['medium', /\bmedium\b/i], ['full', /\bfull shot\b/i],
  ['wide', /\bwide\b/i]];
const MOVES = [['push', /push[- ]?in|dolly in/i],
  ['pull', /pull[- ]?out|dolly out/i], ['pan', /\bpan\b/i],
  ['tilt', /\btilt/i], ['track', /\btrack/i], ['orbit', /\borbit/i],
  ['crane', /\bcrane\b|\bdrone\b/i], ['locked', /locked|fixed shot/i],
  ['handheld', /hand-?held/i]];
const LIGHT = new RegExp('window light|soft light|daylight|golden hour'
  + '|sunlight|\\bsun\\b|lamp|key light|hard light|\\brim\\b|backlit'
  + '|practical', 'i');
const SIZE_OF = (s) => SIZES.find(([, re]) => re.test(s))?.[0] ?? null;
const hits = (s, list) => list.filter(([, re]) => re.test(s))
  .map(([n]) => n);

/** { lines, notes } for a film ask: the ids it uses, and the places
 * where a line is not met (named with its id). */
export function craftOf(film) {
  const shots = film.shots ?? [];
  const lines = new Set(), notes = [];
  const sizes = shots.map((s) => SIZE_OF(s.scene ?? ''));
  shots.forEach((s, i) => {
    const sc = s.scene ?? '', at = `shot ${i + 1}`;
    if (sizes[i]) lines.add('CAM-SZ-1');
    else notes.push(`${at} names no shot size (CAM-SZ-1)`);
    if (/close/.test(sizes[i] ?? '')) lines.add('CAM-SZ-3');
    const mv = hits(sc, MOVES);
    if (mv.length === 1) { lines.add('CAM-MV-1'); lines.add('CAM-MV-2'); }
    if (mv.length > 1) notes.push(`${at} holds ${mv.length} moves `
      + '(CAM-MV-2)');
    if (mv.includes('handheld')) lines.add('CAM-MV-6');
    if (LIGHT.test(sc)) lines.add('CAM-LT-1');
    if (/\brim\b|backlit/i.test(sc)) lines.add('CAM-LT-3');
    if (/natural skin|natural colour|true white/i.test(sc)) {
      lines.add('CAM-LT-6'); lines.add('CAM-CL-1');
    }
    if (/\bhold(s|ing)?\b/i.test(sc)) lines.add('CAM-MV-3');
  });
  const known = sizes.filter(Boolean);
  if (new Set(known).size >= 2) lines.add('CAM-SZ-2');
  for (let i = 2; i < sizes.length; i += 1) {
    if (sizes[i] && sizes[i] === sizes[i - 1]
      && sizes[i] === sizes[i - 2]) notes.push('three shots of one '
      + `size in a row at shot ${i + 1} (CAM-SZ-2)`);
  }
  const secs = shots.map((s) => s.seconds).filter((x) => x > 0);
  if (secs.length === shots.length && secs.length) lines.add('CAM-CR-1');
  if (shots.length >= 3 && new Set(secs).size > 1) lines.add('CAM-CR-6');
  if (secs.length && secs.reduce((a, b) => a + b, 0) / secs.length <= 3) {
    lines.add('CAM-CR-3');
  }
  const act = new RegExp('\\b(lifts?|pours?|tamps?|turns?|opens?|closes?'
    + '|slides?|reaches|steps?|walks?|greets?)\\b', 'i');
  if (shots.length > 1 && shots.some((s) => act.test(s.scene ?? ''))) {
    lines.add('CAM-CT-3');
  }
  const stepped = sizes.length > 1 && sizes.every((z, i) => z
    && (i === 0 || z !== sizes[i - 1]));
  if (stepped) lines.add('CAM-CT-8');
  const who = /\b(barista|receptionist|woman|man|doctor|chef|host|agent)\b/i;
  const people = shots.filter((s) => who.test(s.scene ?? '')).length;
  if (film.speaker || people >= 2) lines.add('CAM-CT-1');
  if (Array.isArray(film.craft) && film.craft.length) {
    return { lines: [...new Set(film.craft)].sort(), notes,
      declared: true };
  }
  return { lines: [...lines].sort(), notes };
}

/** The reasons a writer-declared `craft` list of CAM ids cannot stand;
 * [] when it can or when none is declared. */
export function camRefusal(craft) {
  if (craft === undefined) return [];
  if (!Array.isArray(craft) || craft.length === 0
    || craft.some((c) => typeof c !== 'string')) {
    return ['craft is a list of CAM line ids, such as ["CAM-SZ-1"]'];
  }
  const ids = knownLines();
  const out = [];
  if (new Set(craft).size !== craft.length) {
    out.push('craft names a line twice');
  }
  for (const c of craft) {
    if (!ids.has(c)) out.push(`craft line "${c}" is not in ${INDEX}`);
  }
  return out;
}
