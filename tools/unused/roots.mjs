// Where running starts: the programs, the commands and the tests.
import { IN_TESTS, TEST, isCode } from './tree.mjs';
import { refsOf, textContext } from './refs.mjs';

// started by a framework or a tool, by the file's own name
export const FRAMEWORK = new RegExp('^apps/web/(src/app/(.*/)?'
  + '(page|layout|route|error|global-error|not-found|manifest|default|'
  + 'loading|template|icon|apple-icon|sitemap|robots|opengraph-image)'
  + '\\.tsx?$|src/(proxy|middleware|instrumentation)\\.ts$|public/)');
export const CONFIG = /(^|\/)(next|postcss|vitest|vite)[\w.-]*\.config\./;
const COMMAND_FILE = new RegExp('(^\\.github/|(^|/)Dockerfile$|'
  + '(^|/)compose\\.ya?ml$|^CLAUDE\\.md$|^\\.claude/|runbook[^/]*\\.md$|'
  + '^agents/.*\\.md$|^(packages|apps|engines|tools)/.*\\.(service|toml)$)');

export const commandFiles = (tree) => tree.files.filter((f) =>
  COMMAND_FILE.test(f) && !/^(lab|jobs)\//.test(f)
  && !/^docs\/(briefs|handover|history|verification)\//.test(f));

const fromText = (tree, resolver, file, text) =>
  [...refsOf(tree, resolver, textContext(file, text))];

export function programRoots(tree, resolver, packages, scripts) {
  const roots = new Set(tree.files.filter((f) => isCode(f)
    && (FRAMEWORK.test(f) || (CONFIG.test(f) && !/vite?st/.test(f)))));
  for (const f of commandFiles(tree)) {
    for (const r of fromText(tree, resolver, f, tree.read(f))) roots.add(r);
  }
  for (const s of scripts.filter((x) => x.used && !x.test)) {
    for (const r of fromText(tree, resolver, s.file, s.command)) roots.add(r);
  }
  for (const p of packages) {
    for (const bin of Object.values(p.json.bin ?? {})) {
      const to = resolver.exact(`${p.dir}/${bin}`);
      if (to) roots.add(to);
    }
  }
  return [...roots].filter((f) => isCode(f) && !TEST.test(f)
    && !IN_TESTS.test(f));
}

export function testRoots(tree) {
  return tree.files.filter((f) => isCode(f)
    && (TEST.test(f) || /vitest[\w.-]*\.config\./.test(f)));
}
