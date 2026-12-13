// Flashes in any one-second window. Usage:
//   node flash-window.mjs <fps> <frame numbers of each flash...>
// A window is fps frames long. More than three flashes in any window
// fails [S1]. Run on the platform's own processed file.
import { pathToFileURL } from "node:url";

export function flashWindow(fps, frames) {
  if (!(fps > 0)) throw new Error("fps must be positive");
  const f = [...frames].sort((a, b) => a - b);
  let max = 0;
  let at = null;
  for (let i = 0; i < f.length; i++) {
    let n = 0;
    while (i + n < f.length && f[i + n] - f[i] < fps) n++;
    if (n > max) { max = n; at = f[i]; }
  }
  return { max, startFrame: at, verdict: max > 3 ? "fail" : "pass" };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [fps, ...frames] = process.argv.slice(2).map(Number);
  const o = flashWindow(fps, frames);
  console.log(`max ${o.max} flashes in one second`);
  console.log(`from frame ${o.startFrame}`);
  console.log(o.verdict);
}
