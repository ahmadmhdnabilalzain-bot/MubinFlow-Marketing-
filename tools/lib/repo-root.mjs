// The repository's root, whatever folder a command starts in. It is worked
// out when asked for and names no folder to the web build, which would read
// such a name as a module (MF_REPO_ROOT as the web host sets it).
import path from 'node:path';

export function repoRoot(env = process.env) {
  if (env.MF_REPO_ROOT) return env.MF_REPO_ROOT;
  // a bundle has no folder of its own: the web app starts two below the root
  return path.resolve(import.meta.dirname ?? process.cwd(), '../..');
}
