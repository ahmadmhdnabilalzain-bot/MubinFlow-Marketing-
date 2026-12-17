// Starts the Claude command line for client or measurement work. The
// command reads CLAUDE.md and settings from its working directory, so
// by default it runs in a new empty temporary directory: nothing of
// ours reaches the answer. `repo: true` is the opt-in for tool work
// that needs the repository as its working directory.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/** The directory the command runs in, and whether it is ours to remove. */
export function claudeCwd({ repo = false, cwd } = {}) {
  if (repo) return { dir: cwd ?? process.cwd(), temp: false };
  return { dir: fs.mkdtempSync(path.join(os.tmpdir(), "claude-clean-")),
    temp: true };
}

/** `spawn("claude", args)` in a clean directory (removed on exit). */
export function spawnClaude(args, opts = {}, start = spawn) {
  const { dir, temp } = claudeCwd(opts);
  const p = start("claude", args, { stdio: ["pipe", "pipe", "pipe"],
    cwd: dir });
  if (temp) {
    p.on("close", () => fs.rmSync(dir, { recursive: true, force: true }));
    p.on("error", () => fs.rmSync(dir, { recursive: true, force: true }));
  }
  return p;
}
