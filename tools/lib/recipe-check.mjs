// Checks the web recipes (docs/references/website/cm-b-know.md)
// against the generated catalogue (org/web-blocks.json) and the merged
// code (R4, LEDGER 4vc): a recipe's `Call:` names a mount the
// catalogue holds, and every option it names is a prop of that block
// or an option the mount's own code takes. A made-up mount or option
// is a fault. Pure but for `sourceOf`, which reads the mount's folder.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const WEB_B = 'packages/site-runtime/src/web-b';

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name))
    : e.name.endsWith('.ts') ? [path.join(dir, e.name)] : []);

/** The text of the folder that defines `mount`, or '' when none does. */
export function sourceOf(mount, root = ROOT) {
  const files = walk(path.join(root, WEB_B));
  const def = new RegExp(`(function|const)\\s+${mount}\\b`);
  const hit = files.find((f) => def.test(fs.readFileSync(f, 'utf8')));
  if (!hit) return '';
  return walk(path.dirname(hit)).map((f) => fs.readFileSync(f, 'utf8'))
    .join('\n');
}

/** The recipes of the file: { title, call, rest } for each `### 2.N`. */
export function recipesOf(text) {
  return text.split(/^### /m).slice(1).filter((s) => /^2\.\d+ /.test(s))
    .map((s) => ({ title: s.split('\n')[0],
      call: /Call: `([^`]+)`/.exec(s)?.[1].replace(/\s+/g, ' ') ?? '',
      body: s }));
}

/** The option names inside the braces of a call. */
export function optionsOf(call) {
  return [...call.matchAll(/[{,]\s*(\w+)\??\s*(?=[,:}])/g)]
    .map((m) => m[1]);
}

/** The functions a recipe names in backticks as made by or for a block
 * (`packWebAlpha`, `sourcesFromManifest`): they must exist in code. */
export function namedFunctions(body) {
  return [...body.matchAll(/`(pack[A-Z]\w+|sourcesFrom\w+)`/g)]
    .map((m) => m[1]);
}

const exists = (name, root) => {
  const dirs = ['packages/edit/src', WEB_B].map((d) => path.join(root, d));
  const w = new RegExp(`function\\s+${name}\\b`);
  return dirs.some((d) => fs.existsSync(d) && walk(d).some((f) =>
    w.test(fs.readFileSync(f, 'utf8'))));
};

/** The faults of a recipe file; [] when every mount, option and named
 * function is held. `cat` is the catalogue's block list. */
export function recipeFaults(text, cat, root = ROOT) {
  const faults = [];
  for (const r of recipesOf(text)) {
    if (!r.call) { faults.push(`${r.title}: no Call line`); continue; }
    const mount = /^(\w+)\(/.exec(r.call)?.[1];
    const block = cat.find((b) => b.mount === mount);
    if (!block) {
      faults.push(`${r.title}: mount ${mount} is not in the catalogue`);
      continue;
    }
    const props = Object.keys(block.props.properties ?? {});
    const code = sourceOf(mount, root);
    for (const o of new Set(optionsOf(r.call.slice(r.call.indexOf("{"))))) {
      if (props.includes(o)) continue;
      if (new RegExp(`\\b${o}\\b`).test(code)) continue;
      faults.push(`${r.title}: option ${o} is neither a prop of `
        + `${block.id} nor an option of ${mount} in the code`);
    }
    for (const f of namedFunctions(r.body)) {
      if (!exists(f, root)) faults.push(`${r.title}: ${f} is not in code`);
    }
  }
  return faults;
}
