// What a visitor can see of a built folder, asked of the pages themselves:
// each page is opened in the browser at a laptop's and a phone's width,
// motion off and fonts loaded, and its link targets, films and picture are
// taken, and a picture of each thing a pointer, a key or an opening brings
// up; at 900 px and in the dark, its picture at rest. Twice: a build whose
// two takes differ, or a page that will not open, "cannot say". One build
// against another is 'unchanged' (the same code, page-seen-code.mjs),
// 'changed' (something seen or a link differs) or 'code' (the code differs
// and nothing measured shows).
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launchQuiet, STEADY }
  from '../../packages/site-look/src/quiet-build.mjs';
import { fileFor, serve } from './site-qa-serve.mjs';
import { pictureAtRest } from './page-at-rest.mjs';
import { readPage } from './page-seen-read.mjs';
import { codeOf, otherwise } from './page-seen-code.mjs';
import { looked } from './page-seen-retry.mjs';
import { stillness } from './page-still.mjs';
import { LISTENED, statesOf } from './page-seen-states.mjs';
import { keepLook, keptLook } from './page-seen-shelf.mjs';
import { whereDiffers } from './page-seen-where.mjs';

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');
export const SIZES = [{ width: 1440, height: 900 },
  { width: 390, height: 844 },
  // at rest only: a tablet's width, and the dark scheme
  { width: 900, height: 900, name: '900', rest: true },
  { width: 1440, height: 900, name: 'dark', scheme: 'dark', rest: true }];
// views looked at side by side, each in its own context of one browser
const LANES = 4;
const DAY = new Date('2026-01-01T08:00:00Z');
// and letters placed one by one, so an invisible mark between two of them
// does not move the next by a part of a pixel
// animations are ended or set aside one by one (page-still.mjs)
const STILL = '*,*::before,*::after{'
  + 'transition:none!important;caret-color:transparent!important;'
  + 'font-kerning:none!important;font-variant-ligatures:none!important;'
  + 'text-rendering:geometricprecision!important}'
  + 'html,body{scroll-behavior:auto!important}';
// the same numbers on every take, so a shuffled list is not a change
const DICE = () => {
  let s = 7;
  Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
};

const pagesIn = (dir) => fs.readdirSync(dir, { recursive: true })
  .map((f) => String(f).split(path.sep).join('/'))
  .filter((f) => /\.html?$/i.test(f)).sort();

// files a computer leaves behind, which no visitor is given
const JUNK = /(^|\/)(\.DS_Store|Thumbs\.db)$/;
/** One print of every file a visitor can be given. */
const filesOf = (dir) => sha(JSON.stringify(fs.readdirSync(dir,
  { recursive: true }).map((f) => String(f).split(path.sep).join('/'))
  .filter((f) => !JUNK.test(f) && fs.statSync(path.join(dir, f)).isFile())
  .sort().map((f) => [f, sha(fs.readFileSync(path.join(dir, f)))])));

/** A page of this build alone: nothing from elsewhere is fetched. */
async function opened(browser, origin, { width, height, scheme }, still) {
  const context = await browser.newContext({ viewport: { width, height },
    reducedMotion: 'reduce', deviceScaleFactor: 1,
    ...(scheme && { colorScheme: scheme }) });
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(origin)) return still.route(route);
    return url.startsWith('data:') ? route.continue() : route.abort();
  });
  await context.addInitScript(DICE);
  await context.addInitScript(LISTENED);
  const page = await context.newPage();
  const busy = new Set();
  page.on('request', (r) => busy.add(r));
  for (const end of ['requestfinished', 'requestfailed']) {
    page.on(end, (r) => busy.delete(r));
  }
  // stopped: time moves only by the steps taken here, never by how long
  // the machine took
  await page.clock.install({ time: new Date(DAY - 1000) });
  await page.clock.pauseAt(DAY);
  return { context, page, busy };
}

/** Waits for what the page is still loading, then has the browser draw
 * twice, which is when it tells the page what scrolled and came in view. */
async function quiet({ page, busy }) {
  const draw = () => page.screenshot({ clip: { x: 0, y: 0, width: 1,
    height: 1 } });
  for (let n = 0; n < 100; n += 1) {
    await draw();
    await draw();
    if (!busy.size) return;
    await page.waitForTimeout(60);
  }
}

/** The browser tells the page of a scroll in its own time, so that is
 * given before the clock is moved. */
async function scrolled(at, to, ms) {
  await at.page.evaluate((y) => window.scrollTo(0, y), to);
  await quiet(at);
  await at.page.clock.runFor(ms);
}

/** The picture is taken at the same moment of the page's own time, mid
 * frame, whatever its clock drifted by on a busy machine. */
