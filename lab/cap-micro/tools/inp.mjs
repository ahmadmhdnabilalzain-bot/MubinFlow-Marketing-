// Measure INP-style interaction latency with Event Timing.
// node tools/inp.mjs  (dev server on 4711). CPU 1x and 4x.
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';

const WATCH = () => {
  window.__ix = new Map();
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      if (!e.interactionId) continue;
      const k = e.interactionId;
      window.__ix.set(k, Math.max(window.__ix.get(k) || 0, e.duration));
    }
  }).observe({ type: 'event', durationThreshold: 16, buffered: true });
};

const SCRIPTS = {
  'index.html': async (p) => {
    await p.locator('#send').click();
    await p.waitForTimeout(2200);
    await p.locator('#remind').click();
    await p.locator('#late').click();
    await p.getByRole('tab', { name: 'Month' }).click();
    await p.locator('#trn input').click();
    await p.keyboard.type('1000000000', { delay: 30 });
    await p.locator('.btn').first().click();
  },
  'transitions.html': async (p) => {
    await p.getByRole('tab', { name: 'Invoices' }).click();
    await p.waitForTimeout(700);
    await p.getByRole('button', { name: 'Logistics' }).click();
    await p.waitForTimeout(700);
    await p.getByRole('button', { name: 'All', exact: true }).click();
    await p.waitForTimeout(700);
    await p.locator('.tile[data-id="3"]').click();
    await p.waitForTimeout(900);
    await p.locator('.back').click();
    await p.waitForTimeout(900);
  },
  'timing.html': async (p) => {
    await p.locator('#replay').click();
    await p.locator('#demo').click();
    await p.waitForTimeout(2200);
    await p.locator('#reduce').click();
  },
};

const browser = await chromium.launch();
console.log('page, cpu, interactions, worst ms, p75 ms');
for (const rate of [1, 4]) {
  for (const [name, run] of Object.entries(SCRIPTS)) {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.addInitScript(WATCH);
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await p.goto(`${BASE}/${name}`);
    await p.waitForFunction('window.__ready === true');
    await run(p);
    await p.waitForTimeout(500);
    const d = (await p.evaluate(() => [...window.__ix.values()]))
      .sort((a, b) => a - b);
    const q = (f) => d[Math.min(d.length - 1, Math.floor(d.length * f))];
    console.log(`${name}, ${rate}x, ${d.length}, ${q(1)}, ${q(0.75)}`);
    await ctx.close();
  }
}
await browser.close();
