// The lane-b section designs (LEDGER 4yk) in the browser, built as an
// order builds them: each renders, is not blank, moves with the scroll,
// stands still when less motion is asked for, and never runs by itself.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { scanText } from './check-ui-bans.mjs';
import { buildBlocks } from './fixtures/site-blocks.mjs';
import { launchQa } from './lib/site-qa.mjs';
import { serve } from './lib/site-qa-serve.mjs';
import { blockSection } from './lib/site-build/blocks/index.mjs';
import sectionB from './lib/site-build/blocks/section-b.mjs';
import { span } from './lib/site-build/blocks/hours-week.mjs';
import { parseCopy } from './lib/site-build/copy-parse.mjs';
import { SECTIONS } from './fixtures/site-blocks-copy.mjs';

const IDS = sectionB.map((b) => b.id);

/** What one design shows: its size, words, and the animations in it. */
function read(ids) {
  const all = document.getAnimations();
  return ids.map((id) => {
    const el = document.querySelector(`.blk-${id}`);
    // the section's own drawn rule is the page's, not the design's
    const own = all.filter((a) => el.contains(a.effect.target)
      && a.effect.target !== el);
    return { id, height: el.offsetHeight, words: el.innerText.length,
      moves: own.length, onItsOwn: own.filter((a) => a.timeline
        === document.timeline).map((a) => a.effect.getComputedTiming()
        .endTime).filter((ms) => ms > 5000).length };
  });
}

/** The faults of a reading; `still`: less motion was asked for. */
export function motionOf(rows, still) {
  return rows.flatMap((r) => [
    ...(r.height < 100 || r.words < 100 ? [`${r.id}: blank`] : []),
    ...(!still && !r.moves ? [`${r.id}: nothing moves`] : []),
    ...(still && r.moves ? [`${r.id}: moves when asked to be still`] : []),
    ...(r.onItsOwn ? [`${r.id}: runs on with no pause`] : [])]);
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'section-b-'));
const built = await buildBlocks(dir, { ids: IDS, harden: true });
const server = await serve(built.out);
const browser = await launchQa();
test.after(async () => {
  await browser.close();
  await server.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

async function opened(lang, more = {}) {
  const page = await browser.newPage({ viewport: { width: 1440,
    height: 900 }, ...more });
  await page.goto(`${server.origin}/${lang}/index.html`);
  return page;
}

test('there are at least 29 lane-b designs', () => {
  assert.ok(IDS.length >= 29, String(IDS.length));
  assert.equal(new Set(IDS).size, IDS.length);
});

for (const lang of ['en', 'ar']) {
  for (const still of [false, true]) {
    test(`${lang}: each design ${still ? 'stands still' : 'moves'}`,
      async () => {
        const page = await opened(lang, { reducedMotion: still ? 'reduce'
          : 'no-preference' });
        assert.deepEqual(motionOf(await page.evaluate(read, IDS), still),
          []);
        await page.close();
      });
  }
}

test('a planted loop, a still block and a blank one are all found',
  async () => {
    const page = await opened('en', { reducedMotion: 'no-preference' });
    await page.addStyleTag({ content: '.blk-price-fan *{animation:none'
      + '!important}.blk-faq-talk h3{animation:x 9s linear infinite'
      + '!important;animation-timeline:auto!important}'
      + '@keyframes x{to{opacity:.5}}.blk-close-stack{display:none}' });
    const found = motionOf(await page.evaluate(read, IDS), false).join();
    assert.match(found, /price-fan: nothing moves/);
    assert.match(found, /faq-talk: runs on with no pause/);
    assert.match(found, /close-stack: blank/);
    await page.close();
  });

test('the keyboard turns every chooser', async () => {
  const page = await opened('en');
  for (const [id, shown] of [['price-choose', '.bk-panels>div'],
    ['proof-spotlight', 'blockquote'], ['faq-turn', '.bk-leaf'],
    ['team-spines', '.bk-book p']]) {
    const seen = () => page.$$eval(`.blk-${id} ${shown}`, (l) => l.findIndex(
      (e) => e.checkVisibility({ visibilityProperty: true })));
    const before = await seen();
    await page.focus(`.blk-${id} input:checked`);
    await page.keyboard.press('ArrowDown');
    assert.notEqual(await seen(), before, id);
  }
  await page.focus('.blk-faq-drawers summary');
  await page.keyboard.press('Enter');
  assert.ok(await page.$('.blk-faq-drawers details[open]'));
  await page.focus('.blk-steps-track .bk-run');
  await page.close();
});

test('the stylesheets pass the UI bans, and a planted breach fails', () => {
  const dirOf = new URL('./lib/site-build/blocks/', import.meta.url);
  const scan = (css) => scanText('index.html', `<style>\n${css}\n</style>`);
  for (const id of [...IDS, 'common-b']) {
    const css = fs.readFileSync(new URL(`${id}.css`, dirOf), 'utf8');
    assert.deepEqual(scan(css).map((f) => `${id}: ${f.why}`), []);
  }
  assert.notDeepEqual(scan('.x{margin-left:6px}'), []);
});

test('a design that asks for action carries the page\'s own', () => {
  const acts = '<div class="acts"><a class="btn" href="/x">Go</a></div>';
  for (const b of sectionB.filter((x) => x.acts)) {
    const md = SECTIONS[b.id].en;
    const nodes = parseCopy(`# t\n\np\n\n${md}`).sections[0];
    const html = blockSection(b.id, nodes, { n: 1, lang: 'en', acts });
    assert.match(html, /class="btn" href="\/x"/, b.id);
  }
});

test('only two true times of one day are drawn on the week', () => {
  assert.deepEqual(span('9:00 to 18:30'), [9, 18.5]);
  assert.deepEqual(span('٩:00 to ١٨:00'), [9, 18]);
  for (const t of ['Closed', '18:00 to 2:00', '9:00', '9:00 to 25:00']) {
    assert.equal(span(t), null, t);
  }
});
