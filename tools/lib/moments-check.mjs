// The built page is tried for the four moments the build's own record
// names (LEDGER 5cd): wait for arrival, move the pointer, hover, press,
// and compare before and after, on a desk, on a phone and with reduced
// motion. A moment that shows no change is named and sent back.
import path from 'node:path';
import { launchQa } from './site-qa.mjs';
import { serve } from './site-qa-serve.mjs';
import { diff } from './interaction-check.mjs';
import { NAMES } from './opening-moments.mjs';

const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true,
  isMobile: true };
const STILL = { ...DESK, reducedMotion: 'reduce' };
const SEEN = 0.001;
const WAIT = 900;

const TARGET = 'a[href]:visible, button:visible, [tabindex="0"]:visible';
const shot = (page) => page.screenshot();
const later = async (page, ms = WAIT) => {
  await page.waitForTimeout(ms);
  return shot(page);
};
const changed = async (a, b) => (await diff(a, b)) > SEEN;

async function arrival(page) {
  const first = await shot(page);
  return changed(first, await later(page, 2000));
}

/** The act judged only on a page at rest; else it cannot be told. */
async function acted(page, act, clip) {
  const look = () => page.screenshot(clip ? { clip } : {});
  await page.waitForTimeout(2500);
  const one = await look();
  await page.waitForTimeout(WAIT);
  const two = await look();
  if (await changed(one, two)) return 'unrested';
  await act();
  await page.waitForTimeout(WAIT);
  return changed(two, await look());
}

/** A hover is judged on the control alone, so that a picture which
 * only follows the pointer is no answer. */
async function control(page) {
  const b = await page.locator(TARGET).first().boundingBox();
  return { x: Math.max(0, b.x - 6), y: Math.max(0, b.y - 6),
    width: b.width + 12, height: b.height + 12 };
}

const middle = async (page) => {
  const box = await page.locator(TARGET).first().boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const DESK_ACTS = {
  pointer: (page) => async () => {
    await page.mouse.move(300, 400);
    await page.mouse.move(1140, 520, { steps: 10 });
  },
  'hover-focus': (page) => async () => {
    const c = await middle(page);
    await page.mouse.move(c.x, c.y);
  },
  press: (page) => async () => {
    const c = await middle(page);
    await page.mouse.click(c.x, c.y);
  },
};
const PHONE_ACTS = {
  'hover-focus': (page) => () => page.keyboard.press('Tab'),
  press: (page) => async () => {
    const c = await middle(page);
    await page.touchscreen.tap(c.x, c.y);
  },
};

async function onPage(browser, url, options, run) {
  const context = await browser.newContext(options);
  try {
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'load' });
    return await run(page);
  } finally {
    await context.close();
  }
}

const said = (id, where, got) => (got === true ? []
  : [`moments: the "${NAMES[id]}" moment ${got === 'unrested'
    ? 'cannot be told: the page never rests'
    : 'shows no visible change'}${where}`]);

async function tried(browser, url, moments) {
  const out = [];
  const moves = (id) => moments[id] && moments[id].nothing !== true;
  if (moves('arrival')) {
    out.push(...said('arrival', '', await onPage(browser, url, DESK,
      arrival)), ...said('arrival', ' on a phone', await onPage(browser, url,
      PHONE, arrival)));
  }
  // under reduced motion nothing moves by itself
  if (await onPage(browser, url, STILL, arrival)) {
    out.push('moments: the page still moves on arrival with reduced motion');
  }
  for (const [acts, options, where] of [[DESK_ACTS, DESK, ''],
    [PHONE_ACTS, PHONE, ' on a phone'], [{ press: DESK_ACTS.press }, STILL,
      ' with reduced motion']]) {
    for (const [id, act] of Object.entries(acts).filter(([k]) => moves(k))) {
      out.push(...said(id, where, await onPage(browser, url, options,
        async (page) => acted(page, act(page), id === 'hover-focus'
          ? await control(page) : undefined))));
    }
  }
  return out;
}

/** Faults of the built page against the four moments; [] when each one
 * that says it moves is seen to. */
export async function momentsCheck(file, moments, d = {}) {
  const dir = d.root ?? path.dirname(path.resolve(file));
  const site = await serve(dir);
  let browser;
  try {
    browser = await (d.launch ?? launchQa)();
    return await tried(browser, `${site.origin}/${path.relative(dir,
      path.resolve(file)).split(path.sep).join('/')}`, moments);
  } finally {
    await browser?.close();
    await site.close();
  }
}
