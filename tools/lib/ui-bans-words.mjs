// Copy bans code can see (4se C, 4sh 136): machine-sounding words and
// stock phrases in the text of pages, in English and Arabic.
import { linePattern } from './ui-bans-lines.mjs';

const EN = ['unlock', 'elevate', 'empower', 'seamless(?:ly)?',
  'effortless(?:ly)?', 'revolutioni[sz]e', 'supercharge', 'cutting-edge',
  'game-changer',
  'next level', 'harness the power', 'navigate the landscape', 'delve',
  'tapestry', "in today's fast-paced world", 'look no further'];
const TEXTY = new RegExp(`(?:>|["'\`])[^<>"'\`]*\\b(${EN.join('|')})\\b`, 'i');
const AR = new RegExp(['في عالمنا المتسارع', 'حلول مبتكرة', 'نقلة نوعية',
  'الارتقاء بأعمالك', 'لا تبحث بعيدًا'].join('|'));
const VAGUE = />\s*(Submit|Click here|OK|Learn more)\s*</;
const GRADIENT_TEXT = /bg-clip-text|background-clip\s*:\s*text/;

export const machineWords = linePattern(TEXTY,
  (m) => `machine-sounding word "${m[1]}" (4se C)`);
export const arabicStock = linePattern(AR, 'stock Arabic phrase (4se C)');
export const vagueButton = linePattern(VAGUE,
  (m) => `vague button copy "${m[1]}" (4sh 136)`);
export const gradientText = linePattern(GRADIENT_TEXT,
  'gradient text on a headline word (4se C)');
