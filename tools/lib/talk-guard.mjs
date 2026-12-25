// Three holes a talk was found to fall through, told by the shape of the
// code (tools/talk-guard.test.mjs): an open talk written over by an empty
// list, a ruling nobody reads, and words code wrote under an agent's name.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const { parse } = createRequire(new URL('../../package.json',
  import.meta.url))('@babel/parser');
const CALLS = ['settle', 'settleSoFar', 'received', 'seatTalk',
  'judgeTalk', 'mendTalk'];

export const treeOf = (text) => parse(text, { sourceType: 'module',
  errorRecovery: true, plugins: ['typescript'] }).program;
const kids = (n) => Object.values(n).flat()
  .filter((c) => typeof c?.type === 'string');
function each(n, f, up = []) {
  f(n, up);
  for (const c of kids(n)) each(c, f, [...up, n]);
}
const keyOf = (p) => p.key?.name ?? p.key?.value;
const propsOf = (n) => new Map(n.properties.filter((p) => p.key)
  .map((p) => [keyOf(p), p.value ?? p.body]));

/** Each name a tree gives to a value or a function. */
export function named(tree) {
  const out = new Map();
  each(tree, (n) => {
    const body = n.type === 'VariableDeclarator' ? n.init
      : n.type === 'FunctionDeclaration' ? n.body : null;
    if (body && n.id?.name) out.set(n.id.name, body);
  });
  return out;
}

/** The same, with what the file takes from its neighbours. */
export function namesOf(tree, file, read) {
  const out = named(tree);
  for (const n of tree.body) {
    if (n.type !== 'ImportDeclaration') continue;
    const from = n.source.value;
    if (!from.startsWith('.') || !from.endsWith('.mjs')) continue;
    const there = read(path.join(path.dirname(file), from));
    for (const s of there ? n.specifiers : []) {
      const got = there.get(s.imported?.name);
      if (got) out.set(s.local.name, got);
    }
  }
  return out;
}

const worded = (s) => /\p{L}{2,}/u.test(s);
function returns(n) {
  const out = [];
  each(n, (x) => {
    if (x.type === 'ReturnStatement' && x.argument) out.push(x.argument);
  });
  return out;
}
/** What of `n` can end up in the words said. */
function parts(n, names) {
  const own = (x) => (names.has(x) ? [names.get(x)] : []);
  switch (n.type) {
    case 'Identifier': return own(n.name);
    case 'MemberExpression': case 'OptionalMemberExpression': return [];
    case 'BinaryExpression':
      return /[=!<>]=|^[<>]$/.test(n.operator) ? [] : [n.left, n.right];
    case 'ConditionalExpression': return [n.consequent, n.alternate];
    case 'CallExpression': case 'OptionalCallExpression':
      // what a joiner is given between the words is not words
      if (['join', 'split', 'replace'].includes(n.callee.property?.name)) {
        return [n.callee.object];
      }
      return [...own(n.callee.name), ...n.arguments];
    case 'ArrowFunctionExpression': case 'FunctionExpression':
      return [n.body];
    case 'BlockStatement': return returns(n);
    default: return kids(n);
  }
}
/** True where the code itself wrote some of these words. */
export function written(n, names, seen = new Set()) {
  if (!n || seen.has(n)) return false;
  seen.add(n);
  if (n.type === 'StringLiteral') return worded(n.value);
  if (n.type === 'TemplateElement') return worded(n.value.raw);
  return parts(n, names).some((c) => written(c, names, seen));
}

/** A talk's settings, whole or partly spread in from elsewhere. */
const isSpec = (n, m) => (m.has('channel') && (m.has('opener')
  || m.has('maker') || m.has('again') || m.has('read')))
  || (m.has('again') && (m.has('read')
    || n.properties.some((p) => p.type === 'SpreadElement')));

/** Turns whose text is code's: a talk's question, answer or verdict. */
export function saidByCode(tree, names) {
  const out = [];
  each(tree, (n) => {
    if (n.type !== 'ObjectExpression') return;
    const m = propsOf(n);
    const spec = isSpec(n, m);
    const keys = [...spec ? ['about', 'answer', 'again'] : [],
      ...m.has('settled') ? ['words'] : []];
    for (const k of keys) {
      if (m.has(k) && written(m.get(k), names)) {
        out.push([m.get(k).loc.start.line, `${k} is code's words`]);
      }
    }
  });
  return out;
}

const WRAPS = ['AwaitExpression', 'ArrowFunctionExpression',
  'CallExpression', 'ReturnStatement', 'BlockStatement'];
/** True where nothing takes what the call gives back: it stands alone,
 * or goes only through wrappers to a statement that stands alone. */
function dropped(up) {
  for (let i = up.length - 1; i >= 0; i -= 1) {
    if (up[i].type === 'ExpressionStatement') return true;
    if (!WRAPS.includes(up[i].type)) return false;
    // a function with a name hands its value to whoever calls it
    if (up[i].type === 'ArrowFunctionExpression'
      && up[i - 1]?.type !== 'CallExpression') return false;
  }
  return false;
}

/** Talks that may end in a ruling and whose end nothing reads. A `rule`
 * of the caller's own acts on the ruling itself. */
export function rulingUnread(tree) {
  const out = [];
  each(tree, (n, up) => {
    if (n.type !== 'CallExpression' || !CALLS.includes(n.callee.name)) return;
    const acts = n.arguments.some((a) => a.type === 'ObjectExpression'
      && propsOf(a).has('rule'));
    if (!acts && dropped(up)) {
      out.push([n.loc.start.line, `${n.callee.name}: ruling not read`]);
    }
  });
  return out;
}

const emptyList = (n) => n?.type === 'ArrayExpression' && !n.elements.length;
const emptyObject = (n) => n?.type === 'ObjectExpression'
  && !n.properties.length;
const rootOf = (n) => (n?.object ? rootOf(n.object) : n?.name);
/** `talks: []`, or a fallback to [] from a value that may be `{}`. */
function writtenOver(v, names) {
  if (emptyList(v)) return true;
  if (v?.type !== 'LogicalExpression' || !emptyList(v.right)) return false;
  const from = names.get(rootOf(v.left));
  return from?.type === 'ConditionalExpression'
    && [from.consequent, from.alternate].some(emptyObject);
}

/** Records written with an empty talks list over what was kept. */
export function talksEmptied(tree, names) {
  const out = [];
  each(tree, (n) => {
    if (n.type === 'ObjectProperty' && keyOf(n) === 'talks'
      && writtenOver(n.value, names)) {
      out.push([n.loc.start.line, 'talks written empty']);
    }
  });
  return out;
}

const NOT_SHIPPED = new RegExp('\\.test\\.|testkit|fixture|standin|-fake|'
  + 'scenario|-cases\\.|-kit\\.');

/** Every tool that ships: no test, stand-in or probe. */
export function sources(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (/node_modules|talk-probes|^fixtures$|^tests$/.test(e.name)) return [];
    if (e.isDirectory()) return sources(p);
    return /\.mjs$/.test(e.name) && !NOT_SHIPPED.test(e.name) ? [p] : [];
  });
}
