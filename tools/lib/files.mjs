// Checks `files` (names, types, depth) and `length` (line limits).
import fs from 'node:fs';
import { problem, KEBAB, isBlank, tooLong } from './util.mjs';

const RESERVED = /^(agent|environment|deployment|memory_store)/;
const MD_NAME = /^[a-z0-9]+(-[a-z0-9]+)*\.md$/;

function dirProblems(segs, bad) {
  const out = [];
  const studied = segs.length === 2 && segs[0] === 'library';
  if (segs.length > 1 && !studied) {
    out.push(bad('directories go one level below the pack root, '
      + 'except library/<group>'));
  }
  if (!KEBAB.test(segs[segs.length - 1])) {
    out.push(bad('directory name must be lowercase kebab-case'));
  }
  return out;
}

function fileProblems(ctx, e, segs, bad) {
  const name = segs[segs.length - 1];
  if (!name.endsWith('.md')) return [bad('only .md files are allowed')];
  const out = [];
  const isSkill = name === 'SKILL.md' && segs.length === 1;
  if (!isSkill && !MD_NAME.test(name)) {
    out.push(bad('file name must be SKILL.md or lowercase kebab-case.md'));
  }
  const md = ctx.md.find((f) => f.rel === e.rel);
  if (isBlank(md.lines)) out.push(bad('file is empty'));
  return out;
}

// A pack may keep small scripts (.mjs checkers, .py for Blender) and
// their tests in scripts/.
function isScript(segs) {
  return segs.length === 2 && segs[0] === 'scripts'
    && /^[a-z0-9]+(-[a-z0-9]+)*(\.test\.mjs|\.mjs|\.py)$/.test(segs[1]);
}

function entryProblems(ctx, e) {
  const segs = e.rel.split('/');
  const bad = (m) => problem('files', ctx.show(e.rel), null, m);
  const out = [];
  const name = segs[segs.length - 1];
  if (RESERVED.test(name)) {
    out.push(bad('name may not start with agent, environment, deployment '
      + 'or memory_store'));
  }
  if (e.isDir) return [...out, ...dirProblems(segs, bad)];
  if (isScript(segs)) return out;
  if (!name.endsWith('.md')) {
    if (fs.statSync(e.abs).size === 0) out.push(bad('file is empty'));
    return [...out, bad('only .md files are allowed')];
  }
  return [...out, ...fileProblems(ctx, e, segs, bad)];
}

export function checkFiles(ctx) {
  return ctx.entries.flatMap((e) => entryProblems(ctx, e));
}

// sources.md is a register, not reading matter: it has no line limit.
// A study of one website holds all 21 points of it (4zx, 5aj) and is
// opened whole: half a study in a second file would go unread.
const STUDY = /^library\/websites\/[^/]+\.md$/;
const limitOf = (rel) => rel === 'SKILL.md' ? 250
  : STUDY.test(rel) ? 500 : 300;

export function checkLength(ctx) {
  return ctx.md.flatMap((f) => {
    if (f.rel === 'sources.md') return [];
    return tooLong('length', ctx.show(f.rel), f.lines, limitOf(f.rel));
  });
}
