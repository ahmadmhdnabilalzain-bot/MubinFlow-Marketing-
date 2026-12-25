// The picture read of the site QA: the fold is measured from the top of
// the page, whatever scrolled it before (a pinned picture moves with the
// scroll and would otherwise read as far below the first screen).
import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright';
import { readPictures } from './lib/site-qa-read.mjs';
import { pictureFaults } from './lib/site-qa-more.mjs';

const DOT = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const PAGE = '<body style="margin:0"><div style="height:4000px">'
  + '<div style="position:sticky;top:0;height:300px">'
  + `<img src="${DOT}" width="200" height="200" alt="" `
  + 'fetchpriority="high"></div></div></body>';

test('a pinned picture is read from the top of the page', async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 800,
      height: 600 } });
    await page.setContent(PAGE);
    await page.evaluate(() => scrollTo(0, 3000));
    const [seen] = await page.evaluate(readPictures);
    assert.ok(seen.top < seen.fold, `top ${seen.top}`);
    assert.deepEqual(pictureFaults([{ ...seen, src: 'a.gif' }]), []);
  } finally { await browser.close(); }
});

// a product page's opening picture is the page's first paint: on a
// sideways phone the words push it down, and it still loads at once
const OPENING = '<body style="margin:0"><section class="pp-hero">'
  + '<div style="height:900px">words</div>'
  + `<img src="${DOT}" width="200" height="200" alt="" `
  + 'fetchpriority="high"></section></body>';

test('a product page\'s opening picture is not asked to wait', async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 844,
      height: 390 } });
    await page.setContent(OPENING);
    const [seen] = await page.evaluate(readPictures);
    assert.ok(seen.top >= seen.fold * 1.2, `top ${seen.top}`);
    assert.deepEqual(pictureFaults([{ ...seen, src: 'a.gif' }]), []);
  } finally { await browser.close(); }
});
