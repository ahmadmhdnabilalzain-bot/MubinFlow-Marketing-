// What a script loads, and the names it takes three under.
import { ADDONS, CONFIG_PACKAGES, DREI, PACKAGES } from './code-kinds.mjs';
import { walk, nameOf } from './code-walk.mjs';

const local = (s) => /^(\.\.?\/|\/)/.test(s) && !/^\/\//.test(s);
// a style sheet or font cannot build a solid
const asset = (s) => s.startsWith('@fontsource') || /\.css$/.test(s);
const listed = (s, config) => local(s) || asset(s) || PACKAGES.has(s)
  || ADDONS.test(s) || (config && CONFIG_PACKAGES.has(s));

function sourceOf(n) {
  if (n.source && n.type !== 'ImportExpression') return n.source.value;
  const arg = n.type === 'ImportExpression' ? n.source : n.arguments?.[0];
  return arg?.type === 'StringLiteral' ? arg.value : undefined;
}

const loads = (n) => n.type === 'ImportExpression'
  || (n.type === 'CallExpression'
    && (n.callee.type === 'Import' || n.callee.name === 'require'))
  || (!!n.source && /^(Import|Export)/.test(n.type));

function driFaults(n) {
  if (n.type === 'ExportAllDeclaration') return ['it passes a whole 3D '
    + 'library on under another name'];
  const names = (n.specifiers ?? []).map((s) =>
    s.imported?.name ?? s.local?.name);
  if ((n.specifiers ?? []).some((s) =>
    s.type !== 'ImportSpecifier' && s.type !== 'ExportSpecifier')) {
    return ['it takes the whole drei library'];
  }
  return names.filter((x) => !DREI.has(x))
    .map((x) => `it uses drei's ${x}, which is not a listed helper`);
}

/** A whole 3D library handed on or loaded as one value, so its solids
 * could be picked by a built-up name. */
const passesOn = (n, from) => /^three($|\/addons$)/.test(from)
  && (n.type === 'ExportAllDeclaration' || n.type === 'ImportExpression'
    || n.type === 'CallExpression' || (n.specifiers ?? [])
      .some((s) => s.type === 'ExportNamespaceSpecifier'));

/** Plain reasons for every library the script loads. */
export function importFaults(ast, { config }) {
  const out = [];
  walk(ast.program, (n) => {
    if (!loads(n) || n.importKind === 'type') return;
    const from = sourceOf(n);
    if (from === undefined) out.push('it loads a library by a built-up '
      + 'name');
    else if (!listed(from, config)) out.push(`it loads "${from}", a `
      + 'library that is not listed');
    else if (from === '@react-three/drei') out.push(...driFaults(n));
    else if (passesOn(n, from)) {
      out.push('it passes a whole 3D library on under another name');
    }
  });
  return out;
}

const THREE = /^(three($|\/)|@add\/|@react-three\/)/;

/** Names that stand for a whole 3D library (`import * as THREE`). */
export function threeSpaces(ast) {
  const names = new Set();
  for (const n of ast.program.body) {
    if (n.type !== 'ImportDeclaration' || !THREE.test(n.source.value)) {
      continue;
    }
    for (const s of n.specifiers) {
      if (s.type !== 'ImportSpecifier') names.add(s.local.name);
    }
  }
  return names;
}

export { nameOf };
