// A turn filed as a seat (an answer, a ruling, a yes, the reader's words)
// must be that seat's own reply. Here the functions of a talk's settings
// are followed to what they give back, through helpers and variables,
// including settings that are only part of a talk and spread in later.
const worded = (s) => /\p{L}{2,}/u.test(s);
const keyOf = (p) => p.key?.name ?? p.key?.value;
const kids = (n) => Object.values(n).flat()
  .filter((c) => typeof c?.type === 'string');
function each(n, f) {
  f(n);
  for (const c of kids(n)) each(c, f);
}
const isFn = (n) => /FunctionExpression$|FunctionDeclaration$/
  .test(n?.type ?? '') || n?.type === 'ObjectMethod';
const FUNCTIONS = ['again', 'read', 'have', 'rule'];
const CUTS = ['join', 'trim', 'slice', 'replace', 'toString'];
/** The fields of a seat's reply, by their exact names in the code. */
const REPLIES = ['words', 'done', 'reasons', 'text'];

/** The file's own functions and values, by name. */
function locals(tree, names) {
  const out = new Map(names);
  each(tree, (n) => {
    if (n.type === 'FunctionDeclaration' && n.id) out.set(n.id.name, n);
    if (n.type === 'VariableDeclarator' && n.init && n.id?.name) {
      out.set(n.id.name, n.init);
    }
  });
  return out;
}

/** What a function gives back, not looking into functions inside it. */
function gives(fn) {
  if (fn.body?.type !== 'BlockStatement') return [fn.body ?? fn];
  const out = [];
  const walk = (n) => {
    if (n.type === 'ReturnStatement' && n.argument) out.push(n.argument);
    if (!isFn(n)) kids(n).forEach(walk);
  };
  walk(fn.body);
  return out;
}

const stringified = (n) => n.callee.object?.name === 'JSON'
  && n.callee.property?.name === 'stringify'
  && n.arguments[0]?.type === 'ObjectExpression';

/** What reads as a seat's reply: its words, asked for or kept. */
const reply = (n) => n.type === 'AwaitExpression'
  || (/MemberExpression$/.test(n.type)
    && REPLIES.includes(n.property?.name));

/** True where `n` is, as it stands, words or a record the code wrote. */
function code(n, env, seen) {
  if (!n) return false;
  const go = (x, e = env) => code(x, e, seen);
  switch (n.type) {
    case 'StringLiteral': return worded(n.value);
    // a label in front of a seat's own reply leaves the reply the seat's
    case 'TemplateLiteral':
      return n.expressions.some((x) => go(x))
        || (n.quasis.some((q) => worded(q.value.raw))
          && !n.expressions.some(reply));
    case 'ConditionalExpression':
      return go(n.consequent) || go(n.alternate);
    case 'LogicalExpression':
      return go(n.right) || (n.operator !== '&&' && go(n.left));
    case 'BinaryExpression':
      return n.operator === '+' && (go(n.left) || go(n.right));
    case 'AwaitExpression': return go(n.argument);
    case 'TSAsExpression': case 'TSNonNullExpression':
      return go(n.expression);
    case 'Identifier': {
      const to = env.get(n.name);
      if (!to || seen.has(to) || isFn(to)) return false;
      seen.add(to);
      return go(to);
    }
    case 'ObjectExpression': return n.properties.some((p) => p.key
      && keyOf(p) === 'words' && go(p.value));
    case 'CallExpression': return call(n, env, seen);
    default: return false;
  }
}

/** A call: a record turned to text, a cut of text, or a helper whose
 * returns are followed with what it was handed. Any other call is taken
 * for a seat's reply. */
function call(n, env, seen) {
  if (n.callee.type === 'MemberExpression') {
    if (stringified(n)) return true;
    return CUTS.includes(n.callee.property?.name)
      && code(n.callee.object, env, seen);
  }
  const fn = env.get(n.callee.name);
  if (!isFn(fn) || seen.has(fn)) return false;
  const inner = new Map(env);
  (fn.params ?? []).forEach((p, i) => {
    if (p.name && n.arguments[i]) inner.set(p.name, n.arguments[i]);
  });
  const next = new Set(seen).add(fn);
  return gives(fn).some((x) => code(x, inner, next));
}

/** The same of a reader's turn, which is the `words` of what it gives. */
function readWords(n, env, seen) {
  if (!n) return false;
  const go = (x, e = env) => readWords(x, e, seen);
  switch (n.type) {
    case 'ObjectExpression': return n.properties.some((p) => p.key
      && keyOf(p) === 'words' && code(p.value, env, new Set(seen)));
    case 'ConditionalExpression':
      return go(n.consequent) || go(n.alternate);
    case 'LogicalExpression': return go(n.left) || go(n.right);
    case 'AwaitExpression': return go(n.argument);
    case 'Identifier': {
      const to = env.get(n.name);
      if (!to || seen.has(to) || isFn(to)) return false;
      seen.add(to);
      return go(to);
    }
    case 'CallExpression': {
      const fn = env.get(n.callee.name);
      if (!isFn(fn) || seen.has(fn)) return false;
      const next = new Set(seen).add(fn);
      return gives(fn).some((x) => readWords(x, env, next));
    }
    default: return false;
  }
}

/** The functions that run a talk, by their exact names in the code. */
const TALKING = ['settle', 'settleSoFar', 'seatTalk', 'judgeTalk',
  'mendTalk'];
/** True where the file runs talks or takes from a module that does. */
function talking(tree) {
  let yes = false;
  each(tree, (n) => {
    yes ||= (n.type === 'ImportDeclaration' && /talk/.test(n.source.value))
      || (n.type === 'CallExpression' && TALKING.includes(n.callee.name));
  });
  return yes;
}

/** Turns of a talk's functions whose text the code wrote. */
export function turnsByCode(tree, names) {
  if (!talking(tree)) return [];
  const env = locals(tree, names);
  const out = [];
  each(tree, (n) => {
    if (n.type !== 'ObjectExpression') return;
    for (const p of n.properties) {
      const k = p.key && keyOf(p);
      const given = p.value ?? p;
      const fn = given.type === 'Identifier' ? env.get(given.name) : given;
      if (!FUNCTIONS.includes(k) || !isFn(fn)) continue;
      // a reader's turn is an object's words: a bare string is a flag
      const turn = (x) => (k === 'read' ? readWords(x, env, new Set([fn]))
        : code(x, env, new Set([fn])));
      if (gives(fn).some(turn)) {
        out.push([p.loc.start.line, `${k} gives words the code wrote`]);
      }
    }
  });
  return out;
}
