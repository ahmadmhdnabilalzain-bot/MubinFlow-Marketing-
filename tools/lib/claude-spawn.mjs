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

/** A lean call carries none of the host's skills, commands or tool
 * servers: a call needs its own rules and its message, not the plugins
 * of the machine it runs on (they were about 395,000 tokens a call).
 * `repo: true` (tool work that needs the repository) is the one way
 * out. */
export const LEAN = ["--disable-slash-commands", "--strict-mcp-config",
  "--mcp-config", '{"mcpServers":{}}'];

/** The arguments with the lean ones in, each once. */
export function leanArgs(args) {
  const has = (f) => args.includes(f);
  const out = [...args];
  if (!has(LEAN[0])) out.push(LEAN[0]);
  if (!has(LEAN[1])) out.push(LEAN[1]);
  if (!has(LEAN[2])) out.push(LEAN[2], LEAN[3]);
  return out;
}

let standIn = null;
/** Replaces the process start for scenarios and tests (a fake model
 * command in this process); `useSpawn(null)` restores it. */
export function useSpawn(fn) { standIn = fn; }

/** `spawn("claude", args)` in a clean directory (removed on exit),
 * lean unless the call asks for the repository. */
export function spawnClaude(args, opts = {}, start = standIn ?? spawn) {
  const { dir, temp } = claudeCwd(opts);
  const p = start("claude", opts.repo ? args : leanArgs(args),
    { stdio: ["pipe", "pipe", "pipe"], cwd: dir });
  if (temp) {
    p.on("close", () => fs.rmSync(dir, { recursive: true, force: true }));
    p.on("error", () => fs.rmSync(dir, { recursive: true, force: true }));
  }
  return p;
}
