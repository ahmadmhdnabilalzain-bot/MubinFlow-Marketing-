// smoothstep with edge0 >= edge1 is undefined in GLSL ES. The safe form
// is 1.0 - smoothstep(e1, e0, x). This finds every call whose two edges
// are written as number literals in the wrong order.
import fs from 'node:fs';
import path from 'node:path';

const NUM = /^-?(?:\d+\.?\d*|\.\d+)$/;

function argsFrom(text, i) {
  const out = [];
  let depth = 0;
  let start = i;
  for (let j = i; j < text.length; j++) {
    const c = text[j];
    if (c === '(') depth++;
    else if (c === ')') {
      if (depth === 0) { out.push(text.slice(start, j)); return out; }
      depth--;
    } else if (c === ',' && depth === 0) {
      out.push(text.slice(start, j));
      start = j + 1;
    }
  }
  return null;
}

/** Calls with literal edges where edge0 >= edge1: [{ line, call }]. */
export function reversedEdges(text) {
  const found = [];
  let idx = -1;
  while ((idx = text.indexOf('smoothstep(', idx + 1)) >= 0) {
    if (idx > 0 && /[\w.]/.test(text[idx - 1])) continue;
    const a = argsFrom(text, idx + 11);
    if (!a || a.length !== 3) continue;
    const [e0, e1] = [a[0].trim(), a[1].trim()];
    if (NUM.test(e0) && NUM.test(e1) && parseFloat(e0) >= parseFloat(e1)) {
      found.push({ line: text.slice(0, idx).split('\n').length,
        call: `smoothstep(${e0},${e1},...)` });
    }
  }
  return found;
}

const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'dist') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|mjs|js)$/.test(e.name)) out.push(p);
  }
  return out;
};

/** Every reversed pair in packages/*\/src, as "file:line call". */
export function reversedEdgesInPackages(root = '.') {
  const faults = [];
  const pk = path.join(root, 'packages');
  for (const p of fs.readdirSync(pk)) {
    const src = path.join(pk, p, 'src');
    if (!fs.existsSync(src)) continue;
    for (const f of walk(src)) {
      for (const r of reversedEdges(fs.readFileSync(f, 'utf8'))) {
        faults.push(`${path.relative(root, f)}:${r.line} ${r.call}`);
      }
    }
  }
  return faults;
}
