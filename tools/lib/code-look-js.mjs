// Agent-written script: only listed libraries, listed 3D kinds, no SVG,
// no 2D canvas, no reaching into three by a built-up name (5ad, 4sf,
// 4tn). One parse, one walk; each fault is a plain sentence.
import { parse } from '@babel/parser';
import { geometryFaults } from './code-look-geometry.mjs';
import { shaderFaults } from './shader-look.mjs';
import { importFaults, threeSpaces } from './code-look-imports.mjs';
import { walk, nameOf } from './code-walk.mjs';
import { CONTROL_ICONS } from './control-icons.mjs';

const SVG_TEXT = /<svg[\s>/]|svg\+xml|w3\.org\/2000\/svg|PHN2Zy/i;
const DATA_SHAPE = /data:\s*(model\/|application\/(octet-stream|json))/i;
const SVG_TAGS = new Set(['svg', 'path', 'circle', 'rect', 'ellipse',
  'polygon', 'polyline', 'line', 'foreignObject']);
const DISK = new Set(['writeFile', 'writeFileSync', 'appendFile',
  'appendFileSync', 'createWriteStream', 'copyFile', 'copyFileSync',
  'cpSync', 'emitFile']);

export function parseSource(text, path) {
  const ts = /\.(ts|mts|cts)$/i.test(path);
  return parse(text, { sourceType: 'unambiguous', errorRecovery: false,
    plugins: ts ? ['typescript'] : ['jsx', 'typescript'] });
}

function textOf(n) {
  if (n.type === 'StringLiteral') return n.value;
  if (n.type === 'TemplateElement') return n.value.cooked ?? n.value.raw;
  return null;
}

function stringFaults(text) {
  const out = [];
  if (SVG_TEXT.test(text)) out.push('it writes SVG in the code');
  if (DATA_SHAPE.test(text)) out.push('it carries a model inside the code');
  if (/\bvec[23]\b/.test(text) && text.includes(';')) {
    out.push(...shaderFaults(text).map((w) => `its shader draws ${w}`));
  }
  return out;
}

/** The text of a string written whole or in joined pieces, or null. */
function joined(n) {
  if (n?.type === 'StringLiteral') return n.value;
  if (n?.type !== 'BinaryExpression' || n.operator !== '+') return null;
  const [a, b] = [joined(n.left), joined(n.right)];
  return a === null || b === null ? null : a + b;
}

/** The pieces of our own control icons, each written as exactly one
 * whole icon. */
function iconPieces(root) {
  const found = new Set();
  walk(root, (n, parents) => {
    const up = parents.at(-1);
    if (up?.type === 'BinaryExpression' || !CONTROL_ICONS.includes(
      joined(n))) return;
    walk(n, (piece) => found.add(piece));
  });
  return found;
}

function canvas2d(n, parent) {
  if (nameOf(n) !== 'getContext') return false;
  if (parent?.type !== 'CallExpression' || parent.callee !== n) return true;
  const a = parent.arguments[0];
  return a?.type !== 'StringLiteral' || a.value === '2d';
}

const EVAL = new Set(['eval', 'Function']);

function callFaults(n) {
  const c = n.callee;
  const out = [];
  if (c.type === 'Identifier' && EVAL.has(c.name)) {
    out.push('it builds code from text');
  }
  const prop = c.type === 'MemberExpression' ? nameOf(c) : c.name;
  if (DISK.has(prop)) out.push('it writes files of its own');
  if (/^(parse|parseAsync)$/.test(prop ?? '') && /loader/i.test(
    c.object?.name ?? c.object?.callee?.name ?? '')) {
    out.push('it reads a model from text in the code');
  }
  return out;
}

function nodeFaults(n, parent) {
  const text = textOf(n);
  if (text !== null) return stringFaults(text);
  if (n.type === 'CallExpression' || n.type === 'NewExpression') {
    return callFaults(n);
  }
  if (n.type === 'MemberExpression' && canvas2d(n, parent)) {
    return ['it draws on a 2D canvas'];
  }
  if (n.type === 'JSXOpeningElement' && SVG_TAGS.has(n.name?.name)) {
    return ['it draws an SVG shape in the page'];
  }
  return [];
}

/** Plain reasons for one script file. `config`: a build settings file,
 * which may read the disk. */
export function scriptFaults(text, path, { config = false } = {}) {
  let ast;
  try { ast = parseSource(text, path); } catch {
    return ['it cannot be read, so it cannot be checked'];
  }
  const found = new Set(importFaults(ast, { config }));
  const spaces = threeSpaces(ast);
  const icons = iconPieces(ast.program);
  walk(ast.program, (n, parents) => {
    if (icons.has(n)) return;
    for (const f of nodeFaults(n, parents.at(-1))) found.add(f);
  });
  for (const f of geometryFaults(ast, text, spaces)) found.add(f);
  return [...found];
}
