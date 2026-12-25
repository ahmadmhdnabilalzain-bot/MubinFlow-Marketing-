// Three holes a talk was found to fall through, told by the shape of the
// code (tools/talk-guard.test.mjs): an open talk written over by an empty
// list, a ruling nobody reads, and words code wrote under an agent's name.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const { parse } = createRequire(new URL('../../package.json',
  import.meta.url))('@babel/parser');
// the calls that run a talk and give it back, in tools and in packages
const CALLS = ['settle', 'settleSoFar', 'received', 'seatTalk',
  'judgeTalk', 'mendTalk', 'runTalk', 'runTeamTalks', 'talkedAds',
  ...['Up', 'Judged', 'Verdict', 'Turns'].map((x) => `marketingTalk${x}`),
  ...['Floor', 'Build', 'Council'].map((x) => `marketing${x}Talk`),
  'marketingTeamTalkRun', 'marketingPointTalks', 'marketingAnswerTalks'];

// jsx only in a .tsx file: in a .ts file it reads a generic as a tag
export const treeOf = (text, file = '') => parse(text, { sourceType:
  'module', errorRecovery: true, plugins: file.endsWith('x')
    ? ['typescript', 'jsx'] : ['typescript'] }).program;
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
    if (!from.startsWith('.')) continue;
    const at = path.join(path.dirname(file), from);
    const code = /\.\w+$/.test(from) ? at : `${at}.ts`;
    const there = /\.(mjs|tsx?)$/.test(code) ? read(code) : null;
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
    // the type a value is held to is not what it says
    case 'TSAsExpression': case 'TSSatisfiesExpression':
    case 'TSNonNullExpression': return [n.expression];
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
      // a lone small word handed to a call names a field: it is not said
      return [...own(n.callee.name), ...n.arguments.filter((a) =>
        !(a.type === 'StringLiteral' && /^[a-z-]+$/.test(a.value)))];
    case 'ArrowFunctionExpression': case 'FunctionExpression':
      return [n.body];
    case 'BlockStatement': return returns(n);
    // what an event says is code's statement, filed as nobody's speech
    case 'ObjectExpression': return kids(n).filter((p) => !(p.key
      && (p.key.name ?? p.key.value) === 'event'));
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

/** The words a talk's settings put on a turn. A question opened as an
 * event is what code states happened, and nobody's speech. */
function turnKeys(n, m) {
  const opens = m.has('channel') && m.has('opener');
  const event = m.has('event');
  return [...isSpec(n, m) ? ['about', 'answer', 'again'] : [],
    ...opens ? ['question', 'answered'] : [],
    ...m.has('settled') ? ['words'] : []]
    .filter((k) => !event || (k !== 'about' && k !== 'question'));
}

/** Turns whose text is code's: a talk's question, answer or verdict. */
export function saidByCode(tree, names) {
  const out = [];
  each(tree, (n) => {
    if (n.type !== 'ObjectExpression') return;
    const m = propsOf(n);
    for (const k of turnKeys(n, m)) {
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
    // handed to another call, it is read; a thunk handed over is not
    if (up[i].type === 'CallExpression' && up[i + 1]
      && up[i + 1].type !== 'ArrowFunctionExpression') return false;
    if (!WRAPS.includes(up[i].type)) return false;
    // a function with a name hands its value to whoever calls it
    if (up[i].type === 'ArrowFunctionExpression'
      && up[i - 1]?.type !== 'CallExpression') return false;
  }
  return false;
}

/** `settle` is also what pages and sheets call their own waiting: it is
 * a talk's only where the file takes it from a talk's module. */
function othersSettle(tree) {
  let own = false;
  each(tree, (n) => { own ||= (n.type === 'VariableDeclarator'
    || n.type === 'FunctionDeclaration') && n.id?.name === 'settle'; });
  if (own) return !named(tree).has('talkProblems');
  return tree.body.some((n) => n.type === 'ImportDeclaration'
    && !n.source.value.includes('talk')
    && n.specifiers.some((s) => s.local.name === 'settle'));
}

/** Talks that may end in a ruling and whose end nothing reads. A `rule`
 * of the caller's own acts on the ruling itself. */
export function rulingUnread(tree) {
  const out = [];
  const others = othersSettle(tree);
  each(tree, (n, up) => {
    if (n.type !== 'CallExpression' || !CALLS.includes(n.callee.name)) return;
    if (others && n.callee.name === 'settle') return;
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
    return /\.(mjs|tsx?)$/.test(e.name) && !NOT_SHIPPED.test(e.name) ? [p] : [];
  });
}

/** The hits an allowed row speaks for are taken out; a row that speaks
 * for none, or gives no reason, is dead. `hits`: { file, text, why };
 * `rows`: { file, line, reason }, `line` being that line of the code. */
export function allowed(hits, rows) {
  const fits = (r, h) => r.file === h.file && r.line === h.text;
  const good = rows.filter((r) => String(r.reason ?? '').trim());
  return { left: hits.filter((h) => !good.some((r) => fits(r, h))),
    dead: rows.filter((r) => !good.includes(r)
      || !hits.some((h) => fits(r, h))) };
}
