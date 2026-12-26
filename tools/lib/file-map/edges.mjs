// The edges out of one file: what it reaches, and how strongly.
import path from 'node:path';
import { readCode } from './code.mjs';
import { packageDir } from './repo.mjs';
import { resolveImport, resolvePath } from './resolve.mjs';

/** How a file is held: by name, only by a folder's name, only by what a
 * data file records. */
export const DIRECT = 0;
export const FOLDER = 1;
export const RECORD = 2;

const CODE = /\.(ts|tsx|mts|js|mjs|cjs|jsx)$/;
const TEXT =
  /\.(md|json|jsonl|yml|yaml|py|sh|css|html|txt|toml|sql)$|(^|\/)Dockerfile$/;
const RECORDS = /\.(json|jsonl|txt|md|html)$/;
/** Text an agent or a developer is told to act on. */
const GUIDE = /^(agents|skills|\.claude|docs\/standards)\/|^CLAUDE\.md$/;
/** Registers that name every file: naming there is no use. */
const INDEXES = new RegExp('^org/(file-map|file-reads|kept-by-owner)'
  + '|^tools/large-files|^docs/.*(line-audit|audit-read)');
const TOKEN = /(?:\.{0,2}\/)?[\w@.[\]()*-]+(?:\/[\w@.[\]()*-]+)*/g;

const TESTS = new RegExp(String.raw`\.(test|spec)\.\w+$`
  + String.raw`|(^|/)(tests?|__tests__)/|(^|/)test_[^/]*\.py$`);
export const isTest = (p) => TESTS.test(p);

/** Settings, locks and binaries say nothing to follow. */
const QUIET = /(^|\/)package(-lock)?\.json$|tsconfig|lock\.yaml$/;
/** The settings a package's folder brings with any of its files. */
const SETTINGS =
  /^(package\.json|tsconfig[\w.]*\.json|vitest\.config\.\w+)$/;

const tokens = (text) => (text.match(TOKEN) ?? [])
  .map((t) => t.replace(/^[([]+|[.)\]]+$/g, ''))
  .filter((t) => t.includes('/') || /\.\w{1,5}$/.test(t));

/** `npm run x` and `pnpm --filter p x`, as script nodes. */
function scripts(repo, from, text) {
  const out = [];
  for (const m of text.matchAll(/(?:npm|pnpm) run ([\w:.-]+)/g)) {
    const here = packageDir(repo, from);
    const dir = repo.manifests.get(here)?.scripts?.[m[1]] ? here : '.';
    out.push(`script:${dir}:${m[1]}`);
  }
  for (const m of text.matchAll(/pnpm --filter[= ](\S+) ([\w:.-]+)/g)) {
    const dir = repo.packages.get(m[1]);
    if (dir !== undefined) out.push(`script:${dir}:${m[2]}`);
  }
  return out;
}

function named(repo, from, values, strength, out) {
  const guide = GUIDE.test(from);
  for (const value of values) {
    const hit = resolvePath(repo, from, value);
    for (const to of hit.files ?? []) out.push({ to, strength });
    for (const to of hit.loose ?? []) {
      out.push({ to, strength: Math.max(strength, FOLDER), loose: true,
        vague: hit.vague });
    }
    if (!hit.folder) continue;
    const given = guide && hit.folder.startsWith('skills/');
    const s = given ? strength : Math.max(strength, FOLDER);
    for (const to of repo.under(hit.folder)) {
      out.push({ to, strength: s, loose: true });
    }
  }
}

function codeEdges(repo, file, text) {
  const found = readCode(file, text);
  const out = [];
  for (const i of found.imports) {
    const to = resolveImport(repo, file, i.spec);
    if (to) out.push({ to, strength: DIRECT, names: i.names, code: true });
  }
  named(repo, file, found.strings.flatMap((s) =>
    (s.includes(' ') ? tokens(s) : [s])), DIRECT, out);
  const joins = [];
  named(repo, file, found.built, DIRECT, joins);
  out.push(...joins.map((e) => ({ ...e, built: true })));
  for (const s of found.strings) {
    for (const to of scripts(repo, file, s)) {
      out.push({ to, strength: DIRECT });
    }
  }
  for (const m of text.matchAll(/^\/\/\/ *<reference path="([^"]+)"/gm)) {
    const to = resolveImport(repo, file, `./${m[1].replace(/^\.\//, '')}`);
    if (to) out.push({ to, strength: DIRECT, code: true });
  }
  const passes = found.passes.map((p) =>
    ({ ...p, to: resolveImport(repo, file, p.spec) })).filter((p) => p.to);
  return { out, passes, own: found.own, unfollowed: found.unfollowed };
}

