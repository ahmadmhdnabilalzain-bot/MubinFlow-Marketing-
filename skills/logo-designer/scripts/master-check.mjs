// Checks an SVG logo master for what breaks at hand-over: live text,
// raster, hidden layers, effects, too many colours, default names.
// Usage: node master-check.mjs file.svg [--max-colours 2]
import fs from 'node:fs';

const HEX = /#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g;
const count = (s, re) => (s.match(re) || []).length;

export function colours(svg) {
  const set = new Set();
  for (const m of svg.matchAll(HEX)) {
    let h = m[1].toLowerCase();
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    set.add(`#${h}`);
  }
  for (const m of svg.matchAll(/\b(?:fill|stroke)="([a-z]+)"/g)) {
    if (!['none', 'currentcolor', 'inherit'].includes(m[1])) {
      set.add(m[1]);
    }
  }
  return [...set].sort();
}

function tally(svg) {
  return {
    text: count(svg, /<text[\s>]/g),
    image: count(svg, /<image[\s>]/g),
    hidden: count(svg, /display\s*[:=]\s*"?none|visibility\s*[:=]\s*"?hidden/g),
    effects: count(svg, /<(filter|mask|foreignObject)[\s>]/g),
    gradients: count(svg, /<(linear|radial)Gradient[\s>]/g),
    defaultIds: count(svg, /\bid="(?:g|path|rect|layer|text)\d+"/g),
    strokes: count(svg, /stroke="(?!none)[^"]+"/g),
  };
}

export function checkMaster(svg, { maxColours = 2 } = {}) {
  if (!/<svg[\s>]/.test(svg)) throw new Error('not an SVG');
  const t = tally(svg);
  const cols = colours(svg);
  const f = [];
  if (!/viewBox="/.test(svg)) f.push('no viewBox: it will not scale');
  if (t.text) f.push(`live text in ${t.text} element(s): outline it`);
  if (t.image) f.push(`${t.image} embedded raster image(s)`);
  if (t.hidden) f.push(`${t.hidden} hidden element(s): delete them`);
  if (t.effects) f.push(`${t.effects} filter, mask or foreignObject`);
  if (t.gradients) f.push(`${t.gradients} gradient(s): needs a flat version`);
  if (t.defaultIds) f.push(`${t.defaultIds} default id(s): name the layers`);
  if (t.strokes) f.push(`${t.strokes} stroke(s): expand before cutting`);
  if (cols.length > maxColours) {
    f.push(`${cols.length} colours (more than ${maxColours})`);
  }
  return { ok: f.length === 0, findings: f, colours: cols, ...t };
}

const file = process.argv[2];
if (process.argv[1].endsWith('master-check.mjs') && file) {
  const i = process.argv.indexOf('--max-colours');
  const max = i > 0 ? Number(process.argv[i + 1]) : 2;
  const r = checkMaster(fs.readFileSync(file, 'utf8'), { maxColours: max });
  console.log(JSON.stringify(r, null, 2));
  process.exitCode = r.ok ? 0 : 1;
}
