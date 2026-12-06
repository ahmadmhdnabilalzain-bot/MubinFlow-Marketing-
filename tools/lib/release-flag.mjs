// Checks the `release` flag of org/lifecycle rows against the templates:
// a document is released only where its template header has a Release
// line (hand-offs standard, section 3).
import fs from 'node:fs';
import path from 'node:path';
import { fencedBlocks, splitLines } from './util.mjs';

function hasReleaseLine(file) {
  const blocks = fencedBlocks(splitLines(fs.readFileSync(file, 'utf8')));
  return blocks.some((b) => b.lines.some((l) => /^- Release:/.test(l.text)));
}

function rowProblems(at, row, found, skip) {
  const out = [];
  if (typeof row.release !== 'boolean') {
    return [`${at}: release is missing or not true or false`];
  }
  if (found !== null && row.release && !found) {
    out.push(`${at}: release is true but the template has no Release line`);
  } else if (found !== null && !row.release && found) {
    out.push(`${at}: release is false but the template has a Release line`);
  }
  if (!skip && row.clientApproval && row.clientApproval !== 'none'
    && !row.release) {
    out.push(`${at}: clientApproval "${row.clientApproval}" needs `
      + 'release true');
  }
  return out;
}

// `except` lists artifact ids whose client-approval rule is not yet met
// because the template lacks a Release line (reported, not hidden).
export function checkReleaseFlag(root, arts, lifecycle, except = []) {
  const out = [];
  for (const a of arts) {
    const row = lifecycle.artifacts?.[a.id];
    if (!row) continue;
    const rel = `skills/${a.producer}/templates/${a.id}.md`;
    const at = `artifact ${a.id}`;
    const file = path.join(root, rel);
    const exists = fs.existsSync(file);
    if (!exists) out.push(`${at}: template ${rel} is missing`);
    out.push(...rowProblems(at, row, exists ? hasReleaseLine(file) : null,
      except.includes(a.id)));
  }
  return out;
}
