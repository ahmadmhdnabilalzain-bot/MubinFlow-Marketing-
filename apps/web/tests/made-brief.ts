// The made-up order waiting for the word on its brief, laid out under a
// fresh jobs root (tools/lib/made-order.mjs). It is made in its own node
// process: the flow's tools read the packages through tsx. It is marked
// as the agency's own site, the one order whose owner is its client,
// unless a test asks for it as a client's.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const MADE_ID = "nakhla-site";

export function madeBrief(repo: string, prefix: string, ours = true) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  const maker = pathToFileURL(path.join(repo, "tools/lib/made-order.mjs"));
  execFileSync(process.execPath, ["--import", "tsx",
    "--input-type=module", "-e", `const m = await import("${maker.href}");`
    + "await m.madeAwaitingBrief(process.argv[1]);", root], { cwd: repo });
  const file = path.join(root, MADE_ID, "order.json");
  const order = JSON.parse(fs.readFileSync(file, "utf8")) as object;
  fs.writeFileSync(file, JSON.stringify({ ...order, ownSite: ours }, null, 2));
  return { root, file };
}
