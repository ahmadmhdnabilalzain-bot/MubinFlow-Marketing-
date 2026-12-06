// The default model: the one org/runtime.json gives the creative
// director.
import { readFileSync } from "node:fs";
import path from "node:path";

/** The creative director's model, read from `<root>/org/runtime.json`. */
export function defaultViewerModel(root: string): string {
  const j = JSON.parse(readFileSync(path.join(root, "org",
    "runtime.json"), "utf8")) as { models: Record<string, string> };
  const m = j.models["creative-director"];
  if (!m) throw new Error("no model for the creative director");
  return m;
}
