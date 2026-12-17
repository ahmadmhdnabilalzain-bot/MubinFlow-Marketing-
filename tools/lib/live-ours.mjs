// What ours is measured as, for the four aspects a still cannot show
// (LEDGER 4nt): the recording (capture.mjs --video, or the rendered mp4
// of a story or an ad), the probe's facts (tools/visual-probe.mjs), the
// lab figures of the capture and the phone at 390 and 360 wide. An
// unknown fact of ours is never given the benefit of the doubt.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const json = (f) => (fs.existsSync(f)
  ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
const bytes = (f) => ({ name: path.basename(f),
  bytes: new Uint8Array(fs.readFileSync(f)) });

/** Interaction facts from a probe folder's facts.json; null without. */
export function oursInteraction(dir) {
  const f = json(path.join(dir, 'facts.json'));
  if (!f || f.error) return null;
  const h = f.hover;
  const changed = h ? JSON.stringify(h.before) !== JSON.stringify(h.after)
    : null;
  const nav = f.desktop?.nav?.length ?? 0;
  return { hover: changed, focus: f.focus?.visible ?? null,
    menu: f.phoneMenu === true || f.desktopDropdown === true || nav <= 1,
    transitions: f.desktop?.transitions ?? null };
}

/** The phone at each width the probe measured, with its first screens. */
export function oursPhone(dir) {
  const f = json(path.join(dir, 'facts.json'));
  if (!f?.phoneWidths?.length) return null;
  const files = f.phoneWidths.map((w) => path.join(dir,
    `phone-${w.width}-first.png`)).filter((p) => fs.existsSync(p));
  return { facts: { widths: f.phoneWidths }, files: files.map(bytes) };
}

/** Lab figures of the capture: bytes moved, largest paint, shift. */
export function oursSpeed(dir) {
  const m = json(path.join(dir, 'manifest.json'))?.measures;
  if (!m) return null;
  return { loadMs: m.loadMs ?? null, lcpMs: m.lcpMs ?? null,
    kb: m.transferKb ?? null, cls: m.cls ?? null };
}

/** The recording a capture folder holds, or null. */
export function captureFilm(dir) {
  const v = json(path.join(dir, 'manifest.json'))?.video;
  return v && fs.existsSync(path.join(dir, v)) ? path.join(dir, v) : null;
}

const MOTION = '../../packages/video-tools/src/index.ts';
const FILM_LIMIT = 12 * 1024 * 1024;

/** A recording as measured facts and a contact sheet (the film itself,
 * sampled by the call, when it is too short for a sheet). Needs tsx. */
export async function motionOf(file, scratch) {
  const vt = await import(new URL(MOTION, pathToFileURL(
    path.join(import.meta.dirname, 'x'))).href);
  const fps = vt.frameRate(file);
  const frames = await vt.readThumbs(file);
  if (frames.length < vt.MIN_FRAMES) return null;
  const d = vt.steps(frames);
  const first = d.findIndex((v) => v > vt.MOVE_MIN);
  const n = (m) => m.findings.length;
  const facts = { fps, frames: frames.length,
    pops: n(vt.checkPops(frames, fps)),
    deadStops: n(vt.checkDeadStops(d, fps)),
    stepping: n(vt.checkStepping(d, fps)),
    firstMoveS: first < 0 ? null : Math.round(first / fps * 100) / 100,
    moveShare: d.filter((v) => v > vt.MOVE_MIN).length / d.length };
  try {
    const s = await vt.contactSheet(file, scratch);
    return { facts, files: [bytes(s.sheet)] };
  } catch {
    return fs.statSync(file).size <= FILM_LIMIT
      ? { facts, files: [bytes(file)] } : null;
  }
}
