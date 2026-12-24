// The hero title of a film (LEDGER 5ax): real type made solid in Blender,
// drawn over the last seconds of the film on a transparent ground. The
// order is checked before anything is paid: a film that asked for a title
// it cannot have is not made, and is never delivered without it.
import fs from 'node:fs';
import path from 'node:path';
import { ffmpeg } from './social-genfilm-ffmpeg.mjs';
import { END_709 } from './rec709.mjs';
import { shapeOfFilm } from './social-genfilm-shape.mjs';

const KEYS = ['words', 'sub', 'style', 'brand'];
const HEX = /^#[0-9a-fA-F]{6}$/;

/** The reasons, in words, `film.title` cannot be asked; [] when fine. */
export function titleFaults(film) {
  const t = film?.title;
  if (t === undefined) return [];
  if (!t || typeof t !== 'object' || Object.keys(t).some((k) =>
    !KEYS.includes(k)) || typeof t.words !== 'string' || !t.words.trim()
    || typeof t.style !== 'string' || !HEX.test(t.brand?.primary)
    || !HEX.test(t.brand?.accent)) {
    return ['title is { words, sub?, style, brand: { primary, accent } } '
      + 'with #RRGGBB colours'];
  }
  return [];
}

/** The order the Blender title is made from: the film's own shape. */
export const titleOrder = (film) => ({ ...film.title, piece: 'hero',
  shape: shapeOfFilm(film).aspect, size: '1080p' });

/** Refuses, free and before any payment, a title that cannot be made. */
export async function readyTitle({ film, seconds, d }) {
  if (!film.title) return;
  if (!d.titleCheck || !d.title || !d.layTitle) {
    throw new Error('the film asks for a title and this host has no title '
      + 'door; nothing was made');
  }
  const got = await d.titleCheck(titleOrder(film));
  if (got.seconds > seconds) {
    throw new Error(`the title runs ${got.seconds} s and the film ${seconds}`
      + ' s; nothing was made');
  }
}

/** The title made and laid over the last seconds of `out`. */
export async function laidTitle({ film, out, dir, d }) {
  if (!film.title) return undefined;
  const made = await d.title(titleOrder(film), dir);
  const { lengthMs } = await d.probe(out);
  const at = Math.max(0, lengthMs / 1000 - made.seconds);
  await d.layTitle(out, made.file, at);
  return { file: path.basename(made.file), seconds: made.seconds,
    at: Math.round(at * 1000) / 1000 };
}

/** The title video, whose ground is transparent, over `film` from `at`. */
export function overlayTitle(film, title, at) {
  const out = `${film}.titled.mp4`;
  ffmpeg(['-i', film, '-itsoffset', String(at), '-i', title,
    '-filter_complex', '[0:v][1:v]overlay=format=auto:eof_action=pass,'
    + `${END_709}[v]`, '-map', '[v]', '-map', '0:a?', '-c:v', 'libx264',
    '-c:a', 'copy', out]);
  fs.renameSync(out, film);
}
