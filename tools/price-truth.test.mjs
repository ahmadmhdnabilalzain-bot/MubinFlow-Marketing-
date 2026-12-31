// LEDGER 4ml: no price is ever cost times a number. Prices are the
// owner's fixed table and outside talent at their price plus 20%. This
// guard fails when code exports a price multiplier or computes a price
// from cost times a constant, and when a pack, agent, org or eval file
// tells an agent that the price is cost times a number.
import test from 'node:test';
import { ledgerQuote } from './lib/ledger-quote.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Code where the word "multiplier" can only mean a price multiplier.
// (Studio fonts, edit grading and the like use it for other things.)
const PRICE_CODE = ['packages/engine/src/marketing', 'packages/marketing/src',
  'packages/host-prod/src', 'packages/pilot/src', 'packages/signup/src',
  'packages/spec-cost/src', 'packages/social-chain/src'];
const PRICE_CONTRACT = /^packages\/contract\/src\/marketing/;
const CODE_ROOTS = ['packages', 'tools', 'skills'];
const TEXT_ROOTS = ['skills', 'agents', 'org', 'evals', 'docs/standards',
  'docs/plan'];
const SKIP_DIRS = new Set(['node_modules', 'dist', '.next', 'external']);
// Words about a provider's own multipliers (cache, batch) are not ours.
const TEXT_ALLOW = [/ai-model-pricing-rules\.md$/,
  /costing\/tools\.md$/, /sources\.md$/, /org\/ledger-map\//];

function walk(dir, ext, out = []) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return out;
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) walk(rel, ext, out);
    } else if (ext.test(e.name)) out.push(rel);
  }
  return out;
}

// ---- code rules -------------------------------------------------------
const EXPORT_MULT = new RegExp('export\\s+(?:const|let|var|function|type|'
  + 'interface)\\s+\\w*(?:multipl|markup)\\w*', 'i');
const WORD_MULT = /multiplier/i;
const COST_TIMES = new RegExp(
  '\\b(?:cost|api|micros|usd|aed)\\w*\\s*\\*\\s*(?:5|20|five|twenty)\\b'
  + '|\\b(?:5|20)\\s*\\*\\s*\\w*(?:api|micros|fils|sheet)\\w*'
  + '|\\b(?:cost|total)\\w*\\s*\\*\\s*(?:MULTIPLE|MULTIPLIER|MARKUP|FACTOR)\\b'
  + '|\\bceil\\([^)]*\\*\\s*(?:5|MULTIPLE|MARKUP)\\b', 'i');

export function codeProblems(rel, text) {
  const out = [];
  const priceCode = PRICE_CODE.some((d) => rel.startsWith(d))
    || PRICE_CONTRACT.test(rel);
  text.split('\n').forEach((line, i) => {
    const where = `${rel}:${i + 1}`;
    if (priceCode && EXPORT_MULT.test(line)) {
      out.push(`${where}: exports a price multiplier`);
    }
    if (priceCode && WORD_MULT.test(line)) {
      out.push(`${where}: a price multiplier is named`);
    }
    if (COST_TIMES.test(line)) {
      out.push(`${where}: a price is computed from cost times a constant`);
    }
  });
  return out;
}

// ---- text rules -------------------------------------------------------
const OP = '(?:x|×|times|multiplied by)';
const NUM = '(?:5|five|20|twenty)';
const TEXT_RULES = [
  [new RegExp('\\b(?:cost|sheet|api|estimate|total)(?: total)? ?'
    + `${OP} ?${NUM}\\b`, 'i'), 'the price is cost times a number'],
  [new RegExp('\\b(?:price|priced|pricing|fee)\\b[^.\\n|]{0,40}\\b'
    + `${OP} ?${NUM}\\b`, 'i'), 'the price is a multiple'],
  [new RegExp(`\\b${NUM} times (?:the )?(?:api cost|sheet|cost sheet|`
    + 'total cost)', 'i'), 'the price is a multiple of the sheet'],
  [/price multiplier|cost-plus[^.\n]{0,30}multipl/i,
    'a price multiplier is named as a rule'],
  [/the multiplier (?:stays|is fixed)/i,
    'a price multiplier is named as a rule'],
  [/\bat x ?(?:5|20)\b|\bx ?(?:5|20) (?:rule|price)\b/i,
    'the x 5 or x 20 rule'],
];
// Counts and sizes that share the shape: 4x5 crops, "20 x 20" and so on.
const TEXT_IGNORE = [/\b\d+ ?x ?\d+\b/,
  /per-model|cache|batch|hit multiplier/i];

