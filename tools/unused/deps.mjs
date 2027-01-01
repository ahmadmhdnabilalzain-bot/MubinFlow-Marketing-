// package.json: scripts nobody runs, and dependencies nobody imports.
import path from 'node:path';
import { commandFiles } from './roots.mjs';
import { CODE } from './tree.mjs';

const STANDARD = /^(test|typecheck|check|build|dev|start)$/;
// a script that runs tests; a check is a command like any other
const TESTING = /vitest|--test\b|test-(ts|core|leg)\.mjs/;

// a package's own command line, and a program that makes tracked files or
// checks them: a person types these
const OWN_DOOR = new RegExp('^tsx src/(cli|bin|http-bin)\\.ts\\b|'
  + '(scripts|live)/(gen|fetch)-|--check$');
// npm runs these itself, and `preview` is the builder's own command
function standard(s, all) {
  const hooked = s.name.replace(/^(pre|post)/, '');
  return s.name === 'preview' || (hooked !== s.name
    && all.some((o) => o.file === s.file && o.name === hooked));
}

const calls = (name) => new RegExp('(npm run|pnpm( run)?|yarn|'
  + `--filter[= ]\\S+) +(-s +)?${name.replace(/[.:]/g, '\\$&')}(?![\\w:-])`);

export function scriptsOf(tree, packages) {
  const all = packages.flatMap((p) => Object.entries(p.json.scripts ?? {})
    .map(([name, command]) => ({ name, command, file: p.file,
      used: STANDARD.test(name) || name === 'check:a',
      test: TESTING.test(command) })));
  const papers = [...commandFiles(tree), ...tree.files.filter((f) =>
    CODE.test(f) && !/^(lab|jobs|docs|skills)\//.test(f))];
  const text = papers.map((f) => tree.read(f)).join('\n');
  const quoted = (n) => n.includes(':') && text.includes(`'${n}'`);
  for (const s of all) {
    s.used ||= calls(s.name).test(text) || quoted(s.name)
      || standard(s, all) || OWN_DOOR.test(s.command);
  }
  // a script is used when a used script calls it
  for (let again = true; again;) {
    again = false;
    for (const s of all.filter((x) => !x.used)) {
      const by = all.some((o) => o.used && calls(s.name).test(o.command));
      if (by) { s.used = true; again = true; }
    }
  }
  return all;
}

const base = (spec) => spec.split('/').slice(0,
  spec.startsWith('@') ? 2 : 1).join('/');

function namedIn(tree, read, files) {
  const specs = new Set();
  const words = [];
  for (const f of files) {
    const { js } = read(f);
    if (!js) { words.push(tree.read(f)); continue; }
    for (const i of [...js.imports, ...js.reexports]) {
      if (i.spec) specs.add(base(i.spec));
    }
    for (const s of [...js.lazy, ...js.strings]) specs.add(base(s));
    words.push(tree.read(f));
  }
  return { specs, words: words.join('\n') };
}

// `@scope/${font}` loads the package whose short name stands beside it
const templated = (name, words) => {
  const [scope, short] = name.split('/');
  return Boolean(short) && words.includes(scope)
    && new RegExp(`["'\`]${short}["'\`/]`).test(words);
};

const needed = (name, p, specs, words) => specs.has(name)
  || templated(name, words)
  || words.includes(name)
  || (name.startsWith('@types/') && (name === '@types/node'
    || specs.has(name.slice(7).replace('__', '/'))))
  || Object.values(p.json.scripts ?? {}).some((c) =>
    new RegExp(`(^|[ /=])${name.split('/').pop()}([ /]|$)`).test(c))
  || (name === 'typescript' && /tsc /.test(JSON.stringify(p.json.scripts)))
  || (name === 'react-dom' && specs.has('next'));

// a compiler setting loads types by name; a TypeScript project keeps its
// compiler beside it
const bySettings = (tree, p, name) => ['tsconfig.json',
  'tsconfig.node.json'].map((f) => path.posix.join(p.dir, f))
  .filter((f) => tree.set.has(f)).some((f) => name === 'typescript'
    || tree.read(f).includes(`"${name}"`));

export function unusedDeps(tree, read, resolver, packages) {
  const code = tree.files.filter((f) => CODE.test(f)
    && !/^(lab|jobs|docs|skills)\//.test(f));
  const out = [];
  for (const p of packages) {
    const deps = { ...p.json.dependencies, ...p.json.devDependencies };
    // the root's dependencies serve every package that declares none
    const serves = (o) => o === p || (p.dir === '.' && Object.keys(deps)
      .some((d) => !o?.json.dependencies?.[d]
        && !o?.json.devDependencies?.[d]));
    const own = code.filter((f) => serves(resolver.owner(f)));
    const { specs, words } = namedIn(tree, read, own);
    for (const name of Object.keys(deps)) {
      if (!needed(name, p, specs, words) && !bySettings(tree, p, name)) {
        out.push({ path: `${p.file}#${name}`, size: 1,
          why: 'dependency that no file of this package imports',
          searched: 'imports, loads and strings of the package, its scripts'
        });
      }
    }
  }
  return out;
}
