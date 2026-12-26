// The finished website build goes where the host serves and delivers
// it: the builds folder, one name for each job's number. The build step
// does it as its last act; delivery does it again when a restart came
// between the two.
import fs from "node:fs";
import path from "node:path";
import { publishBuild } from "@payroll/marketing-site-deploy";
import { folderWords, publicDoor } from "./public-door";

/** Publishes `<order dir>/build` under the job's number. False when the
 * host has no builds folder or the order has no build. */
export function publishSite(builds: string | undefined, job: string,
  orderDir: string, allowed: string[]): boolean {
  const from = path.join(orderDir, "build");
  if (!fs.existsSync(from)) return false;
  if (!builds) {
    console.warn(`${job}: MARKETING_BUILDS_DIR is not set; the build `
      + "is not published");
    return false;
  }
  const found = folderWords(from);
  publicDoor(found.read, allowed, found.code);
  publishBuild({ root: builds, name: job.toLowerCase() }, from);
  return true;
}
