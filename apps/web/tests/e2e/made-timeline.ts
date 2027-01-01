// A small made-up order with a recorded history for the timeline: the
// made order waiting on its brief (tools/lib/made-order.mjs), then a
// change, the brief's approval and two more changes, filed as the flow's
// own tools file them. It is made in its own node process: those tools
// read the packages through tsx.
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const TIMELINE_CLIENT = "nakhla-site";

const MAKE = (lib: string) => `
const m = await import("${lib}/made-order.mjs");
const u = await import("${lib}/make-host.mjs");
const made = await m.madeAwaitingBrief(process.argv[1]);
const w = await (await import("${lib}/make-util.mjs"))
  .openMakeHost(made.file, made.order);
const by = { kind: "client", id: "Nakhla" };
const changed = (n) => u.logEvent(w, by, "order-file", undefined,
  "amendment-" + n, "Nakhla amended the order");
try {
  await changed(1);
  const done = await u.approveDoc(w, "client-brief", 1,
    { name: "Nakhla", role: "client", proof: "made up for a test" });
  if (!done.ok) throw new Error(done.message);
  await u.logEvent(w, by, "client-approval", "client-brief",
    "client-brief-v1", "Nakhla approved the brief");
  await changed(2);
  await changed(3);
} finally { await w.close(); }`;

/** The folder of the made order's store. */
export function madeTimeline(repo: string): string {
  const root = mkdtempSync(path.join(tmpdir(), "web-made-"));
  const lib = pathToFileURL(path.join(repo, "tools/lib")).href;
  execFileSync(process.execPath, ["--import", "tsx",
    "--input-type=module", "-e", MAKE(lib), root], { cwd: repo });
  return path.join(root, TIMELINE_CLIENT, "order.json.store");
}
