// One JS or TS file, read once: what it imports, exports and names.
import { parse as babel } from '@babel/parser';

const PLUGINS = (file) => [
  ...(/\.[mc]?tsx?$/.test(file) ? ['typescript'] : []),
  ...(/\.(tsx|jsx|js)$/.test(file) ? ['jsx'] : []),
  'decorators-legacy'];

function walk(node, visit, parent) {
  if (!node || typeof node.type !== 'string') return;
  visit(node, parent);
  for (const key of Object.keys(node)) {
    if (/comments|^loc$|^extra$/i.test(key)) continue;
    const v = node[key];
    if (Array.isArray(v)) for (const c of v) walk(c, visit, node);
    else if (v && typeof v === 'object') walk(v, visit, node);
  }
}

const nameOf = (n) => n?.name ?? n?.value;

// the text of a string-like node, `*` for every part made at run time
function patternOf(n) {
  if (!n) return '*';
  if (n.type === 'StringLiteral') return n.value;
  if (n.type === 'TemplateLiteral') {
    return n.quasis.map((q) => q.value.cooked ?? '').join('*');
  }
  if (n.type === 'BinaryExpression' && n.operator === '+') {
    return patternOf(n.left) + patternOf(n.right);
  }
  return '*';
}

// path.join(dir, 'tools', 'lib', `${x}.mjs`) as tools/lib/*.mjs
function joined(node) {
  const callee = node.callee?.property?.name ?? node.callee?.name;
  if (!/^(join|resolve)$/.test(callee ?? '')) return null;
  const parts = node.arguments.map(patternOf);
  while (parts.length && parts[0] === '*') parts.shift();
  return parts.length > 1 ? parts.join('/') : null;
}

// join(dir, 'gallery-page.tsx'): that name, in whichever folder is passed
function inAnyFolder(node) {
  const [first, ...rest] = node.arguments;
  const callee = node.callee?.property?.name ?? node.callee?.name;
  if (callee !== 'join' || !/^(dir|folder)$/.test(first?.name ?? '')) {
    return null;
  }
  const parts = rest.map(patternOf);
  return parts.length && !parts.includes('*') ? `*/${parts.join('/')}` : null;
}

const imports = {
  ImportDeclaration: (n, out) => out.imports.push({ spec: n.source.value,
    names: n.specifiers.map((s) => (s.type === 'ImportNamespaceSpecifier'
      ? '*' : s.type === 'ImportDefaultSpecifier' ? 'default'
        : nameOf(s.imported))) }),
  ExportAllDeclaration: (n, out) => out.reexports.push({
    spec: n.source.value, from: '*', as: n.exported?.name ?? '*' }),
  TSImportType: (n, out) => out.imports.push({
    spec: nameOf(n.argument?.literal ?? n.argument ?? n.source),
    names: [n.qualifier?.name ?? n.qualifier?.left?.name ?? '*'] }),
};

// the names a pattern binds; a default value's own names are not bound
function bound(p) {
  if (!p) return [];
  if (p.type === 'Identifier') return [p.name];
  if (p.type === 'AssignmentPattern') return bound(p.left);
  if (p.type === 'RestElement') return bound(p.argument);
  if (p.type === 'ObjectPattern') {
    // beside a rest, the other names are what is left out of it
    const rest = p.properties.find((x) => x.type === 'RestElement');
    if (rest) return bound(rest.argument);
    return p.properties.flatMap((x) => bound(x.value ?? x.argument));
  }
  return (p.elements ?? []).flatMap(bound);
}

function declared(d) {
  if (!d) return [];
  if (d.type === 'VariableDeclaration') {
    return d.declarations.flatMap((v) => bound(v.id));
  }
  // `declare global` binds no name
  return d.id && d.kind !== 'global' && !d.global ? [nameOf(d.id)] : [];
}

function namedExport(n, out) {
  const line = n.loc.start.line;
  if (n.source) {
    for (const s of n.specifiers) {
      out.reexports.push({ spec: n.source.value,
        from: s.local ? nameOf(s.local) : '*', as: nameOf(s.exported) });
    }
    return;
  }
  for (const name of declared(n.declaration)) {
    out.exports.push({ name, local: name, line });
  }
  for (const s of n.specifiers) {
    out.exports.push({ name: nameOf(s.exported), local: nameOf(s.local),
      line });
  }
}

function collect(n, parent, out) {
  imports[n.type]?.(n, out);
  if (n.type === 'ExportNamedDeclaration') namedExport(n, out);
  if (n.type === 'ExportDefaultDeclaration') {
    out.exports.push({ name: 'default', local: 'default',
      line: n.loc.start.line });
  }
  if (n.type === 'Identifier' || n.type === 'JSXIdentifier') {
    out.ids.set(n.name, (out.ids.get(n.name) ?? 0) + 1);
  }
  if (n.type === 'StringLiteral') out.strings.add(n.value);
  if (n.type === 'JSXText') out.strings.add(n.value);
  if (n.type === 'TemplateLiteral') out.strings.add(patternOf(n));
  if (n.type === 'CallExpression' || n.type === 'ImportExpression') {
    const lazy = n.type === 'ImportExpression'
      || n.callee.type === 'Import' || n.callee.name === 'require';
    const arg = n.source ?? n.arguments?.[0];
    if (lazy && arg?.type === 'StringLiteral') {
      out.lazy.push(arg.value);
    }
    const j = n.arguments && joined(n);
    if (j) out.strings.add(j);
    const any = n.arguments && inAnyFolder(n);
    if (any) out.strings.add(any);
  }
}

function topLevel(body, out) {
  for (const s of body) {
    if (s.type === 'ExpressionStatement') out.sideEffects = true;
    const d = s.type === 'ExportNamedDeclaration' ? null : s;
    if (d && /Declaration$/.test(d.type) && d.type !== 'ImportDeclaration') {
      for (const name of declared(d)) {
        out.locals.push({ name, line: d.loc.start.line });
      }
    }
  }
}

export function parseJs(file, text) {
  const ast = babel(text, { sourceType: 'module', plugins: PLUGINS(file),
    errorRecovery: true, allowReturnOutsideFunction: true,
    createImportExpressions: true });
  const out = { imports: [], reexports: [], exports: [], lazy: [],
    locals: [], strings: new Set(), ids: new Map(), sideEffects: false };
  walk(ast.program, (n, p) => collect(n, p, out));
  topLevel(ast.program.body, out);
  return out;
}
