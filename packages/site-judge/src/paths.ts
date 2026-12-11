import { resolve } from "node:path";

/** The folder the command was started from: `INIT_CWD` under pnpm,
 *  else the process's own folder. */
export function startDir(env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd()): string {
  return env.INIT_CWD || cwd;
}

/** Resolve a relative path against the caller's folder. */
export function fromCaller(p: string, env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd()): string {
  return resolve(startDir(env, cwd), p);
}
