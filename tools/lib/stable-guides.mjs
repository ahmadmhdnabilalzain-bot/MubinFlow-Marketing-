// The guides a step reads whole on every call, as one text for the
// cached system prompt (call-cost). A file the call already carries
// whole (rules, sector bar, action guides) is not sent a second time.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..",
  "..");

export function guidesText(files, k, root = ROOT) {
  const have = [k.prefix, k.barBlock, k.guides].filter(Boolean).join("\n");
  return files.map((f) => ({ f,
    text: fs.readFileSync(path.join(root, f), "utf8").trim() }))
    .filter((g) => !have.includes(g.text))
    .map((g) => `## Guide ${g.f}\n${g.text}`).join("\n\n");
}
