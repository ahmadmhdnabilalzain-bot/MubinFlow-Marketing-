// Finds the pre-installed Chromium. No browser is installed here.
import { existsSync, readdirSync, statSync } from "node:fs";

const CANDIDATES = [
  process.env["MARKETING_SITE_CHROMIUM"] ?? "",
  "/opt/pw-browsers/chromium",
  "/opt/pw-browsers/chromium_headless_shell",
];
const NAMES = ["chrome", "headless_shell", "chrome-headless-shell",
  "chromium"];

function binaryIn(dir: string): string | null {
  const stack = [dir];
  while (stack.length > 0) {
    const d = stack.pop() as string;
    let entries: import("node:fs").Dirent[] = [];
    try { entries = readdirSync(d, { withFileTypes: true }); } catch {
      continue;
    }
    for (const e of entries) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) stack.push(p);
      else if (NAMES.includes(e.name)) return p;
    }
  }
  return null;
}

/** Path of a runnable Chromium, or null. */
export function findChromium(): string | null {
  for (const c of CANDIDATES.filter(Boolean)) {
    if (!existsSync(c)) continue;
    if (statSync(c).isFile()) return c;
    const found = binaryIn(c);
    if (found) return found;
  }
  return null;
}

/** The headless shell installed beside a full build of the same revision,
 * else `path`: the full build has its maker's services, which call out. */
export function quietBuild(path: string): string {
  const m = /^(.*)\/chromium-(\d+)\//.exec(path);
  if (!m) return path;
  const shell = `${m[1]}/chromium_headless_shell-${m[2]}`;
  return (existsSync(shell) ? binaryIn(shell) : null) ?? path;
}
