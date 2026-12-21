// The build step behind audio-bed (LEDGER 4vy): it makes the sound
// files and the manifest. Each cue takes a voice (a tone made in code)
// or a sound file the order holds; the bed is the made pad or a sound
// file of the order. The files are written beside the page; the page
// fetches them only after the visitor presses the visible toggle.
// Cues bind to elements of the mount (hover, click) and to slices of
// the scroll (enter, leave); every selector must name an element in
// the mount's own words, so the build can see it.
import fs from 'node:fs';
import path from 'node:path';
import { padWav, voiceWav, VOICES } from './web-reach-wav.mjs';

export const CUES_MAX = 8;
export const SOUND_MAX = 600000;
const ID = /^[a-z0-9][a-z0-9-]{0,40}$/;
const SOUND_FILE = /\.(ogg|mp3|wav|m4a|aac|webm)$/i;
const POINTER = ['hover', 'click'], SCROLL = ['enter', 'leave'];

const has = (inner, sel) => {
  const s = String(sel).trim();
  const id = /^#([\w-]+)$/.exec(s), cl = /^\.([\w-]+)$/.exec(s);
  const tag = /^([a-z][a-z0-9]*)$/i.exec(s);
  const re = id ? new RegExp(`\\sid\\s*=\\s*["']?${id[1]}["'\\s>]`, 'i')
    : cl ? new RegExp(`\\sclass\\s*=\\s*["'][^"']*\\b${cl[1]}\\b`, 'i')
      : tag ? new RegExp(`<${tag[1]}\\b`, 'i') : null;
  return re ? re.test(inner) : null;
};
const rel = (v) => String(v).replace(/^\//, '');

function chapterFaults(chapters) {
  const out = [];
  if (!Array.isArray(chapters) || chapters.length > CUES_MAX) return [
    `audio-bed: "chapters" is a list of at most ${CUES_MAX}`];
  const seen = new Set();
  chapters.forEach((c, i) => {
    const ok = ID.test(c?.id ?? '') && !seen.has(c.id)
      && c.from >= 0 && c.to <= 1 && c.from < c.to;
    if (!ok) out.push(`audio-bed: chapter ${i} needs its own id and `
      + '0 <= from < to <= 1 (a slice of the scroll)');
    seen.add(c?.id);
  });
  return out;
}

function cueFaults(c, i, inner, chapters, files) {
  const at = `audio-bed: cue ${i}`, out = [];
  if (!ID.test(c?.id ?? '')) return [`${at} needs an id of a-z, 0-9 `
    + 'and hyphens'];
  if (!c.voice === !c.src) out.push(`${at} takes one sound: a "voice" `
    + `(${Object.keys(VOICES).join(', ')}) or a "src" file of the order`);
  if (c.voice && !VOICES[c.voice]) out.push(`${at} voice "${c.voice}" `
    + `is not one of ${Object.keys(VOICES).join(', ')}`);
  if (c.src && !(SOUND_FILE.test(c.src) && files.includes(rel(c.src)))) {
    out.push(`${at} "src" must be a sound file of this order`);
  }
  if (POINTER.includes(c.on)) {
    const ok = has(inner, c.selector);
    if (ok === null) out.push(`${at} "selector" must be #id, .class or `
      + 'a tag name');
    else if (!ok) out.push(`${at} "selector" ${c.selector} is not an `
      + 'element of the mount');
  } else if (SCROLL.includes(c.on)) {
    if (!chapters.some((h) => h.id === c.chapter)) out.push(`${at} `
      + `chapter "${c.chapter}" is not one of "chapters"`);
  } else out.push(`${at} "on" must be hover, click, enter or leave`);
  return out;
}

function bedOf(props, files) {
  const b = String(props.bed ?? '');
  if (!b || b === 'pad') return { faults: [], kind: b };
  return SOUND_FILE.test(b) && files.includes(rel(b))
    ? { faults: [], kind: 'file' }
    : { faults: [`audio-bed: "bed" is empty, "pad" or a sound file of `
      + `this order; "${b}" is none of these`], kind: '' };
}

const bindingOf = (c) => POINTER.includes(c.on)
  ? { cue: c.id, on: c.on, selector: c.selector }
  : { cue: c.id, on: c.on, chapter: c.chapter };

async function write(dir, name, buf) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), buf);
  return { url: name, bytes: buf.length };
}

async function itemsOf(props, cues, bed, ctx) {
  const items = [];
  for (const c of cues) {
    const f = c.src ? { url: rel(c.src), bytes: fs.statSync(path.join(
      ctx.dir, rel(c.src))).size }
      : await write(ctx.dir, `mf-sound-${c.id}.wav`, await voiceWav(c.voice));
    items.push({ id: c.id, role: 'cue', ...f });
  }
  if (bed.kind === 'pad') items.push({ id: 'bed', role: 'bed',
    ...await write(ctx.dir, 'mf-sound-bed.wav', await padWav()) });
  if (bed.kind === 'file') items.push({ id: 'bed', role: 'bed',
    url: rel(props.bed), bytes: fs.statSync(path.join(ctx.dir,
      rel(props.bed))).size });
  return items;
}

/** { faults, extra: { items, bindings, chapters, bedId } }. */
export async function audioBuild(props, inner, ctx) {
  const files = ctx.files ?? [], cues = props.cues ?? [];
  const chapters = props.chapters ?? [];
  const bed = bedOf(props, files);
  const faults = [...bed.faults, ...chapterFaults(chapters)];
  if (!Array.isArray(cues) || cues.length > CUES_MAX) faults.push(
    `audio-bed: "cues" is a list of at most ${CUES_MAX}`);
  else {
    cues.forEach((c, i) => faults.push(...cueFaults(c, i, inner, chapters,
      files)));
    const ids = cues.map((c) => c?.id);
    if (new Set(ids).size !== ids.length) faults.push('audio-bed: two '
      + 'cues share an id');
    if (!cues.length && !bed.kind) faults.push('audio-bed: the block '
      + 'needs at least one cue or a bed, or it has nothing to play');
  }
  if (faults.length) return { faults, extra: {} };
  const items = await itemsOf(props, cues, bed, ctx);
  const total = items.reduce((n, i) => n + i.bytes, 0);
  if (total > SOUND_MAX) return { faults: [`audio-bed: the sounds weigh `
    + `${total} bytes; ${SOUND_MAX} is the most`], extra: {} };
  return { faults: [], extra: { items, bindings: cues.map(bindingOf),
    chapters, bedId: bed.kind ? 'bed' : '' } };
}
