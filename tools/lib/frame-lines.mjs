// Rules for single header lines and the Hand-off table (hand-offs
// standard, section 3), shared by templates and finished examples.
import fs from 'node:fs';
import path from 'node:path';
import { problem, KEBAB } from './util.mjs';
import { loadArtifacts } from './frame.mjs';

export const STATUS_WORDS = ['draft', 'in review', 'changes requested',
  'signed off', 'released', 'superseded'];

export function loadCatalogue(root) {
  let agents = [];
  try {
    const file = path.join(root, 'org', 'org.json');
    agents = JSON.parse(fs.readFileSync(file, 'utf8')).agents ?? [];
  } catch {
    agents = [];
  }
  return { arts: loadArtifacts(root).list, agents };
}

// A header field with its continuation lines: { n, text } or null.
export function field(entries, key) {
  const i = entries.findIndex((e) => e.text.startsWith(`- ${key}:`));
  if (i < 0) return null;
  let text = entries[i].text.replace(`- ${key}:`, '');
  for (const e of entries.slice(i + 1)) {
    if (e.text.trim() === '' || /^(- |#)/.test(e.text)) break;
    text += ` ${e.text.trim()}`;
  }
  return { n: entries[i].n, text };
}

const ticks = (text) => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1])
  .filter((t) => KEBAB.test(t));

export function statusProblems(entries, bad) {
  const f = field(entries, 'Status');
  if (!f) return [];
  return f.text.split('|').map((w) => w.trim().toLowerCase()
    .replace(/[.,;]$/, ''))
    .filter((w) => w && !STATUS_WORDS.includes(w))
    .map((w) => bad(f.n, `Status offers "${w}", not a standard status word`));
}

export function reviewsProblems(entries, art, bad) {
  const f = field(entries, 'Reviews');
  if (!f) return [];
  const rev = art.reviewers ?? [];
  if (!rev.length) {
    return [bad(f.n, `Reviews line, but ${art.id} has no reviewers`)];
  }
  return ticks(f.text).filter((id) => !rev.includes(id))
    .map((id) => bad(f.n, `Reviews names ${id}, not a reviewer of ${art.id}`));
}

export function approvalProblems(entries, art, bad) {
  const f = field(entries, 'Approval');
  if (!art.approval) {
    return f ? [bad(f.n, `Approval line, but ${art.id} has no approval`)] : [];
  }
  if (!f) return [bad(null, 'header line "- Approval:" is missing')];
  return ticks(f.text).includes(art.approval.by) ? []
    : [bad(f.n, `Approval does not name \`${art.approval.by}\``)];
}

const consumes = (a, id) => [].concat(a.consumers ?? [])
  .some((c) => c === 'all' || c === id);

export function builtFromProblems(entries, art, arts, bad) {
  const f = field(entries, 'Built from');
  if (!f) return [];
  const own = art.producer;
  const ok = arts.filter((a) => a.producer === own || a.signOff === own
    || (a.reviewers ?? []).includes(own) || consumes(a, own)).map((a) => a.id);
  return ticks(f.text).filter((id) => !ok.includes(id)).map((id) => bad(f.n,
    `Built from names ${id}, which ${own} does not consume, review, `
    + 'sign or produce'));
}

export function handOffProblems(entries, art, agents, bad) {
  const cons = [].concat(art.consumers ?? []);
  const at = entries.findIndex((e) => /^## Hand-off\s*$/.test(e.text));
  if (!cons.length || cons.includes('all') || at < 0) return [];
  const rest = entries.slice(at + 1);
  const end = rest.findIndex((e) => /^## /.test(e.text));
  const rows = (end < 0 ? rest : rest.slice(0, end)).map((e) => e.text)
    .join('\n').toLowerCase();
  return cons.filter((id) => {
    const title = agents.find((a) => a.id === id)?.title ?? id;
    return !rows.includes(`\`${id}\``) && !rows.includes(title.toLowerCase());
  }).map((id) => bad(entries[at].n,
    `Hand-off table has no row for consumer ${id}`));
}

export function templateLineProblems(ctx, f, art, entries) {
  const bad = (line, msg) => problem('frame', ctx.show(f.rel), line, msg);
  const cat = loadCatalogue(ctx.root);
  return [
    ...statusProblems(entries, bad),
    ...reviewsProblems(entries, art, bad),
    ...approvalProblems(entries, art, bad),
    ...builtFromProblems(entries, art, cat.arts, bad),
    ...handOffProblems(entries, art, cat.agents, bad),
  ];
}
