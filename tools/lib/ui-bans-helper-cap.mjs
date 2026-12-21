// The pixel ratio cap may come from the site runtime's shared helper
// (4sh-67, lead ruling 2026-12-21). A file is accepted only when this
// scan sees all of it: the helper imported from its own file and called,
// no other function or raw ratio under that roof, the scene observing
// whether it is on screen, and the helper's own maximum 2 or less.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HELPER = 'packages/site-runtime/src/capabilities.ts';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../..');
const readHelper = () => fs.readFileSync(path.join(ROOT, HELPER), 'utf8');

const code = (t) => t.replace(/\/\*[\s\S]*?\*\//g, ' ')
  .replace(/(^|[^:\\])\/\/.*$/gm, '$1');
const IMPORT = new RegExp('^\\s*import\\s+(type\\s+)?\\{([^}]*)\\}'
  + '\\s*from\\s*["\']([^"\']+)["\'];?', 'gm');
const NUM = '\\d(?:\\.\\d+)?';
const BOUND = new RegExp('^return\\s+Math\\.min\\(\\s*env\\.dpr\\s*,\\s*'
  + `(?:\\w+\\s*\\?\\s*(${NUM})\\s*:\\s*)?(${NUM})\\s*\\)\\s*;$`);

/** The helper's highest answer, or Infinity when it cannot be read. */
export function helperMax(source) {
  const body = /export function pixelRatioCap\b[^{]*\{([\s\S]*?)\n\}/
    .exec(code(source))?.[1];
  const returns = body?.match(/return\b[^;]*;/g) ?? [];
  const m = returns.length === 1 && BOUND.exec(returns[0]);
  return m ? Math.max(...m.slice(1).filter(Boolean).map(Number)) : Infinity;
}

function importsHelper(rel, text) {
  return [...text.matchAll(IMPORT)].some(([, typeOnly, names, from]) => {
    if (typeOnly || !from.startsWith('.')) return false;
    const to = path.posix.join(path.posix.dirname(rel), from);
    return `${to}.ts` === HELPER
      && names.split(',').some((n) => n.trim() === 'pixelRatioCap');
  });
}

/** True when the file's pixel ratio is capped by the shared helper. */
export function capsByHelper({ rel, text }, helper = readHelper) {
  const all = code(text);
  if (!importsHelper(rel, all)) return false;
  const rest = all.replace(IMPORT, '');
  const own = /\b(?:function|const|let|var|class)\s+pixelRatioCap\b/.test(rest)
    || /[(,]\s*pixelRatioCap\s*[,):=]/.test(rest)
    || /devicePixelRatio|\.dpr\b|pixelRatioCap\([^)]*\)\s*\*/.test(rest);
  return !own && /(?<!\.)\bpixelRatioCap\s*\(/.test(rest)
    && /\bnew IntersectionObserver\s*\(/.test(rest)
    && helperMax(helper()) <= 2;
}
