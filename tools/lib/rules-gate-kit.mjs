// Small parts for the table of banned-pattern gates (LEDGER 4tn: a
// guideline is code). A gate is { id, ledger, exts, text, detect,
// fault, clean }: `detect({ text, ext, rel })` returns [{ line, why }],
// and `fault` and `clean` are the planted breach and a passing sample,
// each { ext, text }, so one test can prove every gate both ways.
import { declarations, lineIndex, ruleBlocks } from './ui-bans-css.mjs';
import { parseColors } from './ui-bans-color.mjs';

export const MARKUP = ['.html', '.css', '.tsx', '.svg', '.ts', '.mjs', '.js'];
export const PAGE = ['.html', '.css', '.tsx', '.js', '.ts'];
export const STYLE = ['.html', '.css', '.tsx'];

/** A gate record; `where` is the ext of both samples unless they say. */
export function gate(id, ledger, exts, text, detect, bad, good) {
  const ext = exts[0];
  const sample = (s) => (typeof s === 'string' ? { ext, text: s } : s);
  return { id, ledger, exts, text, detect,
    fault: sample(bad), clean: sample(good) };
}

/** Findings of every match of `re`; `ok(m)` may excuse a match. */
export function matches(text, re, why, ok = () => true) {
  const at = lineIndex(text);
  const out = [];
  for (const m of text.matchAll(re)) {
    if (!ok(m)) continue;
    out.push({ line: at(m.index), why: typeof why === 'function'
      ? why(m) : why });
  }
  return out;
}

/** CSS blocks whose selector or body satisfy `pred(block)`. */
export function blocksWhere(text, pred, why) {
  const at = lineIndex(text);
  const blocks = ruleBlocks(text).map((b) => ({ ...b, selector:
    b.selector.replace(/^[\s\S]*<style[^>]*>/i, '').trim() }));
  return blocks.filter(pred).map((b) => (
    { line: at(b.start), why: typeof why === 'function' ? why(b) : why }));
}

const PROPS = (s) => new Set(s.split(' '));
export const decl = (text, props) => declarations(text, PROPS(props));

/** The pixel size of a CSS length, or null (rem and em count as 16). */
export function pxOf(v) {
  const m = /^\s*(-?[\d.]+)(px|rem|em)?\s*$/.exec(String(v));
  if (!m) return null;
  return m[2] === 'px' || !m[2] ? +m[1] : +m[1] * 16;
}

/** A property's value inside one block body, or undefined. */
export function prop(body, name) {
  const m = new RegExp(`(?:^|[;{\\s])${name}\\s*:\\s*([^;}]+)`, 'i')
    .exec(body);
  return m?.[1].trim();
}

const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
export const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g)
  + 0.0722 * lin(c.b);

/** WCAG contrast ratio of two opaque colours. */
export function contrast(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export const firstColour = (v) => parseColors(String(v ?? ''))[0];

/** A regular expression from raw pieces, so a long one can wrap. */
export const R = (flags, ...parts) => new RegExp(parts.join(''), flags);
