// Checks a site picture plan before the lead or the owner sees it.
// Usage: node tools/check-picture-plan.mjs <plan.md>
// Prints each finding as "line N: reason" and exits 1, or "plan ok".
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ADAPTER = new URL(
  '../packages/media-gen/src/google-current-rules.ts', import.meta.url);
const NEGATIVE = /\b(?:no|not|without)\b|-free\b/gi;
const NEGATION = /\b(?:no|not|without|never)\b|-free\b/i;
const IN_ART = new RegExp('\\b(?:people|person|persons|man|men|woman|'
  + 'women|humans?|crowd|lettering|letters?|text|words?|typography|caption|'
  + 'headline|logos?|wordmark|numerals?)\\b', 'i');
const SIZE = /(\d{3,5})\s*(?:x|by|×)\s*(\d{3,5})/g;
const MAX_NEGATIVES = 2;

/** The ratio table of the adapter, read from its source file. */
export function readRatios(source) {
  const re = /"(\d+:\d+)":\s*\[\s*"(\d+x\d+)",\s*"(\d+x\d+)",\s*"(\d+x\d+)"/g;
  const table = {};
  for (const m of source.matchAll(re)) table[m[1]] = m.slice(2, 5);
  if (!Object.keys(table).length) {
    throw new Error('no ratio table found in the adapter source');
  }
  return table;
}

const dims = (s) => s.split('x').map(Number);

/** Same rule as pickNb3Size: the smallest of 1K, 2K, 4K that holds it. */
export function pickSize(table, w, h) {
  for (const sizes of Object.values(table)) {
    const [bw, bh] = dims(sizes[0]);
    if (Math.abs(bw / bh - w / h) > 0.01 * (bw / bh)) continue;
    for (const s of sizes) {
      const [sw, sh] = dims(s);
      if (sw >= w && sh >= h) return s;
    }
  }
  return null;
}

/** Prompts: quoted blocks, and the last cell of each table row. */
export function findPrompts(lines) {
  const out = [];
  let quote = null;
  let row = null;
  const flush = () => {
    if (quote) out.push({ line: quote.line, text: quote.parts.join(' ') });
    if (row) out.push(rowPrompt(row));
    quote = null; row = null;
  };
  lines.forEach((raw, i) => {
    const t = raw.trim();
    if (t.startsWith('>')) {
      if (row) flush();
      if (!quote) quote = { line: i + 1, parts: [] };
      quote.parts.push(t.replace(/^>\s?/, ''));
    } else if (t.startsWith('|')) {
      flush(); row = { line: i + 1, parts: [t] };
    } else if (row && t) row.parts.push(t);
    else flush();
  });
  flush();
  return out.filter((p) => p && p.text);
}

function rowPrompt(row) {
  const joined = row.parts.join(' ');
  if (/^\|[\s|:-]+\|?$/.test(joined)) return null;
  const cells = joined.split(/\s\|\s/);
  const last = cells.length > 2 ? cells.at(-1).replace(/\s*\|$/, '') : '';
  return { line: row.line, text: last };
}

function checkSizes(lines, table, findings) {
  lines.forEach((l, i) => {
    for (const m of l.matchAll(SIZE)) {
      if (!pickSize(table, Number(m[1]), Number(m[2]))) {
        findings.push({ line: i + 1, why: `size ${m[1]}x${m[2]} is not `
          + 'held by any ratio of the adapter' });
      }
    }
  });
}

function checkPrompt(p, findings) {
  const n = (p.text.match(NEGATIVE) || []).length;
  if (n > MAX_NEGATIVES) {
    findings.push({ line: p.line, why: `prompt holds ${n} negative `
      + `phrases, at most ${MAX_NEGATIVES}: word it positively` });
  }
  for (const s of p.text.split(/(?<=[.!?])\s+/)) {
    const hit = !NEGATION.test(s) && s.match(IN_ART);
    if (hit) {
      findings.push({ line: p.line, why: `prompt asks for "${hit[0]}" `
        + 'inside the art' });
    }
  }
}

function checkCap(text, findings) {
  const cap = text.match(/cap of (\d+)/i);
  const total = text.match(/total at most (\d+)/i);
  if (!cap || !total) {
    findings.push({ line: 1, why: 'the plan must state a cap '
      + '("cap of N") and a total ("Total at most N")' });
  } else if (Number(total[1]) > Number(cap[1])) {
    const at = text.slice(0, total.index).split('\n').length;
    findings.push({ line: at, why: `counted calls ${total[1]} exceed `
      + `the cap of ${cap[1]}` });
  }
}

/** All findings of a plan, as { line, why }. */
export function checkPlan(text, table) {
  const lines = text.split('\n');
  const findings = [];
  if (!/nano banana 3/i.test(text)) {
    findings.push({ line: 1, why: 'the plan does not name Nano Banana 3; '
      + 'no size table is known for any other model' });
  } else checkSizes(lines, table, findings);
  for (const p of findPrompts(lines)) checkPrompt(p, findings);
  checkCap(text, findings);
  return findings.sort((a, b) => a.line - b.line);
}

/** The adapter's ratio table, read from its source file. */
export const adapterRatios = () =>
  readRatios(fs.readFileSync(ADAPTER, 'utf8'));

/** Findings for one asset of a generation plan, as the route reads it:
 * its model, its `size` setting and its prompt (LEDGER 4jy). */
export function checkAsset({ model, size, prompt }, table) {
  const findings = [];
  if (!/nano[ -]banana[ -]3/i.test(model)) {
    findings.push({ line: 1, why: `model "${model}" is not Nano Banana 3; `
      + 'no size table is known for any other model' });
  } else if (!size) {
    findings.push({ line: 1, why: 'the asset states no size' });
  } else checkSizes([size], table, findings);
  checkPrompt({ line: 1, text: prompt }, findings);
  return findings;
}

function main(file) {
  if (!file) throw new Error('usage: check-picture-plan.mjs <plan.md>');
  const table = adapterRatios();
  const findings = checkPlan(fs.readFileSync(file, 'utf8'), table);
  for (const f of findings) console.log(`${file}: line ${f.line}: ${f.why}`);
  if (findings.length) process.exit(1);
  console.log('plan ok');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { main(process.argv[2]); } catch (e) {
    console.error(e.message); process.exit(1);
  }
}
