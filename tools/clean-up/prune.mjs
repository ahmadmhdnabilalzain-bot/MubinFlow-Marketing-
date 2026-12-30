// Takes out of a test the cases that exercise a removed file, and out of
// an index the lines that pass it on. Every case removed is named.
import { astOf, walk, cut } from './cut.mjs';

const CASE = /^(test|it|describe|beforeAll|beforeEach|afterAll|afterEach)$/;
const calleeName = (c) => c?.callee?.name ?? c?.callee?.object?.name
  ?? c?.callee?.callee?.object?.name;
const titleOf = (c) => c.arguments[0]?.value
  ?? c.arguments[0]?.quasis?.map((q) => q.value.cooked).join('*') ?? '?';

// names a statement reads, not the property names after a dot
function uses(node) {
  const out = new Set();
  walk(node, (n, path) => {
    const up = path.at(-1);
    if (n.type !== 'Identifier' && n.type !== 'JSXIdentifier') return;
    if (/MemberExpression$/.test(up?.type) && up.property === n
      && !up.computed) return;
    if (up?.type === 'ObjectProperty' && up.key === n && !up.shorthand) return;
    out.add(n.name);
  });
  return out;
}

const assigned = (node) => {
  const out = [];
  walk(node, (n) => {
    if (n.type === 'AssignmentExpression') out.push(...uses(n.left));
  });
  return out;
};

const declared = (s) => {
  const d = s.type === 'ExportNamedDeclaration' ? s.declaration : s;
  if (!d) return [];
  if (d.id) return [d.id.name];
  return (d.declarations ?? []).flatMap((v) => [...uses(v.id)]);
};

const loads = (node, gone) => {
  let hit = false;
  walk(node, (n) => {
    const s = n.type === 'StringLiteral' ? n.value
      : n.type === 'TemplateElement' ? n.value.cooked : null;
    if (s && gone(s)) hit = true;
  });
  return hit;
};

// imports from a removed file: their local names are dead
function deadImports(program, gone, dead, drop) {
  for (const s of program.body) {
    if (s.type !== 'ImportDeclaration') continue;
    const lost = s.specifiers.filter((p) => gone(s.source.value,
      p.imported?.name ?? p.imported?.value));
    if (!lost.length && !(!s.specifiers.length && gone(s.source.value))) {
      continue;
    }
    for (const p of lost) dead.add(p.local.name);
    if (lost.length === s.specifiers.length) drop.add(s);
    else for (const p of lost) drop.add(p);
  }
}

const hasCase = (node) => {
  let hit = false;
  walk(node, (n) => {
    if (n.type === 'CallExpression'
      && /^(test|it)$/.test(calleeName(n))) hit = true;
  });
  return hit;
};

// one block of statements; returns true when it took something out
function sweep(body, gone, dead, drop, names) {
  let changed = false;
  for (const s of body) {
    if (drop.has(s) || s.type === 'ImportDeclaration') continue;
    const call = s.type === 'ExpressionStatement'
      ? s.expression.argument ?? s.expression : null;
    const inner = calleeName(call) === 'describe'
      && call.arguments.at(-1)?.body?.body;
    if (inner) {
      if (sweep(inner, gone, dead, drop, names)) changed = true;
      // a group with no case left is an error to the test runner
      if (!changed || inner.some((x) => !drop.has(x) && hasCase(x))) continue;
    } else if (![...uses(s)].some((n) => dead.has(n)) && !loads(s, gone)) {
      continue;
    }
    drop.add(s);
    changed = true;
    // cases that relied on a setup that went cannot run without it
    if (/^(before|after)/.test(calleeName(call))) {
      for (const n of assigned(s)) dead.add(n);
    }
    if (CASE.test(calleeName(call))) {
      if (/^(test|it|describe)$/.test(calleeName(call))) {
        names.push(titleOf(call));
      }
    } else for (const n of declared(s)) dead.add(n);
  }
  return changed;
}

export function pruneTest(file, text, gone) {
  const program = astOf(file, text);
  const dead = new Set();
  const drop = new Set();
  const names = [];
  deadImports(program, gone, dead, drop);
  while (sweep(program.body, gone, dead, drop, names));
  let out = cut(text, [...drop]);
  let left = 0;
  walk(astOf(file, out), (n) => {
    if (n.type === 'CallExpression' && /^(test|it)$/.test(calleeName(n))) {
      left += 1;
    }
  });
  return { text: out, names, cases: left, changed: drop.size > 0 };
}

export function pruneExports(file, text, gone) {
  const drop = astOf(file, text).body.filter((s) => s.source
    && /^Export(All|Named)Declaration$/.test(s.type)
    && gone(s.source.value));
  return { text: cut(text, drop), lines: drop.length };
}
