// Every stand-in card reads as a pair in both languages: a journey that
// picks any of them must not be refused at the page's words.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { standInAsk } from './lib/cards-standin.mjs';
import { ownOrder, MODELS } from './lib/cards-test-kit.mjs';

const { marketingBilingualFaults } = await import(
  '../packages/arabic-gate/src/index.ts');
const LENSES = ['product-led', 'sector-led', 'brand-led'];

const cards = async (lens) => JSON.parse((await standInAsk(ownOrder())({
  model: MODELS.sonnet, task: `## Your lens: ${lens}`, system: '' }))
  .text).cards;

test('each stand-in card passes the pair check, headline and lead',
  async () => {
    const all = (await Promise.all(LENSES.map(cards))).flat();
    assert.ok(all.length >= 9, `${all.length} cards`);
    const found = all.flatMap((c, i) => ['headline', 'lead'].flatMap((f) =>
      // a slot mark is filled with its name before anyone reads it
      marketingBilingualFaults({ id: `${i}.${f}`,
        en: c[f].replace(/\{[^}]+\}/g, ''), ar: c[`${f}Ar`] ?? '' })));
    assert.deepEqual(found.map((x) => `${x.line} ${x.excerpt}`), []);
    assert.ok(all.some((c) => /UAE/.test(c.headline)));
  });
