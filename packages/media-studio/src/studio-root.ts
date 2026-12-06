// Where the studio package sits on disk, found from its own entry
// point, so that its assets (fonts, test media) can be linked.
import path from "node:path";
import { fileURLToPath } from "node:url";

/** The studio package's folder. */
export function studioRoot(): string {
  const entry = fileURLToPath(
    import.meta.resolve("@payroll/marketing-studio"));
  return path.dirname(path.dirname(entry));
}