async function atRest(at) {
  const { page } = at;
  await quiet(at);
  const now = await page.evaluate(() => performance.now());
  const end = Math.ceil((now + 625) / 4000) * 4000 + 8;
  await page.clock.runFor(Math.round(end - now));
}

/** Every part scrolled past, so what appears on scroll has appeared. */
async function settled(at) {
  const { page } = at;
  await page.addStyleTag({ content: STILL });
  // every picture now, not when the machine happens to come to it
  await page.evaluate(() => {
    for (const i of document.images) i.loading = 'eager';
  });
  await quiet(at);
  const height = () => page.evaluate(() =>
    document.documentElement.scrollHeight);
  const step = page.viewportSize().height;
  for (let y = 0; y < Math.min(await height(), 40000); y += step) {
    await scrolled(at, y, 250);
  }
  await scrolled(at, 0, 2000);
  await page.evaluate(async () => {
    for (const v of document.querySelectorAll('video')) {
      v.pause();
      v.currentTime = 0;
    }
    await Promise.all([...document.images].map((i) => i.decode()
      .catch(() => {})));
    await document.fonts.ready;
  });
  await atRest(at);
}

// a page that only sends the visitor on shows where to, and the page there
// is looked at as itself
const ONWARD = new RegExp('<meta[^>]+http-equiv=["\\x27]?refresh'
  + '["\\x27]?[^>]+content=["\\x27]\\s*0\\s*;\\s*url=([^"\\x27]+)', 'i');

async function take({ browser, site, dir, shots }, name, size) {
  const onward = ONWARD.exec(fs.readFileSync(path.join(dir, name), 'utf8'));
  if (onward) {
    return { words: sha(`on to ${onward[1].trim()}`), picture: '',
      states: [], unshown: [] };
  }
  const still = stillness(dir);
  const at = await opened(browser, site.origin, size, still);
  const { context, page } = at;
  try {
    const url = `${site.origin}/${encodeURI(name)}`;
    const got = await page.goto(url, { waitUntil: 'load' });
    if (got?.status() !== 200) throw new Error(`${name} did not open`);
    await settled(at);
    const read = await page.evaluate(readPage);
    const films = read.films.map((u) => {
      if (!u.startsWith(site.origin)) return u;
      const f = fileFor(dir, new URL(u).pathname);
      return f ? sha(fs.readFileSync(f)) : u.slice(site.origin.length);
    });
    const shot = path.join(shots,
      `${name.replaceAll('/', '_')}-${size.name ?? size.width}.png`);
    const mask = await still.freeze(page);
    const rest = sha(await pictureAtRest(page, () => page.screenshot({
      fullPage: true, animations: 'disabled', path: shot, mask })));
    const states = size.rest ? { found: [] }
      : await statesOf({ page, quiet: () => quiet(at) },
        (n) => shot.replace(/png$/, `state${n}.png`));
    // what was asked of elsewhere and refused shows, or not, in the pictures
    const by = await still.sources(page);
    return { words: sha(JSON.stringify([read.words, films, by])),
    picture: rest, shot,
    states: states.found.filter((x) => x.hash), over: states.over,
    untried: states.untried,
      unshown: read.unshown };
  } finally {
    // a view already taken stands even where its context will not close
    await context.close().catch(() => undefined);
  }
}

/** One take of every page at every width: { "page@width": … }. */
const differs = (a, b) => ['words', 'picture']
  .find((x) => a[x] !== b[x]);
const keyOf = (name, size) => `${name}@${size.name ?? size.width}`;

async function takeAll(at, pages, lanes, taking) {
  const jobs = pages.flatMap((name) => SIZES.map((size) => ({ name, size })));
  const got = [];
  let next = 0;
  const one = async (i) => taking(take, at, jobs[i].name, jobs[i].size);
  const dropped = [];
  const lane = async () => {
    while (next < jobs.length) {
      const i = next++;
      // a capture lost under the load of the others is not the page's fault
      got[i] = await one(i).catch(() => { dropped.push(i); });
    }
  };
  await Promise.all(Array.from({ length: lanes }, lane));
  // again alone, once: what fails with nothing else running cannot be said
  for (const i of dropped) got[i] = await one(i);
  return Object.fromEntries(jobs.map((j, i) =>
    [keyOf(j.name, j.size), got[i]]));
}

/** A view whose two takes differ may only have moved under the load of the
 * others: it is looked at again alone, with nothing else running, and two
 * of up to three takes there must be equal. Why it still cannot be told,
 * else undefined, with the equal takes put in `one` and `two`. */
