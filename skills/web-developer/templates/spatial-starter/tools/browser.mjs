// Shared helpers for the shot and fps tools: launch Chromium (software
// GL is fine for shots), serve dist/ with vite preview, collect console.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

// CommonJS resolution honours NODE_PATH, so a global Playwright works.
const { chromium } = createRequire(import.meta.url)('playwright');

export const PORT = 4802;
export const BASE = process.env.BASE ?? `http://localhost:${PORT}`;

export async function startPreview() {
  if (process.env.BASE) return () => {};
  const p = spawn('npx', ['vite', 'preview', '--port', String(PORT),
    '--strictPort'], { stdio: 'ignore' });
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(BASE)).ok) break;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  return () => p.kill();
}

export async function launch() {
  return chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist', '--no-sandbox'],
  });
}

/** Collect console errors and page errors; warnings are listed apart. */
export function watchConsole(page, sink) {
  page.on('console', (m) => {
    if (m.type() === 'error') sink.errors.push(m.text());
    else if (m.type() === 'warning') sink.warnings.push(m.text());
  });
  page.on('pageerror', (e) => sink.errors.push(String(e)));
}

export async function scrollTo(page, fraction, settleMs = 3500) {
  await page.evaluate((f) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTo(0, max * f);
  }, fraction);
  await page.waitForTimeout(settleMs);
}
