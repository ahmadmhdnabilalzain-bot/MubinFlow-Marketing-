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
// an event that tells what a seat did or holds is that seat's speech
const SEAT = /\bI\b|\b(agreed|confirmed|accepted)\b/iu;
const speaks = (s) => SEAT.test(s);
/** An object that hands over an `event`: that value is a fact of code. */
const hands = (n) => n.type === 'ObjectExpression'
  && n.properties.some((p) => p.key && keyOf(p) === 'event');
const textOf = (n) => (['StringLiteral', 'TemplateElement']
  .includes(n.type) ? n.value.raw ?? n.value : null);
// a call that asks a seat: what it is handed is the task, not the answer
const ASKS = /^(say|word|wordOf|ask|askSeat|askJson|door)$/;
// what hands its argument on as text
const TURNS = ['String', 'JSON.stringify'];
const calleeOf = (n) => (n.object
  ? `${calleeOf(n.object)}.${n.property?.name}` : n.name);
function returns(n) {
  const out = [];
  each(n, (x) => {
    if (x.type === 'ReturnStatement' && x.argument) out.push(x.argument);
  });
  return out;
}
/** What of `n` can end up in the words said. A lone small word after the
 * first names a field: it is not said. */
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
      if (ASKS.test(n.callee.property?.name ?? n.callee.name)) {
        return own(n.callee.name);
      }
      return [...own(n.callee.name), ...n.arguments.filter((a, i) =>
        (i === 0 && TURNS.includes(calleeOf(n.callee)))
        || !(a.type === 'StringLiteral' && /^[a-z-]+$/.test(a.value)))];
    case 'ArrowFunctionExpression': case 'FunctionExpression':
      return [n.body];
    case 'BlockStatement': return returns(n);
    default: return kids(n);
  }
}
/** The names `n` reads anywhere but in an event's own value. */
function spokenNames(n, out = new Set()) {
  if (n.type === 'Identifier') out.add(n.name);
  const fact = (c) => hands(n) && c.key && keyOf(c) === 'event';
  for (const c of kids(n)) if (!fact(c)) spokenNames(c, out);
  return out;
}

/** The arguments of a call that its function puts only into an event. */
function factArgs(n, names) {
  if (n.type !== 'CallExpression') return [];
  const fn = names.get(n.callee.name);
  if (!fn?.params) return [];
  let gives = false;
  each(fn.body, (x) => { gives ||= hands(x); });
  const used = gives ? spokenNames(fn.body) : null;
  return used ? n.arguments.filter((_, i) => fn.params[i]?.name
    && !used.has(fn.params[i].name)) : [];
}

/** True where `test` holds for a text of the code that `n` can say.
 * `strict`: an event counts as words too, as where an answer or a yes
 * is due. */
function found(n, names, test, strict, seen = new Set()) {
  if (!n || seen.has(n)) return false;
  seen.add(n);
  const text = textOf(n);
  if (text !== null) return test(text);
  if (!strict && hands(n)) {
    return n.properties.some((p) => (p.key && keyOf(p) === 'event'
      // a text read as a fact here may still be said elsewhere
      ? found(p.value, names, speaks, true, new Set(seen))
      : found(p.value ?? p.argument ?? p.body, names, test, strict, seen)));
  }
  const facts = strict ? [] : factArgs(n, names);
  return parts(n, names).some((c) => (facts.includes(c)
    ? found(c, names, speaks, true, new Set(seen))
    : found(c, names, test, strict, seen)));
}
/** True where the code itself wrote some of these words. */
export const written = (n, names, strict = false) => found(n, names,
  worded, strict);

/** A question: nothing was handed over, so an event answers nothing. A
 * spread may hand over, and the talk rule refuses the event at the run. */
const onQuestion = (n, m) => m.has('channel') && m.has('opener')
  && !['event', 'answer', 'handed', 'handedOver', 'fact']
    .some((k) => m.has(k))
  && !n.properties.some((p) => p.type === 'SpreadElement');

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

// a seat's reasons, or else the label it picked: code choosing its words
const WORDS = /^(join|words|reasons)$/;
const LABEL = /^(verdict|stance)$/;
const last = (n) => n?.property?.name ?? n?.name
  ?? (n?.callee ? last(n.callee) : '');
const stoodIn = (n) => n.type === 'LogicalExpression'
  && n.operator !== '&&' && LABEL.test(last(n.right))
  && WORDS.test(last(n.left));

// a yes or no made by joining a list is code's, whoever filled the list
function joined(n) {
  let hit = false;
  each(n, (x) => {
    hit ||= /CallExpression$/.test(x.type)
      && x.callee.property?.name === 'join';
  });
  return hit || (/CallExpression$/.test(n.type)
    && n.callee.property?.name === 'join');
}

/** Turns whose text is code's: a talk's question, answer or verdict. */
export function saidByCode(tree, names) {
  const out = [];
  each(tree, (n) => {
    if (stoodIn(n)) {
      out.push([n.loc.start.line, 'a label stands in for words']);
    }
    if (n.type !== 'ObjectExpression') return;
    const m = propsOf(n);
    if (m.has('settled') && m.has('words') && joined(m.get('words'))) {
      out.push([m.get('words').loc.start.line, 'words is a joined list']);
    }
    for (const k of turnKeys(n, m)) {
      // only the maker's move may state a fact, and only of handed work
      const strict = k !== 'again' || onQuestion(n, m);
      if (m.has(k) && written(m.get(k), names, strict)) {
        out.push([m.get(k).loc.start.line, `${k} is code's words`]);
      }
    }
  });
  return out;
}

// printing reads nothing: the talk goes on to what holds the print
const printed = (n) => /^(console\.|process\.std(out|err)\.write$)/
  .test(calleeOf(n.callee) ?? '') || TURNS.includes(calleeOf(n.callee));

const WRAPS = ['AwaitExpression', 'ArrowFunctionExpression',
  'CallExpression', 'ReturnStatement', 'BlockStatement'];
/** True where nothing takes what the call gives back: it stands alone,
 * or goes only through wrappers to a statement that stands alone. */
function dropped(up) {
  for (let i = up.length - 1; i >= 0; i -= 1) {
    if (up[i].type === 'ExpressionStatement') return true;
    // handed to another call, it is read; a thunk handed over is not
    if (up[i].type === 'CallExpression' && up[i + 1]
      && up[i + 1].type !== 'ArrowFunctionExpression'
      && !printed(up[i])) return false;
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
