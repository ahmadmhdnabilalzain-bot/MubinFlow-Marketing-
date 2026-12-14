// Shared Playwright launcher. Playwright is installed globally in this
// sandbox; the lab keeps no browser download of its own.
import { createRequire } from 'node:module';

const require = createRequire('/opt/node-tools/node_modules/');
export const { chromium } = require('playwright');

export const BASE = process.env.BASE || 'http://127.0.0.1:4573';

export function launch() {
  return chromium.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome',
    args: ['--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
      '--enable-webgl'],
  });
}
