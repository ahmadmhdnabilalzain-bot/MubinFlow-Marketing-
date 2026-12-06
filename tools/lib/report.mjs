// Formats a validation result as text or JSON.

export const CHECKS = ['frontmatter', 'files', 'length', 'router', 'links',
  'structure', 'sources', 'citations', 'placeholders', 'evals', 'frame',
  'words', 'examples'];

export function problemLine(p) {
  const where = p.line ? `${p.path}:${p.line}` : p.path;
  return `FAIL ${p.check}: ${where} ${p.message}`;
}

function warnLine(w) {
  const where = w.line ? `${w.path}:${w.line}` : w.path;
  return `WARN ${w.check}: ${where} ${w.message}`;
}

function checkLines(r) {
  const present = [...new Set(r.problems.map((p) => p.check))];
  const ids = r.aborted
    ? present
    : [...CHECKS, ...present.filter((c) => !CHECKS.includes(c))];
  return ids.flatMap((id) => {
    const ps = r.problems.filter((p) => p.check === id);
    return ps.length ? ps.map(problemLine) : [`PASS ${id}`];
  });
}

function summaryLines(r) {
  const s = r.stats;
  const t = s.sources;
  const out = [
    'Summary',
    `  files: ${s.files}`,
    `  lines: ${s.lines}`,
    `  sources: ${t.total} (P ${t.P}, S ${t.S}, X ${t.X})`,
    `  [judgment] tags: ${s.judgment}`,
    `  [unverified] tags: ${s.unverified}`,
    `  deferred links: ${s.deferredLinks}`,
    `  examples that are not artifacts: ${s.notArtifacts.length}`,
  ];
  for (const d of r.deferred) out.push(`    ${d}`);
  for (const x of s.notArtifacts) out.push(`    ${x}`);
  return out;
}

export function formatText(r) {
  const n = r.problems.length;
  const result = r.result === 'PASS' ? 'PASS' : `FAIL (${n} problems)`;
  return [
    ...checkLines(r),
    ...r.warnings.map(warnLine),
    ...summaryLines(r),
    `RESULT: ${result}`,
  ].join('\n');
}

export function toJson(r) {
  return {
    pack: r.pack,
    result: r.result,
    problems: r.problems,
    warnings: r.warnings,
    stats: r.stats,
    deferred: r.deferred,
  };
}
