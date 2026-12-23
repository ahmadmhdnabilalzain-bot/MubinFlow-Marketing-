// The lane-a section designs in a real browser: each shows its words,
// moves as the page is read, and stands still when less motion is asked.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { buildBlocks } from './fixtures/site-blocks.mjs';
import { GROUPS } from './fixtures/site-blocks-copy-a.mjs';

// CI's quick job has no browser: skip the browser tests there.
const chromium = (() => {
  try { return createRequire(import.meta.url)('playwright').chromium; }
  catch { return null; }
})();
const it = chromium ? test : test.skip;
const IDS = Object.values(GROUPS).flat();

/** What a visitor gets of one design: its words, size and movements. */
const seen = (id) => {
  const s = document.querySelector(`.blk-${id}`);
  return { words: s.innerText.trim().length, height: s.offsetHeight,
    // the section's own entrance is every section's: it does not count
    moves: s.getAnimations({ subtree: true })
      .filter((a) => a.effect.target !== s).length };
};
const faults = (id, on, still) => [
  on.words > 100 && on.height > 200 ? null : `${id}: blank`,
  on.moves ? null : `${id}: does not move`,
  still.moves ? `${id}: moves with less motion asked` : null,
].filter(Boolean);

async function look(browser, url, reducedMotion) {
  const page = await browser.newPage({ reducedMotion,
    viewport: { width: 1440, height: 900 } });
  await page.goto(url);
  return page;
}

it('every lane-a design is seen, moves and can stand still', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'blocks-a-'));
  const r = await buildBlocks(dir, { ids: IDS });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  const url = pathToFileURL(path.join(r.out, 'en/index.html')).href;
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const on = await look(browser, url, 'no-preference');
    const still = await look(browser, url, 'reduce');
    const out = [];
    for (const id of IDS) {
      out.push(...faults(id, await on.evaluate(seen, id),
        await still.evaluate(seen, id)));
    }
    assert.deepEqual(out, []);
    // planted: a design whose movement is taken away is caught
    await on.addStyleTag({ content: '.blk-deck *{animation:none!important}' });
    const dead = await on.evaluate(seen, 'deck');
    assert.match(faults('deck', dead, { moves: 0 }).join(), /does not move/);
  } finally {
    await browser.close();
  }
});
