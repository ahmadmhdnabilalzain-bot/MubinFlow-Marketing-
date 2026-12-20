// What a build machine needs before the website-build step can pass
// (LEDGER 4tc): Lighthouse (LIGHTHOUSE_BIN or on the PATH) for the lab
// vitals, and Chromium (CHROME_PATH or a known place). `missingTools`
// names what is absent, so it is reported before a build, not only when
// the build is refused.
import fs from 'node:fs';
import path from 'node:path';

export const CHROMES = ['/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'];

const onPath = (name, env) => (env.PATH ?? '').split(path.delimiter)
  .some((d) => d && fs.existsSync(path.join(d, name)));

/** [{ tool, need, fix }] for each tool absent; [] when all are there. */
export function missingTools(env = process.env) {
  const out = [];
  const lh = env.LIGHTHOUSE_BIN;
  if (lh ? !fs.existsSync(lh) : !onPath('lighthouse', env)) {
    out.push({ tool: 'LIGHTHOUSE_BIN', need: 'Lighthouse for the lab '
      + 'vitals (item 9)', fix: 'install lighthouse and set LIGHTHOUSE_BIN '
      + 'to its path' });
  }
  const ch = env.CHROME_PATH ? [env.CHROME_PATH] : CHROMES;
  if (!ch.some((c) => fs.existsSync(c))) {
    out.push({ tool: 'CHROME_PATH', need: 'Chromium for Lighthouse',
      fix: 'install Chromium and set CHROME_PATH' });
  }
  return out;
}
