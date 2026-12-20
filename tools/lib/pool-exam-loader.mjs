// The exam's seats run TypeScript packages, so the command needs the
// workspace's `tsx` loader. Without it every judge fails to start and
// is held (4vc); the command refuses first, in plain words.
export const LOADER_MESSAGE = "the TypeScript loader is missing: run "
  + "pnpm install, then node --import tsx tools/pool-exam.mjs ...";

/** The refusal message, or null when the loader is there and loaded.
 * `resolves`: the workspace holds tsx; `loaded`: this process runs
 * with it (`--import tsx` or NODE_OPTIONS). */
export const loaderProblem = ({ resolves, loaded }) =>
  resolves && loaded ? null : LOADER_MESSAGE;

/** The state of this process. */
export function loaderState(
  argv = process.execArgv, opts = process.env.NODE_OPTIONS ?? "",
) {
  let resolves = true;
  try { import.meta.resolve("tsx"); } catch { resolves = false; }
  return { resolves, loaded: /\btsx\b/.test([...argv, opts].join(" ")) };
}
