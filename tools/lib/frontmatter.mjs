// Check `frontmatter`: SKILL.md header with exactly name and description.
import { problem, KEBAB } from './util.mjs';

const CHECK = 'frontmatter';
const KEYS = ['name', 'description'];

function unquote(raw) {
  const m = /^(["'])(.*)\1$/.exec(raw);
  return m ? m[2] : raw;
}

function startKey(data, m, n, bad) {
  const [, key, raw] = m;
  if (Object.hasOwn(data, key)) bad(n, `duplicate key ${key}`);
  const folded = raw === '' || /^[>|][-+]?$/.test(raw);
  const entry = { line: n, folded, parts: folded ? [] : [unquote(raw)] };
  data[key] = entry;
  return entry;
}

function readKeys(body, first, bad) {
  const data = {};
  let cur = null;
  body.forEach((text, i) => {
    const n = first + i;
    const m = /^([A-Za-z_][\w-]*):[ \t]*(.*)$/.exec(text);
    if (m) cur = startKey(data, m, n, bad);
    else if (/^[ \t]+\S/.test(text) && cur && cur.folded) {
      cur.parts.push(text.trim());
    } else if (text.trim() !== '') {
      bad(n, `unexpected frontmatter line: ${text.trim()}`);
    }
  });
  return data;
}

export function parseFrontmatter(lines, file) {
  const problems = [];
  const bad = (n, m) => problems.push(problem(CHECK, file, n, m));
  const end = lines[0] === '---' ? lines.indexOf('---', 1) : -1;
  if (lines[0] !== '---') bad(1, 'file must begin with a --- line');
  else if (end < 0) bad(1, 'frontmatter has no closing --- line');
  if (end < 0) return { problems, data: {} };
  const raw = readKeys(lines.slice(1, end), 2, bad);
  const data = {};
  for (const [k, e] of Object.entries(raw)) {
    data[k] = { line: e.line, value: e.parts.join(' ').trim() };
  }
  return { problems, data };
}

function checkKeys(data, file) {
  const out = [];
  for (const [key, e] of Object.entries(data)) {
    if (!KEYS.includes(key)) {
      out.push(problem(CHECK, file, e.line, `unexpected key ${key}`));
    }
  }
  for (const key of KEYS) {
    if (!data[key]) out.push(problem(CHECK, file, 1, `missing key ${key}`));
  }
  return out;
}

function checkName(entry, id, file) {
  if (!entry) return [];
  const { value, line } = entry;
  const bad = (m) => problem(CHECK, file, line, m);
  const out = [];
  if (value !== id) out.push(bad(`name "${value}" must equal "${id}"`));
  if (!KEBAB.test(value)) out.push(bad('name must be lowercase kebab-case'));
  if (value.length > 64) out.push(bad('name is over 64 characters'));
  return out;
}

function checkDescription(entry, file) {
  if (!entry) return [];
  const { value, line } = entry;
  const bad = (m) => problem(CHECK, file, line, m);
  const out = [];
  if (value.length < 1) out.push(bad('description is empty'));
  if (value.length > 1024) {
    out.push(bad(`description is ${value.length} characters; limit 1024`));
  }
  if (/[<>]/.test(value)) out.push(bad('description contains < or >'));
  return out;
}

export function checkFrontmatter(ctx) {
  const file = ctx.show('SKILL.md');
  const skill = ctx.md.find((f) => f.rel === 'SKILL.md');
  if (!skill) return [problem(CHECK, file, null, 'SKILL.md is missing')];
  const { problems, data } = parseFrontmatter(skill.lines, file);
  return [
    ...problems,
    ...(Object.keys(data).length ? checkKeys(data, file) : []),
    ...checkName(data.name, ctx.id, file),
    ...checkDescription(data.description, file),
  ];
}
