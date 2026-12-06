// Finds the pre-installed Chromium. No browser is installed here.
import fs from 'node:fs';

const CANDIDATES = [
  process.env.MARKETING_STUDIO_CHROMIUM ?? '',
  '/opt/pw-browsers/chromium',
  '/opt/pw-browsers/chromium_headless_shell',
];

function binaryIn(dir: string): string | null {
  const names = ['chrome', 'headless_shell', 'chromium'];
  const stack = [dir];
  while (stack.length) {
    const d = stack.pop() as string;
    let entries: fs.Dirent[] = [];
    try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch {
      continue;
    }
    for (const e of entries) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) stack.push(p);
      else if (names.includes(e.name)) return p;
    }
  }
  return null;
}

/** Path of a runnable Chromium, or null (callers then skip). */
export function findChromium(): string | null {
  for (const c of CANDIDATES.filter(Boolean)) {
    if (!fs.existsSync(c)) continue;
    if (fs.statSync(c).isFile()) return c;
    const found = binaryIn(c);
    if (found) return found;
  }
  return null;
}
