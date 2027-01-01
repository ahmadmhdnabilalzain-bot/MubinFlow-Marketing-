// Ledger-map rows that point at nothing, settings nobody reads.
const ROWS = /^org\/ledger-map\/.*\.json$/;

export function ledgerRows(tree) {
  const out = [];
  for (const f of tree.files.filter((x) => ROWS.test(x))) {
    const data = JSON.parse(tree.read(f));
    for (const row of Array.isArray(data) ? data : data.rows ?? []) {
      for (const e of row.evidence ?? []) {
        out.push({ file: f, id: row.id, evidence: e.split(/[:#\s]/)[0] });
      }
    }
  }
  return out;
}

export function staleRows(tree, rows) {
  return rows.filter((r) => /\.\w+$/.test(r.evidence)
    && !tree.set.has(r.evidence)).map((r) => ({
    path: `${r.file}#${r.id}`, size: '1 line',
    why: `ledger-map row names a file that is not there: ${r.evidence}`,
    searched: 'the tracked files' }));
}

const SAMPLE = /(^|\/)(example\.env|\.env\.example|compose\.ya?ml)$/;

export function unreadSettings(tree, { words }) {
  const out = [];
  const read = [...words].join('\n') + tree.files.filter((f) =>
    /(\.sh|\.py|Dockerfile|\.yml|deploy\/[^/]+\.json)$/.test(f)
    && !/^(lab|jobs|docs)\//.test(f))
    .map((f) => tree.read(f).replace(/^\s*[A-Z_]+[:=].*$/gm, '')).join('\n');
  for (const f of tree.files.filter((x) => SAMPLE.test(x))) {
    for (const m of tree.read(f).matchAll(/^#?\s*([A-Z][A-Z0-9_]{5,})[:=]/gm)) {
      if (read.includes(m[1])) continue;
      // names of a third party's own image are read by that image
      if (/^(POSTGRES|MINIO)_/.test(m[1])) continue;
      out.push({ path: `${f}#${m[1]}`, why: 'setting no program reads',
        size: '1 line', searched: 'the name in all code and scripts' });
    }
  }
  return out;
}

const CHART = /^tools\/lib\/flow-map-reqs.*\.mjs$/;
const DECLARED = /const (\w+) = '([^']*)'/g;
const PROBE = /fn\(\s*[`']([^`']+)[`'],\s*'(\w+)'/g;

// a chart row proved by a function the program no longer calls
export function chartRows(tree, idle) {
  const out = [];
  for (const f of tree.files.filter((x) => CHART.test(x))) {
    const text = tree.read(f);
    const at = Object.fromEntries([...text.matchAll(DECLARED)]
      .map((m) => [m[1], m[2]]));
    for (const row of text.split(/(?=\{ id: ')/)) {
      const id = row.match(/^\{ id: '([\w-]+)'/)?.[1];
      for (const [, raw, name] of row.matchAll(PROBE)) {
        const file = raw.replace(/\$\{(\w+)\}/g, (_, v) => at[v] ?? '?');
        if (!id || !idle(file, name)) continue;
        out.push({ path: `${f}#${id}`, size: '1 row',
          why: `names ${name} of ${file}, which no program calls`,
          searched: 'the chart rows against the program\'s imports' });
      }
    }
  }
  return out;
}

const LISTED = 'packages/host-prod/src/settings-list.ts';

// settings the list tells an operator about that no program reads
export function listedSettings(tree) {
  if (!tree.set.has(LISTED)) return [];
  const code = tree.files.filter((f) => f !== LISTED
    && /^(packages|apps|tools|engines)\/.*\.(ts|tsx|mjs|js|sh|py)$/.test(f)
    && !/\.test\.|\/tests?\//.test(f)).map((f) => tree.read(f)).join('\n');
  return [...tree.read(LISTED).matchAll(/\["([A-Z][A-Z0-9_]{5,})",/g)]
    .filter((m) => !code.includes(m[1])).map((m) => ({
      path: `${LISTED}#${m[1]}`, size: '1 row',
      why: 'setting told to the operator that no program reads',
      searched: 'the name in all code but the list and tests' }));
}
