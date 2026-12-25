// Copy bans code can see (4se C, 4sh 136): machine-sounding words and
// stock phrases in the text of pages, in English and Arabic.
import { readFileSync } from 'node:fs';
import { linePattern } from './ui-bans-lines.mjs';

const LIST = new URL('../../org/stock-words.json', import.meta.url);
const STOCK = JSON.parse(readFileSync(LIST, 'utf8'));
const ENGLISH = STOCK.en.join('|').replace(/'/g, "['’]");
const TEXTY = new RegExp(
  `(?:>|["'\`])[^<>"'\`]*\\b(${ENGLISH})\\b`, 'i');
// Whole words only, one attached prefix letter allowed.
const ARABIC = STOCK.ar.join('|');
const AR = new RegExp(
  `(?<![\\p{L}\\p{M}])[وفبلك]?(?:ال)?(?:${ARABIC})(?![\\p{L}\\p{M}])`, 'u');
const VAGUE = />\s*(Submit|Click here|OK|Learn more)\s*</;
const GRADIENT_TEXT = /bg-clip-text|background-clip\s*:\s*text/;

export const machineWords = linePattern(TEXTY,
  (m) => `machine-sounding word "${m[1]}" (4se C)`);
export const arabicStock = linePattern(AR, 'stock Arabic phrase (4se C)');
export const vagueButton = linePattern(VAGUE,
  (m) => `vague button copy "${m[1]}" (4sh 136)`);
export const gradientText = linePattern(GRADIENT_TEXT,
  'gradient text on a headline word (4se C)');
