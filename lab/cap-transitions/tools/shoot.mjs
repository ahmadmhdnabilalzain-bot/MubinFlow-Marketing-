// node tools/shoot.mjs <variant> <baseUrl> [--slow]
// Runs the same checks on every variant and writes shots + evidence.
import { writeFileSync, mkdirSync } from 'node:fs';
import {
  launch, open, settleCamera, SIZES, OUT, wait,
} from './lib.mjs';

const [variant, base] = process.argv.slice(2);
const slow = process.argv.includes('--slow');
const dir = `${OUT}${variant}/`;
mkdirSync(dir, { recursive: true });
const ev = { variant, base, runs: {} };

const home = (p) => `${base}${p.home}`;
const PATHS = {
  vt: { home: '/vt/index.html' }, taxi: { home: '/taxi/index.html' },
  astro: { home: '/' }, next: { home: '/' },
};
const paths = PATHS[variant];

async function probe(page) {
  return page.evaluate(() => {
    const a = document.activeElement;
    const live = document.querySelector('[role=status],[aria-live],'
      + '[data-taxi-announcer]');
    return {
      url: location.pathname, mark: document.querySelector('canvas')
        ?.dataset.mark ?? null,
      hud: document.getElementById('hud')?.textContent,
      focus: a ? `${a.tagName.toLowerCase()}#${a.id}` : null,
      live: live?.textContent ?? null, scrollY: Math.round(scrollY),
      title: document.title, vt: window.__vt ?? null,
      audio: document.getElementById('bed')?.paused,
    };
  });
}

async function run(name, size, o = {}) {
  const page = await open(await B, size, { ...o, slow });
  await page.addInitScript(() => addEventListener('pagereveal',
    (e) => { window.__vt = !!e.viewTransition; }));
  const log = {};
  const tag = `${dir}${name}`;
  await page.goto(home(paths), { waitUntil: 'load' });
  await wait(1800);
  await page.evaluate(() => {
    document.querySelector('canvas').dataset.mark = 'orig';
  });
  log.home = await probe(page);
  await page.screenshot({ path: `${tag}-1-home.png` });
  await page.click('a[data-nav=work]');
  const marks = slow ? [500, 1400, 2400] : [120, 320, 600];
  let at = 0;
  for (const [i, m] of marks.entries()) {
    await wait(m - at); at = m;
    await page.screenshot({ path: `${tag}-2-go-${i}.png` });
  }
  await settleCamera(page);
  log.work = await probe(page);
  await page.screenshot({ path: `${tag}-3-work.png` });
  await page.evaluate(() => scrollTo(0, 380));
  await wait(300);
  log.workScrolled = await probe(page);
  await page.click('a[data-nav=contact]');
  await settleCamera(page);
  log.contact = await probe(page);
  await page.screenshot({ path: `${tag}-4-contact.png` });
  await page.goBack();
  await wait(slow ? 4000 : 1800);
  log.back = await probe(page);
  await page.screenshot({ path: `${tag}-5-back.png` });
  await page.goForward();
  await wait(slow ? 4000 : 1800);
  log.forward = await probe(page);
  await page.context().close();
  ev.runs[name] = log;
}

const B = launch();
await run('desk', SIZES.desk);
await run('phone', SIZES.phone);
await run('desk-reduced', SIZES.desk, { reduced: true });
await run('phone-lite', { ...SIZES.phone }, { reduced: true });
writeFileSync(`${dir}evidence.json`, JSON.stringify(ev, null, 1));
await (await B).close();
console.log(JSON.stringify(ev.runs.desk, null, 1));
