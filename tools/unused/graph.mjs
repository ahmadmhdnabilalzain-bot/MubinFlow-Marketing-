// The walk from the entry points: which files are reached, and which of
// their names anybody asks for.
import { JS, TEST, isCode } from './tree.mjs';
import { parseJs } from './parse.mjs';
import { refsOf, textContext } from './refs.mjs';

export function makeReader(tree) {
  const seen = new Map();
  return (file) => {
    if (!seen.has(file)) {
      const text = tree.read(file);
      let js = null;
      try {
        js = JS.test(file) ? parseJs(file, text) : null;
      } catch {
        // read by its words only, and said so in the counts
        tree.unread.add(file);
      }
      const context = js ? { file, strings: js.strings,
        words: new Set([...js.ids.keys(), ...js.strings]) }
        : textContext(file, text);
      seen.set(file, { js, context });
    }
    return seen.get(file);
  };
}

// `tests: false` walks the program: no program runs a test by its name
export function makeGraph(tree, resolver, read, tests = true) {
  // file -> the names asked of it ('*' is all of them)
  const used = new Map();
  const queue = [];

  const provides = (file, name, path = new Set()) => {
    const js = file && JS.test(file) && read(file).js;
    if (!js || path.has(file)) return false;
    path.add(file);
    return js.exports.some((e) => e.name === name)
      || js.reexports.some((r) => r.as === name || (r.as === '*'
        && provides(resolver.spec(file, r.spec), name, path)));
  };

  const want = (file, names = []) => {
    if (!file || !isCode(file) || (!tests && TEST.test(file))) return;
    const first = !used.has(file);
    if (first) used.set(file, new Set());
    const have = used.get(file);
    const fresh = [...names].filter((n) => !have.has(n));
    for (const n of fresh) have.add(n);
    if (first || fresh.length) queue.push({ file, first, fresh });
  };

  const through = (file, r, name) => {
    const to = resolver.spec(file, r.spec);
    if (name === '*') return want(to, ['*']);
    if (r.as === name) return want(to, [r.from]);
    if (r.as === '*' && provides(to, name)) want(to, [name]);
    return null;
  };

  const open = (file) => {
    const { js, context } = read(file);
    if (js) {
      for (const i of js.imports) want(resolver.spec(file, i.spec), i.names);
      for (const s of js.lazy) want(resolver.spec(file, s), context.words);
      for (const r of js.reexports) {
        const to = resolver.spec(file, r.spec);
        // a file that does something when loaded counts as used
        if (to && read(to).js?.sideEffects) want(to);
      }
    }
    for (const f of refsOf(tree, resolver, context)) want(f, context.words);
    const typed = file.replace(/\.m?js$/, (e) => `.d${e[1] === 'm'
      ? '.mts' : '.ts'}`);
    if (typed !== file && tree.set.has(typed)) want(typed, ['*']);
  };

  const run = () => {
    while (queue.length) {
      const { file, first, fresh } = queue.shift();
      if (first) open(file);
      for (const r of read(file).js?.reexports ?? []) {
        for (const name of fresh) through(file, r, name);
      }
    }
    return used;
  };
  return { want, run, used };
}
