// The whole deletion worked out in memory: what goes, what is rewritten,
// and every reason to refuse. Nothing is written here.
import { JS, isFinder } from '../unused/tree.mjs';
import { openRefs, testish } from './refs.mjs';
import { recordsLost } from './records.mjs';
import { leavingTests, leavingPackages } from './gone.mjs';
import { editOf } from './edits.mjs';

const HIST = new RegExp('^(lab|jobs|skills|clean-pool|internal|spend)/'
  + '|^docs/(?!standards)');
const OWN = /^tools\/clean-up|^tools\/unused|^LEDGER\.md$/;
const EDITABLE = new RegExp('\\.([mc]?[jt]sx?|json|ya?ml)$|Dockerfile$'
  + '|^docs/standards/.*\\.md$');

// a long text is filed in pieces, so no line passes 80 characters
const joined = (t) => (Array.isArray(t) ? t.join('') : t);

function mend(text, list, problems) {
  let out = text;
  for (const one of list) {
    const m = { ...one, find: joined(one.find), replace: joined(one.replace) };
    if (out.includes(m.find)) out = out.replace(m.find, m.replace);
    else problems.push(`mend not found in ${m.file}: ${m.find.trim()}`);
  }
  return out;
}

function rewrite(refs, ctx, mends, problems) {
  const edits = new Map();
  const names = [];
  const empty = [];
  for (const f of refs.tree.files) {
    if (ctx.gone.has(f) || HIST.test(f) || OWN.test(f) || isFinder(f)
      || !EDITABLE.test(f)) continue;
    const before = refs.tree.read(f);
    const fixed = mend(before, mends.filter((m) => m.file === f), problems);
    const out = editOf(ctx, f, fixed);
    if (out?.empty) empty.push(f);
    for (const n of out?.names ?? []) names.push(`${f}: ${n}`);
    for (const u of out?.unhandled ?? []) problems.push(`${f}: names ${u}`);
    const after = out?.text ?? fixed;
    if (after !== before) edits.set(f, after);
  }
  return { edits, names, empty };
}

// every name a staying module asks of another, as `file name`
function askedOf(refs, f) {
  return (refs.js(f)?.imports ?? []).flatMap((i) => {
    const to = refs.res.spec(f, i.spec);
    return i.names.filter((n) => to && n !== '*' && n !== 'default')
      .map((n) => ({ to, n, had: Boolean(refs.chain(to, n)) }));
  });
}

// no name may be asked for that a rewrite took away
function namesLost(refs, gone, edits, problems) {
  const files = refs.tree.files.filter((f) => !gone.has(f) && !HIST.test(f)
    && JS.test(f) && !OWN.test(f));
  const had = new Set(files.flatMap((f) => askedOf(refs, f))
    .filter((a) => a.had).map((a) => `${a.to} ${a.n}`));
  refs.use(edits);
  for (const f of files) {
    for (const a of askedOf(refs, f)) {
      if (!a.had && !gone.has(a.to) && had.has(`${a.to} ${a.n}`)) {
        problems.push(`${f} asks ${a.n} of ${a.to}, which no longer has it`);
      }
    }
  }
}

// a Python module or test that stays may not import one that goes
function pythonNeeds(refs, gone, problems) {
  for (const f of refs.tree.files) {
    if (gone.has(f) || !f.endsWith('.py') || HIST.test(f)) continue;
    const dir = f.slice(0, f.lastIndexOf('/'));
    const found = refs.tree.read(f)
      .matchAll(/^\s*(?:from|import)\s+\.?(\w+)/gm);
    for (const [, name] of found) {
      const t = [dir, dir.replace(/\/tests$/, '')]
        .map((d) => `${d}/${name}.py`).find((p) => gone.has(p));
      if (t) problems.push(`KEPT ${f} still imports ${t}`);
    }
  }
}

// no staying module may still import what goes
function stillNeeded(refs, gone, edits, problems) {
  for (const f of refs.tree.files) {
    if (gone.has(f) || HIST.test(f) || !JS.test(f) || OWN.test(f)) continue;
    const lost = refs.imports(f, edits.get(f)).filter((t) => gone.has(t));
    if (lost.length) {
      problems.push(`${testish(f) ? 'test' : 'KEPT'} ${f} still imports `
        + lost.slice(0, 2).join(' '));
    }
  }
}

export function plan({ root, go, mends = [], rowFiles = [], stays = [],
  drops = [] }) {
  const refs = openRefs(root);
  const listed = go.filter((f) => refs.tree.set.has(f));
  const missing = go.filter((f) => !refs.tree.set.has(f));
  const gone = new Set(listed);
  leavingTests(refs, gone, new Set(stays));
  const packages = leavingPackages(refs, gone);
  const packageNames = packages.map((d) => refs.res.owner(`${d}/x`))
    .map((p) => p.json.name);
  const ctx = { gone, packages, packageNames, rowFiles: new Set(rowFiles),
    reach: refs.reach, points: (from, s) => refs.points(from, s, gone) };
  let problems;
  let out;
  // a test with no case left goes too, then everything is worked again
  do {
    problems = [];
    out = rewrite(refs, ctx, mends, problems);
    for (const f of out.empty) gone.add(f);
  } while (out.empty.length);
  stillNeeded(refs, gone, out.edits, problems);
  pythonNeeds(refs, gone, problems);
  namesLost(refs, gone, out.edits, problems);
  recordsLost(refs.tree, out.edits, problems, drops);
  return { gone: [...gone].sort(), listed, missing, packages,
    edits: out.edits, cases: out.names, problems };
}
