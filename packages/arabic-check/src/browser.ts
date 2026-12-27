// The pre-installed Chromium, driven by playwright-core. Only pages on
// the local machine are opened: the check never reaches the internet.
import { existsSync, readdirSync, statSync } from "node:fs";
import type { Browser } from "playwright-core";
import { launchQuiet } from "../../site-look/src/quiet-build.mjs";

const CANDIDATES = [process.env["MARKETING_SITE_CHROMIUM"] ?? "",
  "/opt/pw-browsers/chromium", "/opt/pw-browsers/chromium_headless_shell"];
const NAMES = ["chrome", "headless_shell", "chromium"];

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

export function findChromium(): string | null {
  for (const c of CANDIDATES.filter(Boolean)) {
    if (!existsSync(c)) continue;
    if (statSync(c).isFile()) return c;
    const found = binaryIn(c);
    if (found) return found;
  }
  return null;
}

export async function launch(): Promise<Browser> {
  const exe = findChromium();
  if (!exe) throw new Error("no Chromium found under /opt/pw-browsers");
  // the driver is loaded when a page is first opened: whoever imports
  // the package (the flow tool, for one) does not wait for it
  const { chromium } = await import("playwright-core");
  return launchQuiet(chromium, { executablePath: exe,
    args: ["--no-sandbox", "--font-render-hinting=none"] });
}

/** A page URL is accepted only on this machine. */
export function assertLocal(url: string): void {
  const u = new URL(url);
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(u.hostname);
  if (u.protocol === "file:") return;
  if (!local) throw new Error(`only 127.0.0.1 pages are read: ${url}`);
}
