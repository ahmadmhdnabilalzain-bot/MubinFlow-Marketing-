// Names inside reached files: exports nobody imports, and top-level
// functions and values nobody uses.
import { JS } from './tree.mjs';
import { CONFIG, FRAMEWORK } from './roots.mjs';

const framework = (f) => FRAMEWORK.test(f) || CONFIG.test(f)
  || /\.d\.m?ts$/.test(f);

// how often the name stands in its own file apart from being declared
function inside(js, e) {
  const bySpecifier = !js.locals.some((l) => l.name === e.local);
  return (js.ids.get(e.local) ?? 0) - (bySpecifier && !e.declared ? 1 : 1);
}

function exportsOf(file, js, program, all, taken) {
  const out = [];
  const asked = all.get(file);
  if (asked.has('*')) return out;
  const live = program.get(file);
  for (const e of js.exports) {
    const here = inside(js, e) > 0;
    let why = null;
    if (!here && taken(file, e.name)) continue;
    if (!asked.has(e.name)) {
      why = here ? 'export nobody imports; used inside its own file'
        : 'nobody uses it, not even its own file';
    } else if (live && !live.has(e.name) && !live.has('*') && !here) {
      why = 'only tests use it';
    }
    if (why) {
      out.push({ path: `${file}#${e.name}`, why, size: `line ${e.line}`,
        searched: 'imports by name of every code file' });
    }
  }
  return out;
}

function localsOf(file, js) {
  const exported = new Set(js.exports.map((e) => e.local));
  return js.locals.filter((l) => !exported.has(l.name)
    && js.ids.get(l.name) === 1).map((l) => ({ path: `${file}#${l.name}`,
    why: 'declared and never used', size: `line ${l.line}`,
    searched: 'every name in the file' }));
}

export function unusedNames(read, program, all, taken = () => false) {
  const out = [];
  for (const file of [...all.keys()].sort()) {
    if (!JS.test(file) || framework(file)) continue;
    const { js } = read(file);
    out.push(...exportsOf(file, js, program, all, taken),
      ...localsOf(file, js));
  }
  return out;
}
