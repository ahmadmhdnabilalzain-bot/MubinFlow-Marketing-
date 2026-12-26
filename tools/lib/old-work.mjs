// The guard of LEDGER 5ec: no commit of a paused session's branch may
// be part of this version. The list is org/old-work.json.
import { execFileSync } from "node:child_process";

export function oldWorkHits(history, listed) {
  const banned = new Set(listed);
  return history.filter((id) => banned.has(id.slice(0, 12)));
}

export function headHistory(cwd) {
  const out = execFileSync("git", ["rev-list", "HEAD"], {
    cwd,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return out.split("\n").filter(Boolean);
}
