// Run around the whole suite: it fails the run where a test wrote a shared
// list into the repository's own jobs folder.
import path from "node:path";
import { sharedMarks } from "../../../tools/lib/shared-lists.mjs";

const ROOT = path.resolve(import.meta.dirname, "../../..");

export default function setup() {
  const before = sharedMarks(ROOT);
  return () => {
    const after = sharedMarks(ROOT);
    const left = [...after.keys()]
      .filter((n) => before.get(n) !== after.get(n));
    if (!left.length) return;
    process.exitCode = 1;
    console.error(`a test wrote into the repository: ${left.join(", ")}`);
  };
}