function textEdges(repo, file, text) {
  const out = [];
  if (file.endsWith('.py')) {
    for (const m of text.matchAll(
      /^\s*(?:from\s+(\.*[\w.]*)\s+)?import\s+([\w., ]+)/gm)) {
      const mods = m[1] === undefined ? m[2].split(',')
        : [m[1], ...m[2].split(',').map((x) => `${m[1]}.${x.trim()}`)];
      for (const mod of mods) {
        const spec = mod.trim().split(' ')[0].replace(/^\.+/, '')
          .replaceAll('.', '/');
        for (const to of spec ? [`./${spec}`, `../${spec}`] : []) {
          const hit = resolveImport(repo, file, to);
          if (hit) out.push({ to: hit, strength: DIRECT, code: true });
        }
      }
    }
  }
  const record = RECORDS.test(file) && !GUIDE.test(file);
  named(repo, file, tokens(text), record ? RECORD : DIRECT, out);
  if (!record) {
    for (const to of scripts(repo, file, text)) {
      out.push({ to, strength: DIRECT });
    }
  }
  return { out };
}

function scriptEdges(repo, node) {
  const [, dir, name] = node.split(/^script:([^:]*):/);
  const cmd = repo.manifests.get(dir)?.scripts?.[name] ?? '';
  const from = path.posix.join(dir, 'package.json');
  const out = repo.files.has(from)
    ? [{ to: from, strength: DIRECT }] : [];
  named(repo, from, tokens(cmd), DIRECT, out);
  for (const to of scripts(repo, from, cmd)) {
    out.push({ to, strength: DIRECT });
  }
  return { out };
}

/** A file of a package brings the package's own settings with it. */
function settings(repo, file) {
  const dir = packageDir(repo, file);
  if (dir === '.') return [];
  return repo.under(dir)
    .filter((p) => SETTINGS.test(p.slice(dir.length + 1)))
    .map((to) => ({ to, strength: DIRECT }));
}

/** The declarations beside a script. */
function typings(repo, file) {
  const stem = file.match(/^(.*)\.(m?)js$/);
  const beside = stem && `${stem[1]}.d.${stem[2]}ts`;
  return repo.files.has(beside)
    ? [{ to: beside, strength: DIRECT, code: true }] : [];
}

/** A ruled holder: a list loads nothing it names; an opener loads the
 * files its patterns name. */
function ruledBy(repo, found, rule) {
  if (rule.list) {
    return { ...found, out: found.out.filter((e) => e.code) };
  }
  if (rule.follow) {
    return { ...found, out: found.out.map((e) =>
      (e.strength === RECORD && !e.loose
        ? { ...e, strength: DIRECT } : e)) };
  }
  const opened = rule.opens.flatMap((p) => repo.glob(p))
    .map((to) => ({ to, strength: DIRECT }));
  return { ...found, out: [...found.out, ...opened] };
}

export function edgesOf(repo, file, rule) {
  if (file.startsWith('script:')) return scriptEdges(repo, file);
  const quiet = INDEXES.test(file) || QUIET.test(file)
    || !(CODE.test(file) || TEXT.test(file));
  const text = quiet ? '' : repo.read(file);
  const found = quiet || text.length > 3e6 ? { out: [] }
    : (CODE.test(file) ? codeEdges : textEdges)(repo, file, text);
  found.out.push(...(CODE.test(file) ? settings(repo, file) : []),
    ...typings(repo, file));
  return rule ? ruledBy(repo, found, rule) : found;
}
