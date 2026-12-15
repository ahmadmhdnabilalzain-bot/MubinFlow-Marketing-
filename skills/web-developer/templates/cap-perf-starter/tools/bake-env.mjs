// Bakes the prefiltered room environment into public/env/room.bin so
// the page never compiles PMREM shaders (about 1.7 s on one long task
// under software GL). Needs Playwright with Chromium installed:
//   NODE_PATH=$(npm root -g) node tools/bake-env.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await createServer({ server: { port: 4799 } });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.goto('http://localhost:4799/tools/bake.html');
await page.waitForFunction('typeof window.bake === "function"');
const bytes = await page.evaluate(() => window.bake());
writeFileSync('public/env/room.bin', Buffer.from(bytes));
console.log(`public/env/room.bin ${bytes.length} bytes`);
await browser.close();
await server.close();
