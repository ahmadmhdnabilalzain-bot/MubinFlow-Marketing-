// Check `sources`: parse sources.md blocks and validate every field.
import { problem } from './util.mjs';

const KEYS = ['title', 'publisher', 'url', 'published', 'retrieved',
  'tier', 'supports'];

const RULES = {
  url: [/^https?:\/\/\S+$/, 'url must start with http:// or https://'],
  published: [/^(\d{4}(-\d{2}(-\d{2})?)?|n\.d\.)$/,
    'published must be YYYY, YYYY-MM, YYYY-MM-DD or n.d.'],
  retrieved: [/^\d{4}-\d{2}-\d{2}$/, 'retrieved must be YYYY-MM-DD'],
  tier: [/^[PSX]$/, 'tier must be P, S or X'],
};

function openBlock(title, n, list, bad) {
  const m = /^(S\d+)$/.exec(title);
  if (!m) bad(n, `source heading must be "## S<number>", got "${title}"`);
  const block = { id: m ? m[1] : title, line: n, fields: {}, skip: !m,
    last: null };
  list.push(block);
  return block;
}

function addField(block, key, value, n, bad) {
  if (!KEYS.includes(key)) bad(n, `unknown key ${key} in ${block.id}`);
  else if (Object.hasOwn(block.fields, key)) {
    bad(n, `duplicate key ${key} in ${block.id}`);
  } else block.fields[key] = { value, line: n };
  block.last = key;
}

const WRAPPABLE = ['title', 'publisher', 'supports'];

function continues(block, text) {
  if (!block || !/^ {2,}\S/.test(text)) return false;
  if (!WRAPPABLE.includes(block.last)) return false;
  const f = block.fields[block.last];
  f.value = `${f.value} ${text.trim()}`.trim();
  return true;
}

export function parseSources(lines, file) {
  const problems = [];
  const sources = [];
  const bad = (n, m) => problems.push(problem('sources', file, n, m));
  let cur = null;
  lines.forEach((text, i) => {
    const n = i + 1;
    const h = /^## (.*)$/.exec(text);
    const kv = /^- ([A-Za-z_]+):\s*(.*)$/.exec(text);
    if (h) cur = openBlock(h[1].trim(), n, sources, bad);
    else if (kv && cur) addField(cur, kv[1], kv[2].trim(), n, bad);
    else if (kv) bad(n, 'list line outside a "## S<number>" block');
    else if (continues(cur, text)) return;
    else if (cur && text.trim() !== '') {
      bad(n, `unexpected line in ${cur.id}: expected "- key: value"`);
    }
  });
  return { problems, sources };
}

function blockProblems(block, file) {
  if (block.skip) return [];
  const bad = (n, m) => problem('sources', file, n, m);
  const out = [];
  for (const key of KEYS) {
    const f = block.fields[key];
    if (!f || f.value === '') {
      out.push(bad(block.line, `${block.id} is missing key ${key}`));
    } else if (RULES[key] && !RULES[key][0].test(f.value)) {
      out.push(bad(f.line, `${block.id}: ${RULES[key][1]}`));
    }
  }
  return out;
}

function duplicateIds(sources, file) {
  const seen = new Set();
  const out = [];
  for (const s of sources) {
    if (seen.has(s.id)) {
      out.push(problem('sources', file, s.line, `duplicate id ${s.id}`));
    }
    seen.add(s.id);
  }
  return out;
}

export function loadSources(ctx) {
  const file = ctx.md.find((f) => f.rel === 'sources.md');
  if (!file) return { problems: [], sources: [] };
  const shown = ctx.show('sources.md');
  const { problems, sources } = parseSources(file.lines, shown);
  problems.push(...duplicateIds(sources, shown));
  for (const s of sources) problems.push(...blockProblems(s, shown));
  if (sources.length < ctx.cfg.minSources) {
    const msg = `${sources.length} sources; need at least `
      + `${ctx.cfg.minSources}`;
    problems.push(problem('sources', shown, null, msg));
  }
  return { problems, sources };
}

export function tierCounts(sources) {
  const counts = { total: sources.length, P: 0, S: 0, X: 0 };
  for (const s of sources) {
    const t = s.fields.tier?.value;
    if (t in counts && t !== 'total') counts[t] += 1;
  }
  return counts;
}
