// Shared by the scene tests: small scenes written to a temp folder.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll } from 'vitest';
import { findChromium } from '../../src/browser';

export const SAMPLE = path.resolve(__dirname, 'sample');

/** Under CI a missing browser or medium is a failure, never a skip. */
function loud(why: string | null): string | null {
  if (why && process.env.CI) throw new Error(`CI cannot skip: ${why}`);
  return why;
}

export function skipReason(): string | null {
  return loud(skipWhy());
}

function skipWhy(): string | null {
  if (!findChromium()) return 'no Chromium found (MARKETING_STUDIO_CHROMIUM)';
  const f = path.resolve(__dirname,
    '../../assets/fonts/IBMPlexSans-Bold.woff2');
  return fs.existsSync(f) ? null : 'run pnpm --filter '
    + '@payroll/marketing-studio assets';
}

const made: string[] = [];
afterAll(() => made.forEach((d) => fs.rmSync(d, { recursive: true,
  force: true })));

export function tmp(): string {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'scene-test-'));
  made.push(d);
  return d;
}

/** A scene folder from file contents (names are relative paths). */
export function scene(files: Record<string, string | Buffer>): string {
  const dir = tmp();
  for (const [name, body] of Object.entries(files)) {
    const f = path.join(dir, name);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, body);
  }
  return dir;
}

/** index.html around a script; the stage is w x h, white on black. */
export function page(script: string, o: { w?: number; h?: number;
  d?: number; body?: string } = {}): string {
  const w = o.w ?? 320;
  const h = o.h ?? 180;
  return `<!doctype html><meta charset="utf-8"><body style="margin:0;`
    + `background:#000"><div id="s" style="position:relative;width:${w}px;`
    + `height:${h}px;overflow:hidden;background:#000">${o.body ?? ''}</div>`
    + `<script>window.VIDEO={w:${w},h:${h},duration:${o.d ?? 1}};`
    + `${script}</script>`;
}

/** A moving white bar: x = 20 + 400 t, 40 px wide, full height. */
export const BAR = page(`const s=document.getElementById('s');`
  + `const b=document.createElement('div');`
  + `b.style.cssText='position:absolute;top:0;width:40px;height:180px;`
  + `background:#fff';s.appendChild(b);`
  + `window.seek=t=>{b.style.left=(20+400*t)+'px'};`, { d: 1 });
