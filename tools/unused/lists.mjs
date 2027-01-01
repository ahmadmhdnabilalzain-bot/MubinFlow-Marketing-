// All the lists of one tree.
import { IN_TESTS, TEST, isCode, isSupport, openTree } from './tree.mjs';
import { makeResolver, packagesOf } from './resolve.mjs';
import { makeGraph, makeReader } from './graph.mjs';
import { programRoots, testRoots } from './roots.mjs';
import { scriptsOf, unusedDeps } from './deps.mjs';
import { unusedNames } from './names.mjs';
import { loadedByName } from './by-name.mjs';
import { webLists } from './web.mjs';
import { chartRows, ledgerRows, listedSettings, staleRows, unreadSettings }
  from './maps.mjs';
import { mentionsOf } from './mentions.mjs';

const SEARCHED = 'imports, paths written as text, package scripts, CI, '
  + 'Docker, CLAUDE.md, agents, app routes';

function walk(tree, resolver, read, roots, tests) {
  const graph = makeGraph(tree, resolver, read, tests);
  // a root is run, not imported: its own exports are not asked for
  for (const r of roots) graph.want(r);
  return graph.run();
}

// a test file is about unused things when all it loads of ours is unused
function testsOfUnused(tree, resolver, read, dead) {
  return tree.files.filter((f) => isCode(f) && TEST.test(f)).filter((f) => {
    const { js } = read(f);
    if (!js) return false;
    const ours = [...js.imports.map((i) => i.spec), ...js.lazy]
      .map((s) => resolver.spec(f, s)).filter((x) => x && isCode(x)
        && !IN_TESTS.test(x));
    return ours.length > 0 && ours.every((x) => dead.has(x));
  });
}

// a file with a command line of its own may be typed by a person
const OWN_COMMAND = /process\.argv|__name__ == .__main__./;

function fileRows(tree, files, why, held, named) {
  return files.map((f) => ({ path: f, size: `${tree.size(f)} B`,
    bytes: tree.size(f),
    why: OWN_COMMAND.test(tree.read(f)) ? `${why}; has a command line, so `
      + 'a person may start it by hand (no script or CI does)' : why,
    lines: tree.read(f).split('\n').length - 1,
    searched: [SEARCHED, held.get(f) && `KEPT? ledger rows ${held.get(f)}`,
      named.get(f) && `also named in ${named.get(f)}`]
      .filter(Boolean).join('; ') }));
}

// no program file but its own and the package's index names the function
function callerless(read, program) {
  const calls = new Map();
  for (const f of program.keys()) {
    if (/(^|\/)index\.ts$/.test(f)) continue;
    for (const name of read(f).js?.ids.keys() ?? []) {
      if (!calls.has(name)) calls.set(name, new Set());
      calls.get(name).add(f);
    }
  }
  return (file, name) => ![...(calls.get(name) ?? [])]
    .some((f) => f !== file);
}

export function listUnused(root) {
  const tree = openTree(root);
  const packages = packagesOf(tree);
  const resolver = makeResolver(tree, packages);
  const read = makeReader(tree);
  const scripts = scriptsOf(tree, packages);
  const starts = programRoots(tree, resolver, packages, scripts);
  const program = walk(tree, resolver, read, starts, false);
  const all = walk(tree, resolver, read, [...starts, ...testRoots(tree)],
    true);
  const code = tree.files.filter(isCode);
  const helper = (f) => TEST.test(f) || IN_TESTS.test(f)
    || /vitest/.test(f);
  const ambient = (f) => /\.d\.ts$/.test(f)
    && !tree.set.has(f.replace(/\.d\.ts$/, '.js'));
  const nothing = code.filter((f) => !all.has(f) && !ambient(f));
  const testOnly = code.filter((f) => all.has(f) && !program.has(f)
    && !helper(f) && !ambient(f));
  const dead = new Set([...nothing,
    ...testOnly.filter((f) => !isSupport(f))]);
  const theirs = testsOfUnused(tree, resolver, read, dead);
  const rows = ledgerRows(tree);
  const held = new Map();
  for (const r of rows) {
    held.set(r.evidence, [...new Set([...(held.get(r.evidence) ?? '')
      .split(',').filter(Boolean), r.id])].join(','));
  }
  const named = mentionsOf(tree, [...dead, ...theirs]);
  const rowsOf = (files, why) => fileRows(tree, files, why, held, named);
  const web = webLists(tree, read);
  const gone = (x) => !dead.has(x.path.split('#')[0]);
  return { total: { files: tree.files.length, code: code.length,
    clashed: [...tree.clashed], unread: [...tree.unread] },
    lists: {
      'files-nothing-reaches': rowsOf(nothing,
        'no program, test or command reaches it'),
      'files-only-tests-reach': rowsOf(testOnly.filter((f) => !isSupport(f)),
        'only tests reach it, no program or command'),
      'test-support': rowsOf(testOnly.filter(isSupport),
        'written for tests: goes only when its tests go'),
      'tests-of-those-files': rowsOf(theirs,
        'every file it tests is on one of the two lists'),
      'names': unusedNames(read, program, all, loadedByName(tree))
        .filter(gone),
      'dependencies': unusedDeps(tree, read, resolver, packages),
      'package-scripts': scripts.filter((s) => !s.used).map((s) => ({
        path: `${s.file}#${s.name}`, size: '1 line',
        why: 'script that no script, workflow, guide or code calls',
        searched: 'npm run and pnpm calls in scripts, CI, guides, code' })),
      'styles': web.styles, 'messages': web.messages, 'routes': web.routes,
      'settings': [...unreadSettings(tree, web.words),
        ...listedSettings(tree)],
      'chart-rows': chartRows(tree, callerless(read, program)),
      'ledger-map': [...staleRows(tree, rows),
        ...rows.filter((r) => dead.has(r.evidence)).map((r) => ({
          path: `${r.file}#${r.id}`, size: '1 line',
          why: `ledger-map row proved by a listed file: ${r.evidence}`,
          searched: 'evidence of every row against the file lists' }))],
    } };
}
