// Measure frames per second at three scroll positions (1440 x 900).
// Software GL gives a floor, not the target: see README, "Performance".
import { BASE, launch, scrollTo, startPreview } from './browser.mjs';

const quality = process.argv[2] ?? 'high';
const stop = await startPreview();
const browser = await launch();
const page = await (await browser.newContext({
  viewport: { width: 1440, height: 900 },
})).newPage();
await page.goto(`${BASE}/?quality=${quality}`, { waitUntil: 'load' });
await page.waitForTimeout(6000);
const rows = [];
for (const f of [0, 0.5, 1]) {
  await scrollTo(page, f, 2500);
  const fps = await page.evaluate(() => new Promise((resolve) => {
    let n = 0;
    const t0 = performance.now();
    const tick = () => {
      n += 1;
      if (performance.now() - t0 < 4000) requestAnimationFrame(tick);
      else resolve((n * 1000) / (performance.now() - t0));
    };
    requestAnimationFrame(tick);
  }));
  rows.push({ scroll: `${f * 100}%`, quality, fps: fps.toFixed(1) });
}
console.table(rows);
await browser.close();
stop();