async function settledAlone(at, pages, { one, two }, taking) {
  for (const name of pages) {
    for (const size of SIZES) {
      const k = keyOf(name, size);
      if (!differs(one[k], two[k])) continue;
      one[k] = await taking(take, at(), name, size);
      two[k] = await taking(take, at(), name, size);
      const what = differs(one[k], two[k]);
      if (!what) continue;
      const third = await taking(take, at(), name, size);
      if (!differs(one[k], third)) two[k] = third;
      else if (!differs(two[k], third)) one[k] = third;
      if (!differs(one[k], two[k])) continue;
      const where = what === 'picture'
        ? await whereDiffers(at().browser, one[k].shot, two[k].shot) : '';
      return `two takes of the same build differ: ${k} (${what})${where}`;
    }
  }
  return undefined;
}

/** One view from its two takes: a state counts only where both found it
 * showing the same, for one that shifts says nothing either way. */
const agreed = (a, b) => {
  const twice = new Set(b.states.map((x) => x.hash));
  const states = a.states.filter((x) => twice.has(x.hash));
  return { ...a, states, picture: sha(JSON.stringify([a.picture,
    ...[...new Set(states.map((x) => x.hash))].sort()])) };
};

const marks = (all) => Object.entries(all)
  .map(([k, v]) => [k, v.words, v.picture]);

/** { mark, files, views, unshown } of the folder: the mark of what shows,
 * the print of what is served, and each view's pictures on disk. `unshown`
 * names what no picture holds, for the judge. { cannot: why } where no
 * honest answer can be given. `keep`: a folder where looks are kept;
 * `taking`: a test's hand on each take. */
export async function seenOf(dir, { keep, lanes = LANES,
  taking = (take, ...a) => take(...a) } = {}) {
  if (!fs.existsSync(dir)) return { cannot: 'the build is not on disk' };
  const root = path.resolve(dir);
  const pages = pagesIn(root);
  if (!pages.length) return { cannot: 'the build holds no page' };
  const files = filesOf(root);
  const had = keep && keptLook(keep, files);
  if (had) return had;
  const site = await serve(root);
  try {
    return await looked(() => lookOnce(
      { site, root, pages, files, keep, lanes, taking }));
  } finally {
    await site.close();
  }
}

/** One browser's look at every page: the look, or { cannot }. */
async function lookOnce({ site, root, pages, files, keep, lanes, taking }) {
  let browser;
  try {
    const { chromium } = await import('playwright');
    browser = await launchQuiet(chromium, { args: STEADY }).catch((e) => {
      // tried three times already: no new look asks for it again
      throw Object.assign(e, { unopened: true });
    });
    const at = () => ({ browser, site, dir: root,
      shots: fs.mkdtempSync(path.join(os.tmpdir(), 'seen-shots-')) });
    const one = await takeAll(at(), pages, lanes, taking);
    const two = await takeAll(at(), pages, lanes, taking);
    const why = await settledAlone(at, pages, { one, two }, taking);
    if (why) return { cannot: why };
    const views = Object.fromEntries(Object.keys(one)
      .map((k) => [k, agreed(one[k], two[k])]));
    const unshown = [...new Set(Object.values(views)
      .flatMap((v) => v.unshown))].sort();
    const look = { mark: sha(JSON.stringify(marks(views))), files, views,
      code: codeOf(root), unshown };
    // a part of a page nobody can be shown is no pass
    const over = Object.keys(views).find((k) => views[k].over);
    if (over) return { ...look, cannot: `${over} holds ${views[over].over}` };
    return keep ? keepLook(keep, look) : look;
  } finally {
    // a browser already gone has nothing to close
    await browser?.close().catch(() => undefined);
  }
}

/** 'unchanged', 'changed', 'code' (the code differs and nothing measured
 * shows) or 'cannot' (no look), from one build's to the other's. */
export function seenVerdict(was, now) {
  if (was.cannot || now.cannot) return 'cannot';
  if (was.files && was.files === now.files) return 'unchanged';
  if (was.mark !== now.mark) return 'changed';
  // words someone reads, or a file a browser shows, changed unseen
  if (was.code && otherwise(was.code.text, now.code.text)) return 'changed';
  return was.code && was.code.print === now.code.print ? 'unchanged' : 'code';
}

/** The views added, removed and changed from one build to the other. */
export function seenDiff(was, now) {
  const [a, b] = [was.views, now.views];
  const differs = (k) => [a[k].words !== b[k].words && 'words',
    a[k].picture !== b[k].picture && 'picture'].filter(Boolean);
  return { added: Object.keys(b).filter((k) => !(k in a)),
    removed: Object.keys(a).filter((k) => !(k in b)),
    changed: Object.keys(b).filter((k) => k in a && differs(k).length)
      .map((k) => `${k} (${differs(k).join(' and ')})`) };
}
