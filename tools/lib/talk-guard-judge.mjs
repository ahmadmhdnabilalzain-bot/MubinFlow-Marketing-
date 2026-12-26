// A script that seats a judge takes the held road, told by what it calls
// and never by a list of names (tools/talk-guard-judge.test.mjs). A seat
// is taken by `judgeSeats`, or by a package judge given a talk the script
// made itself; the held road is `holdJudged` or `holdRuled`. A judge run
// left without its hold is followed to every script that reaches it.
import path from 'node:path';
import { treeOf } from './talk-guard.mjs';

const HOLDS = /^(holdJudged|holdRuled)$/;
const SEATS = /^judgeSeats$/;
const JUDGE = /^marketing(\w*Judge|FloorTalk)$/;
const TEST_ONLY = /testkit|\.test\./;

const kids = (n) => Object.values(n).flat()
  .filter((c) => typeof c?.type === 'string');
function each(n, f) {
  f(n);
  for (const c of kids(n)) each(c, f);
}
const nameOf = (c) => c.callee.name ?? c.callee.property?.name;
const namesIn = (n) => {
  const out = [];
  each(n, (x) => { if (x.type === 'Identifier') out.push(x.name); });
  return out;
};

/** The names a unit got from whoever called it: its parameters, and what
 * it makes of them. A talk that arrives so was seated by the caller. */
function handed(unit) {
  const got = new Set();
  each(unit, (n) => {
    if (/Function/.test(n.type)) {
      for (const p of n.params) namesIn(p).forEach((x) => got.add(x));
    }
    if (n.type === 'VariableDeclarator' && n.init
      && namesIn(n.init).some((x) => got.has(x))) {
      namesIn(n.id).forEach((x) => got.add(x));
    }
  });
  return got;
}

const seats = (call, from) => SEATS.test(nameOf(call))
  || (JUDGE.test(nameOf(call))
    && !namesIn(call.arguments[0] ?? call).some((x) => from.has(x)));

/** The file a specifier names, or '' for a package or a built one. */
const at = (file, source) => (source?.startsWith('.')
  ? path.join(path.dirname(file), source) : '');

/** The specifier an `import(..)` anywhere under `n` names. */
function loaded(n) {
  let got;
  each(n, (x) => {
    if (x.type === 'ImportExpression') got ??= x.source.value;
    if (x.callee?.type === 'Import') got ??= x.arguments[0]?.value;
  });
  return got;
}

/** Each name of `tree` taken from a neighbour, and each neighbour. */
function imports(tree, file) {
  const names = new Map();
  const files = new Set();
  const take = (source) => {
    const from = at(file, source);
    if (from) files.add(from);
    return from;
  };
  each(tree, (n) => {
    take(n.source?.value ?? loaded(n));
    if (n.type === 'ImportDeclaration') {
      for (const s of n.specifiers) {
        const from = take(n.source.value);
        if (from && s.imported) {
          names.set(s.local.name, [from, s.imported.name]);
        }
      }
    }
    if (n.type === 'VariableDeclarator' && n.id.type === 'ObjectPattern'
      && n.init?.type === 'AwaitExpression') {
      const from = take(loaded(n.init));
      for (const p of from ? n.id.properties : []) {
        if (p.key) names.set(p.value.name, [from, p.key.name]);
      }
    }
  });
  return { names, files };
}

const declared = (s) => {
  const d = s.declaration ?? s;
  if (d.type === 'VariableDeclaration') {
    return d.declarations.filter((v) => v.id.name)
      .map((v) => [v.id.name, v]);
  }
  return d.id?.name ? [[d.id.name, d]] : [];
};

/** The top-level units of one file, each with what it calls; the file's
 * own top-level statements are the unit ''. */
function unitsOf(file, text) {
  const tree = treeOf(text, file);
  const from = imports(tree, file);
  const own = tree.body.flatMap(declared);
  const rest = tree.body.filter((s) => !declared(s).length
    && s.type !== 'ImportDeclaration');
  const names = new Set(own.map(([n]) => n));
  return [...own, ['', { type: 'Program', body: rest }]].map(([name, n]) => {
    const got = handed(n);
    const u = { file, name, seat: null, hold: false, calls: [] };
    each(n, (x) => {
      if (x.type !== 'CallExpression') return;
      const called = nameOf(x) ?? '';
      if (HOLDS.test(called)) u.hold = true;
      if (seats(x, got)) u.seat = x.loc.start.line;
      if (names.has(called) && called !== name) u.calls.push([file, called]);
      if (from.names.has(called)) u.calls.push(from.names.get(called));
      else if (x.callee.property) {
        for (const f of from.files) u.calls.push([f, called]);
      }
    });
    return u;
  });
}

const key = (file, name) => `${file}#${name}`;

/** Marks every unit that reaches a hold, then every unit left open: it
 * reaches a seat and no hold. */
function follow(all) {
  const spread = (mark, from) => {
    let moved = true;
    while (moved) {
      moved = false;
      for (const u of all.values()) {
        if (u[mark] || !from(u)) continue;
        u[mark] = true;
        moved = true;
      }
    }
  };
  const called = (u) => u.calls.map(([f, n]) => all.get(key(f, n)))
    .filter(Boolean);
  spread('holds', (u) => u.hold || called(u).some((c) => c.holds));
  spread('open', (u) => !u.holds
    && (u.seat !== null || called(u).some((c) => c.open)));
  return called;
}

/** `files`: [path, text] pairs. The runs that start with a judge seated and
 * end with no hold, as { file, unit, seatedAt }. The file that defines the
 * held road is the road itself. */
export function unheld(files) {
  const all = new Map();
  for (const [file, text] of files) {
    if (TEST_ONLY.test(file)
      || /function holdRuled\b/.test(text)) continue;
    for (const u of unitsOf(file, text)) all.set(key(file, u.name), u);
  }
  const called = follow(all);
  const reached = new Set([...all.values()].flatMap(called));
  const seatOf = (u, seen = new Set()) => {
    if (u.seat !== null) return `${u.file}:${u.seat}`;
    seen.add(u);
    const next = called(u).find((c) => c.open && !seen.has(c));
    return next ? seatOf(next, seen) : '';
  };
  return [...all.values()].filter((u) => u.open && !reached.has(u))
    .map((u) => ({ file: u.file, unit: u.name, seatedAt: seatOf(u) }));
}
