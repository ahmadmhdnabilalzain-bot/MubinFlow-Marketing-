// The files a client attaches to a social order (LEDGER 4vy, capability
// reach pu-file-door and f-restyle): a 3D model (GLB), a Lottie, a Rive
// file, a clip of their own film, or a photograph of their product, place
// or a real person (only with that person's written consent, kept with
// it). The kind is read from the first
// bytes, never from the name; the size, the triangles, the weight and
// the length are held to the limits the studio and the film models
// take; anything else is refused in words before any render or spend.
// A kept file is named by an id the writer uses in `motion` (`lottie.
// file`, `rive.file`, a 3D `subject: "file"`) or in `film.from`. The
// rights line is the client's (org/asset-rights.json clientSupplied).
// No model call here. Run under tsx (the studio's readers are TS).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ownRecord } from './own-record.mjs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { sizeOf } from './social-genfilm-rules.mjs';

const root = new URL('../../', import.meta.url).pathname;
const pkg = (f) => new URL(`../../packages/${f}`, import.meta.url).href;

/** What each kind may weigh, and what a GLB or a clip may hold. */
export const FILE_LIMITS = { glbBytes: 20 * 1024 * 1024,
  glbTriangles: 500_000, lottieBytes: 500_000, lottieFrames: 450,
  riveBytes: 5 * 1024 * 1024, clipBytes: 100e6, clipMin: 4, clipMax: 30,
  photoBytes: 20 * 1024 * 1024 };
export const FILE_KINDS = ['glb', 'lottie', 'rive', 'clip', 'photo'];
export const PHOTO_OF = ['product', 'place', 'person'];
const at = (b, i, s) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));

/** The kind of a file from its first bytes, or undefined. */
export function kindOfBytes(b) {
  if (at(b, 0, 'glTF')) return 'glb';
  if (at(b, 0, 'RIVE')) return 'rive';
  if (sizeOf(Buffer.from(b.subarray(0, 65536)))) return 'photo';
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) {
    return 'clip';
  }
  if (at(b, 4, 'ftyp') && !at(b, 8, 'M4A ')) return 'clip';
  const head = Buffer.from(b.subarray(0, 64)).toString('utf8').trimStart();
  return head.startsWith('{') ? 'lottie' : undefined;
}

/** The rights line of a file the client gave (asset-rights.json). */
export function rightsLine() {
  const c = JSON.parse(fs.readFileSync(path.join(root,
    'org/asset-rights.json'), 'utf8')).clientSupplied;
  return { licence: c.licence, holder: c.holder };
}

