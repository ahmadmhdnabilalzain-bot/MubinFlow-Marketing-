// Check `structure`: required directories, files and minimum counts.
import { problem } from './util.mjs';
import { hasEntry, hasDir, countMd } from './context.mjs';

const ROLE_DIRS = ['playbooks', 'frameworks', 'templates', 'examples',
  'checklists'];
const ROOT_FILES = ['uae.md', 'tools.md', 'sources.md'];

function minFiles(ctx, dir, min) {
  if (!hasDir(ctx, dir)) return [];
  const n = countMd(ctx, dir);
  if (n >= min) return [];
  return [problem('structure', ctx.show(dir), null,
    `${n} .md files in ${dir}/; need at least ${min}`)];
}

function missing(ctx, rel, what) {
  return hasEntry(ctx, rel)
    ? []
    : [problem('structure', ctx.show(rel), null, `${what} is missing`)];
}

// What a pack of one agent's own work owes, role pack or held shared pack.
function workFloors(ctx) {
  const c = ctx.cfg;
  return [
    ...minFiles(ctx, 'playbooks', c.minPlaybooks),
    ...minFiles(ctx, 'frameworks', c.minFrameworks),
    ...minFiles(ctx, 'examples', c.minExamples),
    ...c.templates.flatMap((t) =>
      missing(ctx, `templates/${t}.md`, `template ${t}`)),
  ];
}

function roleStructure(ctx) {
  return [
    ...ROLE_DIRS.flatMap((d) => missing(ctx, d, `directory ${d}/`)),
    ...workFloors(ctx),
    ...minFiles(ctx, 'checklists', 1),
    ...ROOT_FILES.flatMap((f) => missing(ctx, f, f)),
  ];
}

function sharedStructure(ctx) {
  const topics = ctx.md.filter(
    (f) => f.rel !== 'SKILL.md' && f.rel !== 'sources.md').length;
  const min = ctx.cfg.minTopicFiles;
  const out = missing(ctx, 'sources.md', 'sources.md');
  if (topics < min) {
    out.push(problem('structure', ctx.show('.'), null,
      `${topics} topic files; need at least ${min}`));
  }
  if (!ctx.cfg.heldBy) return out;
  const dirs = ['playbooks', 'frameworks', 'examples'].flatMap(
    (d) => missing(ctx, d, `directory ${d}/`));
  return [...out, ...dirs, ...workFloors(ctx)];
}

export function checkStructure(ctx) {
  return ctx.cfg.kind === 'role' ? roleStructure(ctx) : sharedStructure(ctx);
}
