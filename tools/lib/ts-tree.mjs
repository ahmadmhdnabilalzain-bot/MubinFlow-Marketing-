// A small view of the TypeScript parser already in the repository: parse
// one file, walk it, resolve a name by lexical scope and tell whether a
// node sits in code the file itself can reach.
import { createRequire } from 'node:module';

// Loaded with require, so no importer ends up waiting at its top level.
const load = createRequire(import.meta.url);
let api = null;
try {
  const [sync, fs, ast, is] = ['sync', 'fs', 'ast', 'ast/is']
    .map((m) => load(`typescript/unstable/${m}`));
  api = { ...sync, ...fs, K: ast.SyntaxKind, F: ast.NodeFlags, is };
} catch { api = null; }

export const K = api?.K ?? {};
export const isConst = (decl) => (decl.parent.flags & api.F.Const) !== 0;
export const isFn = (n) => !!n && api.is.isFunctionLikeDeclaration(n);
export const is = (n, kind) => n?.kind === K[kind];

/** `use(sourceFile)`, or null when there is no parser or no clean parse. */
export function withTree(text, ext, use) {
  if (!api) return null;
  const file = `/v/a${ext}`;
  const config = JSON.stringify({ files: [`a${ext}`],
    compilerOptions: { noLib: true, allowJs: true, noResolve: true } });
  let server = null;
  try {
    server = new api.API({ cwd: '/v', fs: api.createVirtualFileSystem(
      { '/v/tsconfig.json': config, [file]: text }) });
    const program = server.updateSnapshot(
      { openProjects: ['/v/tsconfig.json'] })
      .getProject('/v/tsconfig.json').program;
    const sf = program.getSourceFile(file);
    const bad = program.getSyntacticDiagnostics(file).length > 0;
    return sf && !bad ? use(sf) : null;
  } catch { return null; } finally { server?.close(); }
}

export function all(node, keep = () => true, out = []) {
  if (keep(node)) out.push(node);
  node.forEachChild((c) => { all(c, keep, out); });
  return out;
}

export function inside(node, outer) {
  for (let n = node; n; n = n.parent) if (n === outer) return true;
  return false;
}

export function bare(e) {
  const wraps = [K.ParenthesizedExpression, K.NonNullExpression,
    K.AsExpression, K.SatisfiesExpression];
  let n = e;
  while (n && wraps.includes(n.kind)) n = n.expression;
  return n;
}

const names = (name) => all(name, (n) => is(n, 'Identifier')
  && (n === name || (is(n.parent, 'BindingElement') && n.parent.name === n)));

function declared(scope, text) {
  const hit = (d) => d.name && names(d.name).some((n) => n.text === text);
  if (isFn(scope)) {
    const own = is(scope, 'FunctionExpression') && hit(scope);
    return own ? scope : [...scope.parameters].find(hit);
  }
  if (is(scope, 'CatchClause')) {
    const v = scope.variableDeclaration;
    return v && hit(v) ? v : undefined;
  }
  const loop = scope.initializer?.declarations;
  if (loop) return [...loop].find(hit);
  for (const s of scope.statements ?? []) {
    if (s.declarationList) {
      const d = [...s.declarationList.declarations].find(hit);
      if (d) return d;
    } else if (is(s, 'ImportDeclaration')) {
      const list = s.importClause?.namedBindings?.elements ?? [];
      const d = [...list].find(hit);
      if (d) return d;
    } else if (hit(s)) return s;
  }
  return undefined;
}

/** The declaration an identifier refers to; null for a global. */
export function resolve(id) {
  for (let n = id.parent; n; n = n.parent) {
    const d = declared(n, id.text);
    if (d) return d;
  }
  return null;
}

const exported = (decl) => {
  const holder = is(decl, 'VariableDeclaration') ? decl.parent.parent : decl;
  return [...(holder.modifiers ?? [])]
    .some((m) => is(m, 'ExportKeyword'));
};

const bound = (fn) => {
  if (is(fn, 'FunctionDeclaration')) return fn;
  const p = fn.parent;
  return is(p, 'VariableDeclaration') && p.initializer === fn ? p : null;
};

/** True when no enclosing named function is left unused by the file. */
export function reachability(sf) {
  const ids = all(sf, (n) => is(n, 'Identifier'));
  const memo = new Map();
  const used = (fn) => {
    const decl = bound(fn);
    if (!decl?.name || exported(decl)) return true;
    if (memo.has(fn)) return memo.get(fn);
    memo.set(fn, false);
    const yes = ids.some((i) => i !== decl.name
      && i.text === decl.name.text && !inside(i, fn)
      && resolve(i) === decl && live(i));
    memo.set(fn, yes);
    return yes;
  };
  const live = (node) => {
    for (let n = node; n; n = n.parent) {
      if (isFn(n) && !used(n)) return false;
    }
    return true;
  };
  return live;
}
