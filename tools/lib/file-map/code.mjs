// What a TypeScript or JavaScript file asks for, read from its syntax
// tree, so that a path in a comment is no use of a file.
import { parse } from '@babel/parser';

const READS = new Set(['readFileSync', 'readFile', 'readdirSync',
  'readdir', 'createReadStream', 'spawn', 'spawnSync', 'execFile',
  'execFileSync', 'execSync', 'import']);
const JOINS = new Set(['join', 'resolve']);

export function syntaxOf(file, text) {
  return parse(text, { sourceType: 'unambiguous', errorRecovery: true,
    plugins: [['typescript', { dts: file.endsWith('.d.ts') }],
      ...(/\.(tsx|jsx)$/.test(file) ? ['jsx'] : [])] }).program;
}

function visit(node, fn) {
  if (Array.isArray(node)) return node.forEach((n) => visit(n, fn));
  if (!node || typeof node.type !== 'string') return undefined;
  if (fn(node) === false) return undefined;
  for (const key of Object.keys(node)) {
    if (key !== 'leadingComments' && key !== 'trailingComments'
      && typeof node[key] === 'object') visit(node[key], fn);
  }
  return undefined;
}

const literal = (n) => (n?.type === 'StringLiteral' ? n.value
  : n?.type === 'TemplateLiteral'
    ? n.quasis.map((q) => q.value.cooked ?? '').join('*') : null);

const nameOf = (n) => n?.name ?? n?.value ?? n?.property?.name;

/** join(ROOT, "a", id, "b") is "a/*\/b": leading unknowns are the base. */
function joined(args) {
  const parts = args.map(literal);
  const first = parts.findIndex((p) => p !== null);
  return first < 0 ? null
    : parts.slice(first).map((p) => p ?? '*').join('/');
}

const namesOf = (specifiers) => {
  if (!specifiers.length) return '*';
  if (specifiers.some((s) => s.type === 'ImportNamespaceSpecifier')) {
    return '*';
  }
  return specifiers.map((s) => (s.type === 'ImportDefaultSpecifier'
    ? 'default' : nameOf(s.imported)));
};

function declared(d) {
  if (!d) return [];
  if (d.declarations) {
    return d.declarations.flatMap((v) => (v.id.name ? [v.id.name]
      : (v.id.properties ?? []).map((p) => nameOf(p.value))));
  }
  return d.id ? [nameOf(d.id)] : [];
}

function moduleLine(n, out) {
  const source = n.source?.value;
  if (n.type === 'ImportDeclaration') {
    out.imports.push({ spec: source, names: namesOf(n.specifiers) });
  } else if (n.type === 'ExportAllDeclaration') {
    out.passes.push({ spec: source });
  } else if (n.type === 'ExportDefaultDeclaration') {
    out.own.add('default');
  } else if (n.type === 'ExportNamedDeclaration') {
    declared(n.declaration).forEach((x) => out.own.add(x));
    for (const s of n.specifiers) {
      if (!source) out.own.add(nameOf(s.exported));
      else {
        out.passes.push({ spec: source, as: nameOf(s.exported),
          from: s.local ? nameOf(s.local) : '*' });
      }
    }
  }
}

function call(n, out) {
  const name = n.callee.type === 'Import' ? 'import' : nameOf(n.callee);
  const [first] = n.arguments;
  if (name === 'import' || name === 'require') {
    const spec = literal(first);
    if (spec !== null) out.imports.push({ spec, names: '*' });
  }
  if (JOINS.has(name)) {
    const value = joined(n.arguments);
    if (value !== null) {
      out.strings.push(value);
      out.built.push(value);
    }
  }
  if (READS.has(name) && first) {
    let said = false;
    visit(first, (x) => { said ||= literal(x) !== null; });
    if (!said) out.unfollowed.push(n.loc.start.line);
  }
}

export function readCode(file, text) {
  const out = { imports: [], passes: [], own: new Set(), strings: [],
    built: [], unfollowed: [] };
  visit(syntaxOf(file, text), (n) => {
    moduleLine(n, out);
    if (n.type === 'ImportExpression') {
      call({ ...n, callee: { type: 'Import' }, arguments: [n.source] },
        out);
    }
    if (n.type === 'CallExpression' || n.type === 'NewExpression') {
      call(n, out);
    }
    if (n.type === 'ImportDeclaration'
      || n.type.startsWith('TSImportType')) return false;
    const said = literal(n);
    if (said !== null) out.strings.push(said);
    return true;
  });
  return out;
}
