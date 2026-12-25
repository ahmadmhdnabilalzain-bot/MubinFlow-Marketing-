// Checks `router` (SKILL.md links every file) and `links` (resolve).
import fs from 'node:fs';
import path from 'node:path';
import { problem, unfenced } from './util.mjs';

// The target is everything up to ")" less a title: a path broken by a
// line end keeps its space, so it is reported as missing.
const LINK = /\[[^\]]*\]\(\s*([^)]*?)(?:\s+"[^"]*")?\s*\)/g;

/** The whole text is searched, so a link whose label or target wraps
 * onto the next line is checked too; `n` is the line it starts on. */
export function extractLinks(lines) {
  const kept = unfenced(lines).map(({ n, text }) =>
    ({ n, text: text.replace(/`[^`]*`/g, '') }));
  const all = kept.map((l) => l.text).join('\n');
  return [...all.matchAll(LINK)].map((m) => ({
    n: kept[all.slice(0, m.index).split('\n').length - 1].n,
    target: m[1],
  }));
}

const noFragment = (target) => target.split('#')[0];

const linkSet = (file) => new Set(
  extractLinks(file.lines).map((l) =>
    path.resolve(path.dirname(file.abs), noFragment(l.target))),
);

// library/<group>/<file>.md is routed by its group's index.md.
function groupIndex(ctx, rel) {
  const segs = rel.split('/');
  if (segs.length !== 3 || segs[0] !== 'library') return null;
  return ctx.md.find((f) => f.rel === `library/${segs[1]}/index.md`);
}

export function checkRouter(ctx) {
  const skill = ctx.md.find((f) => f.rel === 'SKILL.md');
  if (!skill) return [];
  const linked = linkSet(skill);
  return ctx.md
    .filter((f) => f.rel !== 'SKILL.md' && !linked.has(f.abs))
    .filter((f) => {
      const idx = groupIndex(ctx, f.rel);
      return !(idx && idx !== f && linkSet(idx).has(f.abs));
    })
    .map((f) => problem('router', ctx.show(f.rel), null,
      'file is not linked from SKILL.md or its library index'));
}

function inside(dir, abs) {
  return abs === dir || abs.startsWith(dir + path.sep);
}

// Generated skills are not packs, yet any pack may link to their entry.
const GENERATED = ['studio-catalogue', 'judge-standards'];

// The shared pack id when abs is inside <skills>/<id>/, else null. A
// shared pack may be linked at any file; a generated skill, entry only.
function sharedTarget(ctx, abs) {
  const skills = path.dirname(ctx.dir);
  const rel = path.relative(skills, abs).split(path.sep);
  const id = rel[0];
  if (rel.length < 2 || id === '..' || id === ctx.id) return null;
  if (ctx.packs[id]?.kind === 'shared') return id;
  const entry = rel.length === 2 && rel[1] === 'SKILL.md';
  return entry && GENERATED.includes(id) ? id : null;
}

function relativeLink(ctx, file, link, target, bad) {
  const abs = path.resolve(path.dirname(file.abs), target);
  if (inside(ctx.dir, abs)) {
    const ok = fs.existsSync(abs) && fs.statSync(abs).isFile();
    return ok ? {} : { problem: bad(`broken link: ${target}`) };
  }
  const other = sharedTarget(ctx, abs);
  if (!other) return { problem: bad(`link leaves the pack: ${target}`) };
  if (fs.existsSync(abs)) return {};
  if (fs.existsSync(path.join(path.dirname(ctx.dir), other))) {
    return { problem: bad(`broken link: ${target}`) };
  }
  return { deferred: `${ctx.show(file.rel)}:${link.n} -> ${other}` };
}

function checkLink(ctx, file, link) {
  const target = noFragment(link.target);
  if (target === '') return {};
  const bad = (m) => problem('links', ctx.show(file.rel), link.n, m);
  if (/^https?:\/\//i.test(target)) {
    if (file.rel === 'sources.md') return {};
    return { problem: bad(`cite by source id, not by URL: ${target}`) };
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('/')) {
    return { problem: bad(`unsupported link target: ${target}`) };
  }
  return relativeLink(ctx, file, link, target, bad);
}

export function checkLinks(ctx) {
  const problems = [];
  const deferred = [];
  for (const file of ctx.md) {
    for (const link of extractLinks(file.lines)) {
      const r = checkLink(ctx, file, link);
      if (r.problem) problems.push(r.problem);
      if (r.deferred) deferred.push(r.deferred);
    }
  }
  return { problems, deferred };
}
