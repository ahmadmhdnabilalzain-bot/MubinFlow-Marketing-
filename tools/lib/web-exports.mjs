// The export choice of a website order (CAP-BAKE-EXPORTS): the client
// may ask, in the intake, for the scene clip as a file of their own,
// beyond the page clip (MP4, 640 wide, 30 frames a second). The answer
// is one optional intake field, `exports`, in the client's words; this
// reads it into a format, a width and a frame rate. What the choice
// costs (time, weight) is said in the intake question itself (4me).
import { CLASSES } from './frame-rate.mjs';
import { FILM_SIZES } from '../../org/film-sizes.mjs';
import { overNote } from './client-bounds.mjs';
import fs from 'node:fs';
import path from 'node:path';

/** What the page clip is, always (the page carries no heavier clip). */
export const PAGE_CLIP = { format: 'mp4', width: 640,
  fps: CLASSES.animation.deliver };

/** The widest export a client can choose. Films are 1080p or 720p
 * only (5ay). The 4K entry below (3840) stays in the code, off. */
export const CLIENT_MAX_WIDTH = FILM_SIZES.maxLongSide;
const HD_WIDTH = 1280;
const NO_4K = '4K is not offered yet; made at 1920';

/** Widths the client's words name, in the order they are tried. */
const SIZES = [[/\b(?:4k|uhd|2160p?|3840)\b/i, 3840],
  [/\b(?:full\s*hd|fhd|1080p?|1920)\b/i, 1920],
  [/\b(?:hd|720p?|1280)\b/i, 1280]];
const NONE = /^\s*(?:none|no|nothing|page clip only|no thanks?)\W*$/i;

/** The choice in the client's words, or null when there is none. */
export function parseExports(text) {
  const t = String(text ?? '').trim();
  if (!t || NONE.test(t)) return null;
  const long = overNote(t, 'the export wish');
  if (long) throw new Error(long);
  const web = /webm/i.test(t), mp = /mp4/i.test(t);
  const format = web && mp ? 'both' : web ? 'webm' : 'mp4';
  const size = SIZES.find(([re]) => re.test(t));
  const px = /\b(\d{3,4})\s*(?:px|wide)\b/i.exec(t);
  const asked = size ? size[1] : px ? Number(px[1]) : 1920;
  const width = asked <= HD_WIDTH ? HD_WIDTH : CLIENT_MAX_WIDTH;
  const rate = /\b(\d{2,3})\s*(?:fps|f\/s|frames|hz)/i.exec(t);
  const { min, max, deliver } = CLASSES.animation;
  const want = rate ? Number(rate[1]) : deliver;
  const fps = Math.min(max, Math.max(min, want));
  const why = [width < asked ? NO_4K : '', fps !== want ? `a clip runs `
    + `at ${min} to ${max} frames a second; made at ${fps}` : '']
    .filter(Boolean).join('; ');
  const capped = why ? { reason: why } : {};
  return { format, width, fps, words: t, ...capped };
}

const readJson = (f) => {
  try { return JSON.parse(fs.readFileSync(path.resolve(f), 'utf8')); } catch {
    return {};
  }
};

/** The order's export choice: a chat intake keeps it as the floor
 * answer `exports`; a recorded stand-in brief as `exports`. */
export function exportsOf(order) {
  const file = order?.intake?.file;
  if (!file) return null;
  const s = readJson(file);
  const v = order.intake.kind === 'chat' ? s.floor?.exports?.value
    : s.exports;
  return parseExports(typeof v === 'string' ? v : v?.value);
}

/** The formats a choice makes: one file each. */
export const formatsOf = (e) => (e.format === 'both' ? ['mp4', 'webm']
  : [e.format]);

/** The file name of one export of a sequence (no folder). */
export const exportName = (hash, e, format) =>
  `scene-${hash}-${e.width}w-${e.fps}fps.${format}`;
