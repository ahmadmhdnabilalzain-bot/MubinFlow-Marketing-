// Read a page that only renders in a browser: prints its visible text.
// Usage: node tools/render-text.mjs <url> [--wait ms]
// Uses the pre-installed Playwright Chromium. Prints nothing else.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

export function parseArgs(argv) {
  const url = argv.find((a) => /^https?:\/\//.test(a));
  const i = argv.indexOf('--wait');
  const wait = i >= 0 ? Number(argv[i + 1]) : 2000;
  return { url, wait: Number.isFinite(wait) ? wait : 2000 };
}

async function main() {
  const { url, wait } = parseArgs(process.argv.slice(2));
  if (!url) {
    console.error('usage: node tools/render-text.mjs <url> [--wait ms]');
    process.exit(2);
  }
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(wait);
    console.log(await page.evaluate(() => document.body.innerText));
  } finally {
    await browser.close();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
