// Checks the `release` flag of org/lifecycle rows against the templates:
// a document is released only where its template header has a Release
// line (hand-offs standard, section 3).
import { templatePack } from './held-packs.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fencedBlocks, splitLines } from './util.mjs';

// Approved by the client's one yes typed in the chat, before payment:
// no release follows it.
export const APPROVED_BY_YES = ['client-brief'];

function hasReleaseLine(file) {
  const blocks = fencedBlocks(splitLines(fs.readFileSync(file, 'utf8')));
  return blocks.some((b) => b.lines.some((l) => /^- Release:/.test(l.text)));
}

function rowProblems(at, row, found, byYes) {
  const out = [];
  if (typeof row.release !== 'boolean') {
    return [`${at}: release is missing or not true or false`];
  }
  if (found !== null && row.release && !found) {
    out.push(`${at}: release is true but the template has no Release line`);
  } else if (found !== null && !row.release && found) {
    out.push(`${at}: release is false but the template has a Release line`);
  }
  if (row.clientApproval && row.clientApproval !== 'none'
    && !row.release && !byYes) {
    out.push(`${at}: clientApproval "${row.clientApproval}" needs `
      + 'release true');
  }
  return out;
}

export function checkReleaseFlag(root, arts, lifecycle, packs = {}) {
  const out = [];
  for (const a of arts) {
    const row = lifecycle.artifacts?.[a.id];
    if (!row) continue;
    const pack = templatePack(root, packs, a.producer, a.id);
    const rel = `skills/${pack}/templates/${a.id}.md`;
    const at = `artifact ${a.id}`;
    const file = path.join(root, rel);
    const exists = fs.existsSync(file);
    const wait = packs[a.producer]?.awaitingPack === true;
    if (!exists && !wait) out.push(`${at}: template ${rel} is missing`);
    const found = exists && !wait ? hasReleaseLine(file) : null;
    out.push(...rowProblems(at, row, found,
      APPROVED_BY_YES.includes(a.id)));
  }
  return out;
}
