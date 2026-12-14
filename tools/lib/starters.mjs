// Code starter kits: templates/<name>/ holding a package.json. The
// production agent copies a kit into its build workspace, so a kit
// follows code rules, not the Markdown-only pack rules.
import fs from 'node:fs';
import path from 'node:path';
import { problem } from './util.mjs';

export const FILE_CAP = 8 * 1024 * 1024;
export const KIT_CAP = 20 * 1024 * 1024;
const CODE = ['.md', '.html', '.css', '.js', '.mjs', '.ts', '.tsx', '.jsx',
  '.json', '.txt', '.glsl', '.frag', '.vert', '.wgsl', '.py'];
const ASSET = ['.svg', '.png', '.jpg', '.jpeg', '.webp', '.avif', '.gltf',
  '.glb', '.bin', '.hdr', '.exr', '.woff', '.woff2', '.ttf', '.otf'];
const ALLOWED = new Set([...CODE, ...ASSET]);
const ASSETS = new Set(ASSET);
const BANNED_DIRS = new Set(['node_modules', 'dist']);
const README = /^readme\.md$/i;
const LICENCE = /^licen[cs]e\.(txt|md)$/i;
const DEPS = ['dependencies', 'devDependencies', 'peerDependencies',
  'optionalDependencies'];

// The starter directories (relative to the pack) among the entries.
export function starterDirs(entries) {
  return entries
    .filter((e) => e.isDir && /^templates\/[^/]+$/.test(e.rel))
    .filter((e) => fs.existsSync(path.join(e.abs, 'package.json')))
    .map((e) => e.rel);
}

export function inStarter(rel, dirs) {
  return dirs.some((d) => rel === d || rel.startsWith(`${d}/`));
}

function walkKit(dir, base, bad, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    const abs = path.join(dir, e.name);
    if (e.isSymbolicLink()) {
      out.problems.push(bad(rel, 'symbolic links are not allowed'));
    } else if (e.isDirectory()) {
      if (BANNED_DIRS.has(e.name)) out.problems.push(bad(rel,
        `${e.name}/ may not be inside a starter`));
      else if (e.name.startsWith('.')) out.problems.push(bad(rel,
        'hidden directory is not allowed'));
      else walkKit(abs, rel, bad, out);
    } else out.files.push({ rel, abs, name: e.name });
  }
}

function nameProblem(f, bad) {
  const ext = path.extname(f.name).toLowerCase();
  if (f.name.startsWith('.')) {
    return f.name === '.gitignore' ? null
      : bad(f.rel, 'dotfiles other than .gitignore are not allowed');
  }
  if (ALLOWED.has(ext)) return null;
  return bad(f.rel, `file type "${ext || f.name}" is not allowed`);
}

function dependencyProblems(f, bad) {
  let pkg;
  try {
    pkg = JSON.parse(fs.readFileSync(f.abs, 'utf8'));
  } catch {
    return [bad(f.rel, 'package.json is not valid JSON')];
  }
  const names = DEPS.flatMap((k) => Object.keys(pkg[k] ?? {}));
  return names.filter((n) => n === 'gsap' || n.startsWith('@gsap/'))
    .map((n) => bad(f.rel, `dependency ${n} is not allowed`));
}

function kitProblems(kit, ctx) {
  const bad = (rel, m) => problem('starters',
    ctx.show(`${kit}/${rel}`), null, m);
  const root = path.join(ctx.dir, kit);
  const found = { problems: [], files: [] };
  walkKit(root, '', bad, found);
  const probs = [...found.problems];
  let total = 0;
  let hasAsset = false;
  for (const f of found.files) {
    const size = fs.statSync(f.abs).size;
    total += size;
    const np = nameProblem(f, bad);
    if (np) probs.push(np);
    if (size > FILE_CAP) probs.push(bad(f.rel, "file is over 8 MB"));
    if (ASSETS.has(path.extname(f.name).toLowerCase())) hasAsset = true;
  }
  const top = found.files.filter((f) => !f.rel.includes('/'));
  if (!top.some((f) => README.test(f.name))) {
    probs.push(bad('.', 'starter has no readme.md'));
  }
  if (hasAsset && !found.files.some((f) => LICENCE.test(f.name))) {
    probs.push(bad('.', 'starter has assets but no licence file'));
  }
  if (total > KIT_CAP) probs.push(bad('.', 'starter is over 20 MB'));
  const pkg = found.files.find((f) => f.rel === 'package.json');
  return [...probs, ...dependencyProblems(pkg, bad)];
}

export function checkStarters(ctx) {
  return ctx.starters.flatMap((kit) => kitProblems(kit, ctx));
}
