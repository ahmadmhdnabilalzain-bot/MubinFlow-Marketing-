// Starts the Claude command line for client or measurement work. The
// command reads CLAUDE.md and settings from its working directory, so
// by default it runs in a new empty temporary directory: nothing of
// ours reaches the answer. `repo: true` is the opt-in for tool work
// that needs the repository as its working directory.
import { onPath, refuseRealClient, testEnv } from "./no-live-model.mjs";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PIN_ENV, pinned } from "./claude-pair.mjs";
import { CACHE_ENV } from "./prompt-cache.mjs";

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
  "--mcp-config", '{"mcpServers":{}}', "--setting-sources", "local"];
// `--bare` would skip hooks too, but it reads no sign-in (API key only).
// `--setting-sources local` skips the user's settings, where the
// plugins and their SessionStart hooks live, and keeps the login.

/** The arguments with the lean ones in, each once. */
export function leanArgs(args) {
  const has = (f) => args.includes(f);
  const out = [...args];
  if (!has(LEAN[0])) out.push(LEAN[0]);
  if (!has(LEAN[1])) out.push(LEAN[1]);
  if (!has(LEAN[2])) out.push(LEAN[2], LEAN[3]);
  if (!has(LEAN[4])) out.push(LEAN[4], LEAN[5]);
  return out;
}

let standIn = null;
/** Replaces the process start for scenarios and tests (a fake model
 * command in this process); `useSpawn(null)` restores it. */
export function useSpawn(fn) { standIn = fn; }
/** True where a test has put its own command in. */
export const spawnFaked = () => standIn !== null;

/** One argument may not pass the operating system's limit (128 KiB on
 * Linux; the whole list about 2 MiB): a longer system prompt would end
 * the call with E2BIG. Over this many bytes it goes in a file. */
export const ARG_LIMIT = 60_000;
const FLAGS = { "--system-prompt": "--system-prompt-file",
  "--append-system-prompt": "--append-system-prompt-file" };

/** The arguments with every long system prompt moved to a temp file the
 * command reads; the files to remove after the call. */
export function fileArgs(args, limit = ARG_LIMIT) {
  const out = []; const files = [];
  for (let i = 0; i < args.length; i += 1) {
    const flag = FLAGS[args[i]];
    const text = args[i + 1];
    if (flag && typeof text === "string"
      && Buffer.byteLength(text) > limit) {
      const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(),
        "claude-sys-")), "prompt.txt");
      fs.writeFileSync(f, text);
      out.push(flag, f);
      files.push(f);
      i += 1;
    } else out.push(args[i]);
  }
  return { args: out, files };
}

/** The speed mode is never turned on (LEDGER 4fn). */
const FAST = /^\/fast\b|"fastMode"\s*:\s*true/;

/** `spawn("claude", args)` in a clean directory (removed on exit),
 * lean unless the call asks for the repository. */
export function spawnClaude(args, opts = {}, start = standIn ?? spawn) {
  if (args.some((x) => FAST.test(String(x)))) {
    throw new Error('the speed mode is not turned on (4fn)');
  }
  const at = args.indexOf("--model");
  // a call that names no model would run on the machine's own default
  pinned(at < 0 ? undefined : args[at + 1]);
  const { dir, temp } = claudeCwd(opts);
  const made = fileArgs(opts.repo ? args : leanArgs(args));
  // the 1 hour prompt cache, whatever the sign-in's own default
  if (start === spawn) refuseRealClient(onPath("claude"));
  const p = start("claude", made.args, { stdio: ["pipe", "pipe", "pipe"],
    cwd: dir, env: testEnv({ ...process.env, ...CACHE_ENV,
      ...PIN_ENV }), ...(opts.group && { detached: true }) });
  const clean = () => {
    if (temp) fs.rmSync(dir, { recursive: true, force: true });
    for (const f of made.files) {
      fs.rmSync(path.dirname(f), { recursive: true, force: true });
    }
  };
  p.on("close", clean);
  p.on("error", clean);
  return p;
}
