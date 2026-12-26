// The guard of LEDGER 5ec: work written before the five tasks started
// is old and must never be merged. The author date is read, so a
// cherry-picked old commit is caught too.
import { execFileSync } from "node:child_process";

// the first merge on main of the five tasks
export const BASE = "75bd4e8a55bfca3303f06733a856a821416434b5";
export const START = Date.parse("2026-12-25T00:45:00Z") / 1000;

export function oldRows(rows, start) {
  return rows.filter((row) => row.at < start);
}

export function newRows(cwd, base = BASE, head = "HEAD") {
  const args = ["log", "--no-merges", "--format=%H %at", `${base}..${head}`];
  const out = execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return out.split("\n").filter(Boolean).map((line) => {
    const [sha, at] = line.split(" ");
    return { sha, at: Number(at) };
  });
}