export function textProblems(rel, text) {
  if (TEXT_ALLOW.some((r) => r.test(rel))) return [];
  const out = [];
  text.split('\n').forEach((line, i) => {
    for (const [re, why] of TEXT_RULES) {
      if (!re.test(line) || ledgerQuote(rel, line)) continue;
      const bare = line.replace(/\b\d[\d,.]* ?[x×] ?\d[\d,.]*\b/g, '');
      if (TEXT_IGNORE.some((g) => g.test(line)) && !re.test(bare)) continue;
      out.push(`${rel}:${i + 1}: ${why}: ${line.trim().slice(0, 70)}`);
    }
  });
  return out;
}

function realProblems() {
  const out = [];
  for (const r of CODE_ROOTS) {
    for (const f of walk(r, /\.(ts|tsx|mjs)$/)) {
      if (/\.test\.|\/tests\/|\/test\/|\.d\.ts$/.test(f)) continue;
      if (f === 'tools/price-truth.test.mjs') continue;
      out.push(...codeProblems(f, fs.readFileSync(path.join(root, f), 'utf8')));
    }
  }
  for (const r of TEXT_ROOTS) {
    for (const f of walk(r, /\.(md|json)$/)) {
      out.push(...textProblems(f, fs.readFileSync(path.join(root, f), 'utf8')));
    }
  }
  return out;
}

test('no code exports a price multiplier or prices from cost x n (4ml)',
  () => {
    const bad = realProblems().filter((p) => !p.includes(': the price is')
      && !p.includes(': a price multiplier is named as')
      && !p.includes('the x 5 or x 20'));
    assert.deepEqual(bad, []);
  });

test('no pack, agent, org or eval text says the price is cost x n (4ml)',
  () => {
    const bad = realProblems().filter((p) => p.includes(': the price is')
      || p.includes(': a price multiplier is named as')
      || p.includes('the x 5 or x 20'));
    assert.deepEqual(bad, []);
  });

test('planted: an exported multiplier fails the code guard', () => {
  const p = codeProblems('packages/engine/src/marketing/proposal-price.ts',
    'export const MARKETING_PROPOSAL_MULTIPLIER = 5;\n');
  assert.ok(p.length >= 1);
  assert.match(p[0], /exports a price multiplier/);
});

test('planted: a price computed from cost x a constant fails', () => {
  for (const line of ['const price = costFils * 5;',
    'const priceFils = micros * 20;', 'const p = 5 * apiCostMicros;',
    'const price = totalFils * MARKUP;',
    'return Math.ceil(aed * 5 / 10) * 10;']) {
    assert.ok(codeProblems('packages/engine/src/x.ts', line).length,
      line);
  }
  assert.deepEqual(codeProblems('packages/engine/src/x.ts',
    'const area = width * 5;'), []);
});


test('planted: a settings field named multiplier fails in price code', () => {
  assert.ok(codeProblems('packages/contract/src/marketing-product-x.ts',
    'multiplier: z.number().int().min(1).default(5),').length);
  assert.deepEqual(codeProblems('packages/studio/src/fonts.ts',
    'const multiplier = 2;'), []);
});

test('planted: text that prices by cost times a number fails', () => {
  for (const line of ['Price is the cost sheet x 5, rounded up to AED 10.',
    'The price is the sheet times five.', 'Price = AED total × 5',
    'campaign work is cost x 20', 'priced at x 5 and paid first',
    'five times the API cost is the price', 'the multiplier stays 5',
    'a price multiplier of five']) {
    assert.ok(textProblems('skills/x/y.md', line).length, line);
  }
});

test('text about sizes and the fixed table passes', () => {
  for (const line of ['A 4x5 crop of the 1x1 master.',
    'The price is the owner\'s fixed price (4hj, 4ho, 4hq).',
    'Outside talent is their price plus 20% (4hp).',
    'no price: the owner sets it', '12 x 5 = 60 rows of stills',
    'Cached reads use the cache multiplier of the model']) {
    assert.deepEqual(textProblems('skills/x/y.md', line), [], line);
  }
});

test('planted: in the register only the ledger\'s own words are a quote',
  () => {
    const own = '"animated. Every call is priced and summed, then x 5. ",';
    assert.deepEqual(textProblems('org/rules-register.json', own), []);
    for (const [file, line] of [
      ['org/rules-register.json', '"The price is the sheet x 5 for all.",'],
      ['org/prices-note.json', own]]) {
      assert.equal(textProblems(file, line).length > 0, true, line);
    }
  });
