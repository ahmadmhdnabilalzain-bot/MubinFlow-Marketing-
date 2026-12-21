// The off-screen pause the helper path asks for: an IntersectionObserver
// that observes, whose callback sets a flag from isIntersecting, and a
// frame loop that cannot run on without that flag.
import path from 'node:path';
import { K, all, bare, inside, is, isFn, resolve } from './ts-tree.mjs';

export const LOOP = 'packages/site-runtime/src/interact/budget';

function conjuncts(e) {
  const n = bare(e);
  if (is(n, 'BinaryExpression')
    && n.operatorToken.kind === K.AmpersandAmpersandToken) {
    return [...conjuncts(n.left), ...conjuncts(n.right)];
  }
  return [n];
}

const holds = (cond, flags) => conjuncts(cond)
  .some((c) => is(c, 'Identifier') && flags.has(resolve(c)));

function guarded(node, flags) {
  for (let n = node; n.parent; n = n.parent) {
    const p = n.parent;
    if (is(p, 'IfStatement') && p.thenStatement === n
      && holds(p.expression, flags)) return true;
    if (is(p, 'ConditionalExpression') && p.whenTrue === n
      && holds(p.condition, flags)) return true;
    if (is(p, 'BinaryExpression') && p.right === n
      && p.operatorToken.kind === K.AmpersandAmpersandToken
      && holds(p.left, flags)) return true;
  }
  return false;
}

const callsOf = (sf, name) => all(sf, (n) => is(n, 'CallExpression')
  && is(n.expression, 'Identifier') && n.expression.text === name);

function callbackOf(arg) {
  const n = bare(arg);
  if (isFn(n)) return n;
  const d = is(n, 'Identifier') ? resolve(n) : null;
  if (isFn(d)) return d;
  return isFn(d?.initializer) ? d.initializer : null;
}

function observed(made, sf, live) {
  const p = made.parent;
  const isObserve = (a) => is(a, 'PropertyAccessExpression')
    && a.name.text === 'observe' && is(a.parent, 'CallExpression')
    && a.parent.expression === a && live(a);
  if (p && isObserve(p)) return true;
  if (!is(p, 'VariableDeclaration')) return false;
  return all(sf, isObserve).some((a) => is(a.expression, 'Identifier')
    && resolve(a.expression) === p);
}

// Is this value false whenever nothing is intersecting?
function intersecting(expr) {
  const e = bare(expr);
  if (is(e, 'PropertyAccessExpression')) {
    return e.name.text === 'isIntersecting';
  }
  if (is(e, 'CallExpression') && e.expression.name?.text === 'some') {
    const test = bare(e.arguments[0]);
    return isFn(test) && intersecting(test.body);
  }
  if (!is(e, 'BinaryExpression')) return false;
  const op = e.operatorToken.kind;
  if (op === K.QuestionQuestionToken) return intersecting(e.left);
  return op === K.AmpersandAmpersandToken
    && (intersecting(e.left) || intersecting(e.right));
}

// The variables the callback sets from isIntersecting.
function flagsOf(sf, live) {
  const flags = new Set();
  const made = all(sf, (n) => is(n, 'NewExpression')
    && n.expression.text === 'IntersectionObserver'
    && resolve(n.expression) === null);
  for (const m of made) {
    const cb = m.arguments?.[0] && callbackOf(m.arguments[0]);
    if (!cb || !live(m) || !observed(m, sf, live)) continue;
    for (const a of all(cb, (n) => is(n, 'BinaryExpression')
      && n.operatorToken.kind === K.EqualsToken)) {
      const d = intersecting(a.right) && is(a.left, 'Identifier')
        && resolve(a.left);
      if (d && !inside(d, cb)) flags.add(d);
    }
  }
  return flags;
}

function loopStops(call, flags, rel) {
  const d = resolve(call.expression);
  const from = d && is(d, 'ImportSpecifier')
    && d.parent.parent.parent.moduleSpecifier.text;
  const work = call.arguments[0] && callbackOf(call.arguments[0]);
  if (!from || !work) return false;
  if (path.posix.join(path.posix.dirname(rel), from) !== LOOP) return false;
  const returns = all(work, (n) => is(n, 'ReturnStatement') && n.expression);
  return returns.length > 0 && returns.every((r) => holds(r.expression, flags)
    || r.expression.kind === K.FalseKeyword);
}

export function pauses(sf, rel, live) {
  const flags = flagsOf(sf, live);
  if (!flags.size) return false;
  const frames = callsOf(sf, 'requestAnimationFrame');
  const loops = callsOf(sf, 'frameLoop');
  const running = [...frames, ...loops].filter(live);
  return running.length > 0
    && frames.every((c) => guarded(c, flags))
    && loops.every((c) => loopStops(c, flags, rel));
}
