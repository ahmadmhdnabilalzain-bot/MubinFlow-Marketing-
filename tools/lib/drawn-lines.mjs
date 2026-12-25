// Pack pages that offer a picture drawn by code (5bc, 5bd): a refused
// block or starter named as something to use, or a shader, canvas, CSS
// or SVG offered as a background, liquid, sky, land or particle field.
// A sentence that forbids it agrees. A study of other people's work
// stays when its page carries STUDY, which says what our version uses.
// A contradiction in other words is for a reading agent.
import fs from 'node:fs';
import path from 'node:path';
import { DRAWN_BLOCKS } from './drawn-objects.mjs';

export const STUDY = 'Our version of anything studied here uses a real or '
  + 'generated picture, film or model, or a plain ground';

const NO = new RegExp('\\b(no|not|never|nothing|without|don\'?t|refused?|'
  + 'refuses|banned|bans|avoid|instead of|rather than|nor|reject\\w*|'
  + 'cannot)\\b', 'i');

const NAMES = Object.keys(DRAWN_BLOCKS).filter((id) => id.includes('-'))
  .concat('cap-shaders-starter');
const NAMED = new RegExp(`(?<![\\w-])(${NAMES.join('|')}|shader-\\*)`
  + '(?![\\w-])');

const BY = '(shader|webgl|glsl|three\\.js|r3f)';
const FLAT = '(css|svg|canvas)';
const WHAT = '(background|backdrop|liquid|smoke|aurora|blobs?|mesh '
  + 'gradient|noise field|starfield|landscape|ocean|terrain world)';
const MADE = '(liquid|smoke|aurora|blobs?|mesh gradient|noise field|'
  + 'starfield|landscape)';
const OFFERS = [
  new RegExp(`\\b${BY}\\b[^.;:|]{0,40}\\b${WHAT}(?![\\w-])`, 'i'),
  new RegExp(`(?<![\\w-])${FLAT}\\b[^.;:|]{0,40}\\b${MADE}(?![\\w-])`, 'i'),
  new RegExp(`\\b${WHAT}\\b[^.;:|]{0,40}\\b(shader|glsl|fragment)\\b`, 'i'),
  new RegExp('\\b(particle (field|cloud|background|system behind)|gradient '
    + 'field|colour field behind|procedural (sea|sky|landscape|world|'
    + 'background|clouds?)|fluid (background|simulation behind)|animated '
    + '(mesh )?gradient|noise gradient|metaballs?)\\b', 'i'),
];

/** Paragraph-sized pieces: a wrapped sentence is read whole, a list item,
 * a table row or a heading on its own. */
function sentences(text) {
  const out = [];
  let held = '', from = 1;
  const push = () => { if (held) out.push({ line: from, text: held }); };
  text.split('\n').forEach((line, i) => {
    if (!line.trim() || /^\s*([-*|#]|\d+\.)/.test(line)) {
      push();
      held = '';
    }
    for (const part of line.split(/(?<=[.!?])\s+/)) {
      if (!held) from = i + 1;
      held = `${held} ${part}`.trim();
      if (/[.!?]$/.test(part)) { push(); held = ''; }
    }
  });
  push();
  return out;
}

/** Faults of one page: `file:line: what`. */
export function drawnLineFaults(file, text) {
  const study = text.replace(/\s+/g, ' ').includes(STUDY);
  return sentences(text).filter((s) => !NO.test(s.text)).flatMap((s) => {
    const hit = NAMED.exec(s.text)?.[1] ?? (study ? null
      : OFFERS.map((r) => r.exec(s.text)?.[0]).find(Boolean));
    return hit ? [`${file}:${s.line}: offers a picture drawn by code `
      + `("${hit}")`] : [];
  });
}

/** Generated block pages are held by the generator; Blender renders are
 * an allowed plate (org/settled), listed for the lead instead. */
const LEFT = /^skills\/(web-blocks|blender|external\/blender-[\w-]+)\//;

const pages = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? pages(path.join(dir, e.name))
    : e.name.endsWith('.md') && e.name !== 'sources.md'
      ? [path.join(dir, e.name)] : []));

export const drawnPackFaults = (root) => pages(path.join(root, 'skills'))
  .map((f) => [path.relative(root, f).split(path.sep).join('/'), f])
  .filter(([rel]) => !LEFT.test(rel))
  .flatMap(([rel, f]) => drawnLineFaults(rel, fs.readFileSync(f, 'utf8')));
