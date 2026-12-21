// The page script as it was before the address-bar rule, read from git
// history so the live run compares like with like after the change
// is committed (a plain HEAD read returns the new script).
import { execFileSync } from "node:child_process";

const FILE = "packages/scroll-kit/src/runtime/scrub.cjs";
const MARK = "(hover: none)";

const root = execFileSync("git", ["rev-parse", "--show-toplevel"],
  { encoding: "utf8" }).trim();
const git = (...a: string[]) =>
  execFileSync("git", a, { encoding: "utf8", cwd: root }).trim();

/** Script text from the parent of the commit that added the rule. */
export function scriptBeforeRule(): string {
  const added = git("log", "-S" + MARK, "--format=%H", "--", FILE)
    .split("\n").filter(Boolean).pop();
  if (!added) throw new Error(`no commit added ${MARK} to ${FILE}`);
  return git("show", `${added}^:${FILE}`);
}
