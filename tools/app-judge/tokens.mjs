// Reads the app colour tokens from app-tokens.css and checks that every
// text-on-surface pair we ship reaches WCAG AA, in light and in dark.
import fs from 'node:fs';
import { parseColour, ratio } from './contrast.mjs';

export const TOKENS_FILE = new URL(
  '../../apps/web/src/styles/app-tokens.css', import.meta.url);

/** [text token, surface token, minimum ratio] */
export const PAIRS = [
  ['ink', 'canvas', 7], ['ink', 'surface', 7], ['ink', 'sunken', 7],
  ['text-2', 'canvas', 4.5], ['text-2', 'surface', 4.5],
  ['text-2', 'sunken', 4.5], ['text-3', 'canvas', 4.5],
  ['text-3', 'surface', 4.5], ['text-3', 'sunken', 4.5],
  ['on-ink', 'ink', 7], ['on-ink', 'ink-2', 4.5],
  ['ok', 'ok-wash', 4.5], ['warn', 'warn-wash', 4.5],
  ['bad', 'bad-wash', 4.5], ['info', 'info-wash', 4.5],
  ['mark-ink', 'mark-wash', 4.5], ['bad', 'surface', 4.5],
];

function block(css, selector) {
  const at = css.indexOf(`${selector} {`);
  if (at < 0) throw new Error(`no ${selector} block in tokens`);
  return css.slice(at, css.indexOf('}', at));
}

function vars(text) {
  const out = {};
  for (const m of text.matchAll(/--app-([a-z0-9-]+):\s*([^;]+);/g)) {
    out[m[1]] = m[2].trim().replace(/\s+/g, ' ');
  }
  return out;
}

/** {light: {name: colour}, dark: {...}} (dark falls back to light). */
export function readTokens(css = fs.readFileSync(TOKENS_FILE, 'utf8')) {
  const light = vars(block(css, ':root'));
  const dark = { ...light, ...vars(block(css, ':root[data-theme="dark"]')) };
  return { light, dark };
}

/** One result per pair and mode: {mode, pair, ratio, need, ok}. */
export function checkTokenContrast(css) {
  const t = readTokens(css);
  const out = [];
  for (const mode of ['light', 'dark']) {
    for (const [fg, bg, need] of PAIRS) {
      const surface = parseColour(t[mode][bg]);
      const text = parseColour(t[mode][fg]);
      const r = ratio(text, surface);
      out.push({ mode, pair: `${fg} on ${bg}`, ratio: +r.toFixed(2),
        need, ok: r >= need });
    }
  }
  return out;
}
