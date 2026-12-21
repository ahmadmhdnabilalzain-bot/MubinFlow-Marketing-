// LEDGER 4sj: browser checks run under real device profiles (WebKit and
// mobile Chromium) and every report names the real-phone gap until the
// owner picks a device cloud.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
export const FILE = path.join(ROOT, 'org', 'device-profiles.json');
export const load = (file = FILE) => JSON.parse(
  fs.readFileSync(file, 'utf8'));

/** The gap sentence every report carries. */
export const gapLine = (cfg = load()) => cfg.gap.join(' ');

/** Problems of the profile list against Playwright's device table. */
export function profileProblems(cfg, devices) {
  const e = [];
  const mobile = (p) => devices[p.device]?.isMobile === true;
  for (const p of cfg.profiles) {
    const d = devices[p.device];
    if (!d) e.push(`${p.id}: no such device ${p.device}`);
    else if (d.defaultBrowserType !== p.engine) {
      e.push(`${p.id}: ${p.device} runs ${d.defaultBrowserType}`);
    }
    if (d && !mobile(p)) e.push(`${p.id}: ${p.device} is not mobile`);
  }
  for (const eng of ['webkit', 'chromium']) {
    if (!cfg.profiles.some((p) => p.engine === eng)) {
      e.push(`no ${eng} profile`);
    }
  }
  return e;
}

/** A report must name the gap; returns the problems. */
export const reportProblems = (text, cfg = load()) => (
  text.includes(gapLine(cfg)) ? [] : ['report does not name the '
    + 'real-phone gap (4sj)']);

/** The opening lines of a report: the title and the gap. */
export const reportHeader = (title, cfg = load()) => [
  `# ${title}`, `# ${gapLine(cfg)}`];
