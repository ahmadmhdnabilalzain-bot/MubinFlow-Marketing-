// The 3D kinds that pass: a flat plane carrying a picture or film,
// points, a sky dome, text from a font file and loaded models. Every
// other way of making a solid is refused, however it is written.
import { BUILDERS, PICTURED } from './code-kinds.mjs';
import { walk, nameOf } from './code-walk.mjs';

const GEO = /geometry$/i;
const MESH = new RegExp(String.raw`new\s+[\w.]*(?:Instanced|Skinned|Batched)`
  + String.raw`?Mesh\s*\(|<(?:instanced)?[mM]esh\b`);
const POINTS = /\bPoints\b|<points\b|PointsMaterial|PointMaterial/;
const FONT = /FontLoader|useFont|Text3D/;
const BACK = /\bBackSide\b/;

/** Value uses of a geometry or builder name, with the node's parents. */
function uses(ast, spaces) {
  const found = [];
  const typeOnly = (ps) => ps.some((p) => p.type.startsWith('TSType')
    || p.type === 'ImportDeclaration' || p.type === 'TSInterfaceDeclaration');
  walk(ast.program, (n, parents) => {
    const parent = parents.at(-1);
    if (typeOnly(parents)) return;
    if (n.type === 'Identifier') {
      if (parent?.type === 'MemberExpression' && parent.property === n
        && !parent.computed) return;
      if (spaces.has(n.name)) {
        const isObject = parent?.type === 'MemberExpression'
          && parent.object === n;
        if (!isObject) found.push({ name: '*', node: n, parents });
        return;
      }
      if (parent?.type === 'ObjectProperty' && parent.key === n
        && !parent.shorthand) return;
      found.push({ name: n.name, node: n, parents });
    } else if (n.type === 'MemberExpression' && spaces.has(n.object?.name)) {
      found.push({ name: nameOf(n) ?? '*', node: n, parents });
    } else if (n.type === 'JSXOpeningElement'
      && typeof n.name?.name === 'string') {
      const tag = n.name.name;
      if (/^[a-z]/.test(tag)) found.push({ name: tag, node: n, parents });
    }
  });
  return found;
}

const sided = (text, node) => BACK.test(text.slice(node.start, node.end));

/** Every value of a name declared in the file, by name. */
function declared(ast) {
  const map = new Map();
  walk(ast.program, (n) => {
    if (n.type === 'VariableDeclarator' && n.id.name && n.init) {
      map.set(n.id.name, n.init);
    }
  });
  return map;
}

/** A sphere is a sky only when the mesh that holds it is seen from
 * inside: the material beside it says BackSide. */
function isSky(use, text, vars) {
  const holds = use.parents.findLast((p) => (p.type === 'NewExpression'
    && /Mesh$/.test(p.callee.property?.name ?? p.callee.name ?? ''))
    || (p.type === 'JSXElement' && p.openingElement.name?.name === 'mesh'));
  if (holds?.type === 'JSXElement') return sided(text, holds);
  if (holds) {
    return holds.arguments.slice(1).some((a) =>
      sided(text, vars.get(a.name) ?? a));
  }
  const d = use.parents.findLast((p) => p.type === 'VariableDeclarator');
  if (!d?.id.name) return false;
  const meshes = [...vars.values()].filter((v) => v.type === 'NewExpression'
    && v.arguments[0]?.name === d.id.name);
  return meshes.length > 0 && meshes.every((m) => m.arguments.slice(1)
    .some((a) => sided(text, vars.get(a.name) ?? a)));
}

function refusal(use, text, vars) {
  const n = use.name;
  if (n === '*') return 'it reaches into a 3D library by a built-up name';
  if (BUILDERS.has(n)) return `it builds a shape with ${n}`;
  if (!GEO.test(n)) return null;
  if (/^planeGeometry$|^Plane(Buffer)?Geometry$/.test(n)) {
    return PICTURED.test(text) ? null : 'it draws a flat panel that '
      + 'carries no picture or film';
  }
  if (/^(instanced)?bufferGeometry$/i.test(n)) {
    return POINTS.test(text) && !MESH.test(text) && !/setIndex\b/.test(text)
      ? null : 'it builds a surface from its own points list';
  }
  if (/^textGeometry$/i.test(n)) {
    return FONT.test(text) ? null : 'it builds letters with no font file';
  }
  if (/^sphere(Buffer)?geometry$/i.test(n) && isSky(use, text, vars)) {
    return null;
  }
  return `it builds a solid with ${n}`;
}

export function geometryFaults(ast, text, spaces) {
  const vars = declared(ast);
  return uses(ast, spaces).map((u) => refusal(u, text, vars))
    .filter(Boolean);
}
