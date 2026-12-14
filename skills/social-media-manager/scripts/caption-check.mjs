#!/usr/bin/env node
// Checks one caption against a platform: length, the "more" cut,
// hashtags, emoji up front and mixed-script blocks.
// Run: node caption-check.mjs --platform instagram --text "..."
//      node caption-check.mjs --platform linkedin --file caption.txt
//      node caption-check.mjs --alt "A baker lifts a tray of loaves"
// Limits are starting values from sources.md S5311, S5306 and the
// pack's hooks file; re-check each in the composer on the day.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const LIMITS = {
  instagram: { limit: 2200, cut: 125 },
  linkedin: { limit: 3000, cut: 210 },
  x: { limit: 280, cut: null },
  tiktok: { limit: 4000, cut: null },
  'youtube-title': { limit: 100, cut: null },
  'youtube-description': { limit: 5000, cut: null },
  threads: { limit: 500, cut: null },
};

const ARABIC = /[؀-ۿ]/;
const LATIN_RUN = /[A-Za-z]{3,}/;
const EMOJI = /\p{Extended_Pictographic}/u;
const isLetter = (c) => /\p{L}/u.test(c || '');

export function check({ platform, text }) {
  const spec = LIMITS[platform];
  if (!spec) throw new Error(`unknown platform: ${platform}`);
  const chars = [...text];
  const flags = [];
  const out = { platform, length: chars.length, limit: spec.limit, flags };
  if (chars.length > spec.limit) flags.push('over-limit');
  if (spec.cut && chars.length > spec.cut) {
    out.visible = chars.slice(0, spec.cut).join('');
    if (isLetter(chars[spec.cut - 1]) && isLetter(chars[spec.cut])) {
      flags.push('cut-mid-word');
    }
  }
  out.hashtags = (text.match(/(^|\s)#\S+/g) || []).length;
  if (out.hashtags > 5) flags.push('too-many-hashtags');
  const firstWords = text.trim().split(/\s+/).slice(0, 3).join(' ');
  if (EMOJI.test(firstWords)) flags.push('emoji-in-first-3-words');
  const blocks = text.split(/\n\s*\n/);
  out.mixedBlocks = blocks.filter(
    (b) => ARABIC.test(b) && LATIN_RUN.test(b)).length;
  if (out.mixedBlocks > 0) flags.push('mixed-script-block');
  return out;
}

// Alt text: kept under about 125 characters (S5312), no "image of".
export function checkAlt(text) {
  const t = text.trim();
  const flags = [];
  if (!t) flags.push('empty');
  if (t.length > 125) flags.push('over-125');
  if (/^(image|picture|photo|graphic) of\b/i.test(t)) {
    flags.push('starts-with-image-of');
  }
  return { length: t.length, flags };
}

function arg(argv, name) {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
}

function main(argv) {
  if (argv.includes('--alt')) {
    const r = checkAlt(arg(argv, 'alt') || '');
    console.log(JSON.stringify(r, null, 2));
    return r.flags.length ? 1 : 0;
  }
  const platform = arg(argv, 'platform');
  const file = arg(argv, 'file');
  const text = file ? fs.readFileSync(file, 'utf8') : arg(argv, 'text');
  if (!platform || text === undefined) {
    console.error('usage: caption-check.mjs --platform <p> '
      + '(--text "..." | --file f)');
    return 2;
  }
  const r = check({ platform, text });
  console.log(JSON.stringify(r, null, 2));
  return r.flags.length ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