const idOf = (name) => String(name).replace(/\.[^.]+$/, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  .slice(0, 40);
const capWords = (n, kind, max) => `the ${kind} is ${n} bytes; the `
  + `limit is ${max}`;

function inScratch(bytes, ext, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-file-'));
  const file = path.join(dir, `f.${ext}`);
  try { fs.writeFileSync(file, bytes); return fn(file, dir); } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

async function glbFacts(bytes) {
  if (bytes.length > FILE_LIMITS.glbBytes) return { why: [capWords(
    bytes.length, 'model', FILE_LIMITS.glbBytes)] };
  const m = await import(pkg('studio/three-d/src/model-glb.ts'));
  try {
    return inScratch(bytes, 'glb', (file, dir) => {
      const { spec } = m.resolveGlb({ kind: 'glb', file: 'f.glb',
        size: 18, licence: 'client-supplied', source: 'client',
        loop: true, rate: 1 }, dir);
      return spec.triangles > FILE_LIMITS.glbTriangles ? { why: [
        `the model has ${spec.triangles} triangles; a reel takes at `
        + `most ${FILE_LIMITS.glbTriangles}: reduce the model and attach `
        + 'it again'] } : { facts: { triangles: spec.triangles,
        clips: spec.clips.map((c) => c.name) } };
    });
  } catch (e) { return { why: [String(e.message)] }; }
}

async function lottieFacts(bytes) {
  if (bytes.length > FILE_LIMITS.lottieBytes) return { why: [capWords(
    bytes.length, 'Lottie', FILE_LIMITS.lottieBytes)] };
  const { probeLottie } = await import(pkg('studio/src/lottie/index.ts'));
  let p;
  try { p = probeLottie(JSON.parse(bytes.toString('utf8'))); } catch (e) {
    return { why: [`the Lottie cannot be read: ${String(e.message)}`] };
  }
  const why = p.unsupported.map((u) => `the Lottie holds what the player `
    + `cannot draw: ${u}`);
  if (p.frames > FILE_LIMITS.lottieFrames) why.push(`the Lottie has `
    + `${p.frames} frames; a reel takes at most ${FILE_LIMITS.lottieFrames}`);
  return why.length ? { why } : { facts: { width: p.width,
    height: p.height, fps: p.fps, frames: p.frames, seconds: p.seconds,
    layers: p.layers, bytes: bytes.length } };
}

function riveFacts(bytes) {
  return bytes.length > FILE_LIMITS.riveBytes ? { why: [capWords(
    bytes.length, 'Rive file', FILE_LIMITS.riveBytes)] }
    : { facts: { bytes: bytes.length } };
}

function photoFacts(bytes) {
  if (bytes.length > FILE_LIMITS.photoBytes) return { why: [capWords(
    bytes.length, 'photograph', FILE_LIMITS.photoBytes)] };
  const s = sizeOf(bytes);
  return { facts: { width: s.w, height: s.h, bytes: bytes.length } };
}

function clipFacts(bytes) {
  if (bytes.length > FILE_LIMITS.clipBytes) return { why: [capWords(
    bytes.length, 'clip', FILE_LIMITS.clipBytes)] };
  const r = inScratch(bytes, 'mp4', (file) => spawnSync('ffprobe', ['-v',
    'error', '-select_streams', 'v:0', '-show_entries',
    'stream=width,height:format=duration', '-of', 'json', file],
  { encoding: 'utf8' }));
  let j;
  try { j = JSON.parse(r.stdout); } catch { j = {}; }
  const s = j.streams?.[0];
  const secs = Number(j.format?.duration);
  if (!s || !(secs > 0)) return { why: ['the clip holds no picture that '
    + 'can be read'] };
  if (secs < FILE_LIMITS.clipMin || secs > FILE_LIMITS.clipMax) {
    return { why: [`the clip is ${secs.toFixed(1)} s; the film models `
      + `take ${FILE_LIMITS.clipMin} to ${FILE_LIMITS.clipMax} s: cut it`] };
  }
  return { facts: { width: s.width, height: s.height, seconds:
    Math.round(secs * 10) / 10, bytes: bytes.length } };
}

/** The reasons a file cannot be used, or its kind and facts. Free. */
export async function checkFile({ name, bytes }) {
  const b = Buffer.from(bytes);
  const kind = kindOfBytes(b);
  if (!kind) return { ok: false, reasons: [`${name}: the file is none of `
    + 'a GLB model, a Lottie, a Rive file, a film (mp4, mov, webm) or a '
    + 'photograph (PNG, JPEG)'] };
  const got = await { glb: glbFacts, lottie: lottieFacts, rive: riveFacts,
    clip: clipFacts, photo: photoFacts }[kind](b);
  return got.why ? { ok: false, kind, reasons: got.why.map((w) =>
    `${name}: ${w}`) } : { ok: true, kind, facts: got.facts };
}

const SAFE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/;
/** The folder of an order's files; the client and order ids are one
 * path part each, never a path (no `..`, no separator). */
const dirOf = (base, c, o) => {
  if (!SAFE.test(String(c)) || !SAFE.test(String(o))
    || /\.\./.test(`${c}${o}`)) throw new Error('the client or order is '
    + 'not a plain id');
  return path.join(base, 'files', c, o);
};
const EXT = { glb: 'glb', lottie: 'json', rive: 'riv', clip: 'mp4',
  photo: 'img' };

/** Why a photograph cannot be taken: it says what it shows, and a real
 * person's comes with their written consent (PDF or a scanned page). */
function photoRefusal(of, consent) {
  if (!PHOTO_OF.includes(of)) return 'say what the photograph shows: a '
    + 'product, a place or a person';
  if (of !== 'person') return undefined;
  const b = Buffer.from(consent?.bytes ?? []);
  return at(b, 0, '%PDF') || sizeOf(b) ? undefined : 'a real person\'s '
    + 'photograph is used only with their written consent: attach it (PDF, '
    + 'PNG or JPEG) with the photograph';
}

/** Keeps a client's file for an order (the order form's door): refused
 * in words, or `{ ok: true, file }` with the record the writer and the
 * steps read. The same name given twice keeps the later file. */
export async function attachFile(base, c, o, { name, bytes, of,
  consent }) {
  const got = await checkFile({ name, bytes });
  if (!got.ok) return got;
  const why = got.kind === 'photo' && photoRefusal(of, consent);
  if (why) return { ok: false, reasons: [`${name}: ${why}`] };
  const id = idOf(name);
  if (!id) return { ok: false, reasons: [`${name}: the name holds no `
    + 'letters or digits'] };
  let dir;
  try { dir = dirOf(base, c, o); } catch (e) {
    return { ok: false, reasons: [`${name}: ${e.message}`] };
  }
  fs.mkdirSync(dir, { recursive: true });
  // the list is read first: nothing is written beside one nobody can read
  const index = readIndex(dir);
  const b = Buffer.from(bytes);
  const stored = `${id}.${EXT[got.kind]}`;
  fs.writeFileSync(path.join(dir, stored), b);
  // a file of the same id kept under another extension is replaced
  for (const x of index) if (x.id === id && x.stored !== stored) {
    fs.rmSync(path.join(dir, x.stored), { force: true });
  }
  const file = { id, kind: got.kind, name, stored, bytes: b.length,
    sha256: createHash('sha256').update(b).digest('hex'),
    facts: got.facts, rights: rightsLine(),
    ...(got.kind === 'photo' ? { of } : {}) };
  if (of === 'person') {
    file.consent = `${id}-consent`;
    fs.writeFileSync(path.join(dir, file.consent),
      Buffer.from(consent.bytes));
  }
  fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify(
    [...index.filter((x) => x.id !== id), file]));
  return { ok: true, file };
}

const readIndex = (dir) => ownRecord(path.join(dir, 'index.json')) ?? [];

/** The order's files by id, each with the path of its kept copy. */
export function filesOfOrder(base, c, o) {
  const dir = dirOf(base, c, o);
  return Object.fromEntries(readIndex(dir).map((f) => [f.id,
    { ...f, path: path.join(dir, f.stored) }]));
}

/** What the writer is told of the order's files (added to the
 * catalogue text); '' when the order holds none. */
export function filesText(files) {
  const list = Object.values(files ?? {});
  if (!list.length) return '';
  const use = { glb: 'a 3D subject: { subject: "file", file: <id> }',
    lottie: 'motion.lottie: { file: <id> }',
    rive: 'motion.rive: { file: <id>, inputs }',
    clip: 'film: { from: <id>, mode: "restyle" | "motion", scene }',
    photo: 'the client\'s own photograph, for the film\'s prepared list' };
  return '\n### The client\'s own files (use by id; never invent one)\n'
    + list.map((f) => `- ${f.id}: ${f.kind} (${use[f.kind]})`).join('\n');
}

/** The file named by `id`, of the kind wanted, or the reason in words. */
export function pickFile(files, id, kind, label) {
  if (typeof id !== 'string' || !id) return { why: `${label}: name the `
    + 'id of one of the order\'s files' };
  const f = files?.[id];
  if (!f) return { why: `${label}: "${id}" is not a file of this order`
    + (Object.keys(files ?? {}).length ? ` (its files: ${Object.keys(files)
      .join(', ')})` : ' (the order holds no client file)') };
  return f.kind === kind ? { file: f } : { why: `${label}: "${id}" is a `
    + `${f.kind}, not a ${kind}` };
}
