# Probe a site: the teardown method, repeatable

Use when a client or a brief names a site as the bar ("make it like
this"), when a competitor's page needs a fair read, and when a new batch
of award sites is added to the benchmark. It is how the 41-site
teardown was done; `docs/benchmarks/web-award-sites/` holds the results.
Read-only: never a way to copy a site.

Verified: 2026-12-13. Playwright 1.63 with the pre-installed Chromium;
tools: [detect-stack](../../scripts/detect-stack.mjs). [S718][S719][S724]

## 1. Rules before the first request

- Public pages only: no login, no form, no account, no payment. One page
  load per mode per site (the reduced-motion run is a second), at most
  four sites at once; stop at a block page and say so in the record.
  Read the site's robots rules; do not probe a path they disallow.
  [judgment]
- The output is technique and numbers. Never copy code, shaders,
  models, pictures, words or a layout; the designs belong to their
  makers. A rebuild is original or it is not made.
- A raw `curl` is not the same as a browser: two car makers answered
  the fetch with 403 and the browser with a page. Record both.

## 2. What to record, in this order

1. Kind of site and what it does (look at the first screen, scroll, look
   at the end). Take one screenshot at the top and one at the end.
2. Libraries, from script URLs and script text, by `detectStack`, plus
   window globals. State that a match shows the code is loaded, not run.
3. How it loads: loader or gate, poster or blank, first scene file, the
   biggest assets by name and size, preload hints, fonts.
4. Speed: bytes by type, request count, FCP, LCP, layout shift, and a
   scroll frame time. On a WebGL page do not quote a frame rate if
   graphics ran in software; say so.
5. Reduced motion: a second run with the setting on; count running web
   animations and look at the screenshot.
6. Server HTML: heading, language, Arabic alternates, size. A shell of a
   few KB means the content needs script.
7. The one technique that makes it stand out, in one sentence a
   designer could repeat. If you cannot say it, the site stood out for
   its idea, and the idea goes in the record instead.

## 3. The harness, built and run

The code below is the whole probe. It ran on a studio site (LCP 492 ms,
10 screens, `gsap, lenis, lottie, nuxt, scrolltrigger` found), on a
dark-type studio site (1.0 MB) and on a local WebGL page (`webgl2`
context seen). It is reference: read it, then write it into the
workspace next to `detect-stack.mjs` with `site_workspace`
(`act` = write). The agent does not run it; for a live page it takes
the same facts with `site_look`, `web_capture` and `web_read`.

```js reference
import { createRequire } from 'node:module';
import { detectStack } from './detect-stack.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const INIT = () => {
  window.__m = { lcp: 0, cls: 0, ctx: [] };
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) window.__m.lcp = e.startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      if (!e.hadRecentInput) window.__m.cls += e.value;
    }
  }).observe({ type: 'layout-shift', buffered: true });
  const get = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, ...a) {
    if (!window.__m.ctx.includes(t)) window.__m.ctx.push(t);
    return get.call(this, t, ...a);
  };
};

export async function probe(url, device = {}) {
  const b = await chromium.launch({ args: ['--use-gl=angle',
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 },
    ...device });
  await ctx.addInitScript(INIT);
  const page = await ctx.newPage();
  const urls = []; const texts = [];
  page.on('response', async (r) => {
    urls.push(r.url());
    if ((r.headers()['content-type'] || '').includes('javascript')) {
      try { texts.push((await r.text()).slice(0, 3e6)); } catch {}
    }
  });
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await page.waitForTimeout(4000);
  const scroll = await page.evaluate(async () => {
    const f = []; let last = performance.now(); let run = true;
    const tick = (t) => {
      f.push(t - last); last = t;
      if (run) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const h = document.documentElement.scrollHeight;
    for (let i = 1; i <= 14; i++) {
      scrollTo(0, ((h - innerHeight) * i) / 14);
      await new Promise((r) => setTimeout(r, 350));
    }
    run = false; f.shift(); f.sort((a, b) => a - b);
    return { screens: +(h / innerHeight).toFixed(1),
      p95: +f[Math.floor(f.length * 0.95)].toFixed(1) };
  });
  const m = await page.evaluate(() => window.__m);
  const globals = await page.evaluate(() =>
    ['THREE', 'gsap', 'Lenis', 'Webflow'].filter((k) => k in window));
  await b.close();
  return { ...m, scroll, stack: detectStack({ urls, texts, globals })
    .map((s) => s.id) };
}
// probe.mjs <url>  prints one JSON line
if (process.argv[2]) {
  console.log(JSON.stringify(await probe(process.argv[2])));
}
```

## 4. Limits to state in every record

- Software graphics (the flag set above) is what a cloud container has.
  A real phone or GPU laptop gives other frame rates.
- Headless browsers are blocked by some sites. A block is a result, not
  a failure of the site. Do not work around it.
- A button click for a gate is allowed once; anything beyond is out of
  scope. Say what lay behind the gate that you did not see.
- One run varies. Quote LCP in bands (under 2.5 s, 2.5 to 4 s, over 4 s)
  and quote bytes to 0.1 MB.

## 5. Decision: when to probe, when to ask

- **Rule**: probe when the brief names a site; do not probe to find a
  "style" (use the [studied sites](../../frameworks/studied-sites.md) library).
- **Default**: probe three sites per brief: the named one, one weaker
  rival and one better one from another trade.
- **Depart when**: the named site blocks the browser; then record the
  block and work from the sites in the benchmark.
- **Trap**: reading the stack and promising "we will build it with the same
  tools". Tools are the last decision; see
  [recurring stacks](recurring-stacks-by-site-kind.md).

## Fits and does not fit

Probing fits a brief that names a site or a rival; it does not fit finding a
style, where studied sites serve. Four sites at once fits public pages; it does
not fit a site that blocks automation, which is recorded, not worked around.

## Choosing

- **Probe, or read the studio's case page**: probe when a client names
  a site as the bar and you need sizes, stack and the first-load path;
  read the case page when you need the idea and the credits only.
- **Desktop and phone loads, or desktop only**: both, plus one
  reduced-motion run; a phone run is where weight and sideways scroll
  show.
- **Quote a frame rate, or not**: not on a machine with software
  graphics; record sizes, counts and timings only.
- **Does not fit**: logged-in pages, forms or payments; the probe never
  touches them, and never a path the robots file disallows.
- **Trap**: reading a library match as proof it runs. A match shows
  the code is loaded.
